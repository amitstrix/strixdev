<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\Employee;
use App\Models\Payroll;
use App\Models\PayrollItem;
use App\Models\PayrollPolicy;
use App\Models\Payslip;
use App\Models\SalaryStructure;
use App\Notifications\MonthlyPayrollSummaryNotification;
use App\Services\PayrollCalculator;
use App\Services\PayslipPdf;
use Carbon\CarbonImmutable;
use Illuminate\Database\QueryException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class PayrollController extends Controller
{
    public function index(Request $request): Response
    {
        $this->authorize('viewAny', PayrollItem::class);
        $user = $request->user();
        $managed = $user?->hasPermissionTo('manage-payroll') ?? false;

        return Inertia::render('payroll/index', [
            'payrolls' => Payroll::query()->with(['generator:id,name', 'approver:id,name'])->withSum('items', 'final_payable')->latest('period_start')->paginate(12),
            'employees' => $managed ? Employee::query()->where('employment_status', 'active')->with(['salaryStructures' => fn ($query) => $query->orderByDesc('effective_from')->limit(1)])->orderBy('full_name')->get(['id', 'employee_code', 'full_name']) : [],
            'canManagePayroll' => $managed,
        ]);
    }

    public function updateSalary(Request $request, Employee $employee): RedirectResponse
    {
        abort_unless($request->user()?->hasPermissionTo('manage-payroll'), 403);
        $data = $request->validate([
            'monthly_basic' => ['required', 'numeric', 'min:0', 'max:999999999'],
            'currency' => ['required', Rule::in(['INR'])],
            'effective_from' => ['required', 'date'],
            'allowances' => ['nullable', 'numeric', 'min:0', 'max:999999999'],
            'recurring_deductions' => ['nullable', 'numeric', 'min:0', 'max:999999999'],
        ]);
        $structure = DB::transaction(function () use ($employee, $data): SalaryStructure {
            $existing = SalaryStructure::query()->where('employee_id', $employee->id)->whereNull('effective_to')->lockForUpdate()->orderByDesc('effective_from')->first();
            if ($existing && CarbonImmutable::parse($data['effective_from'])->lessThanOrEqualTo($existing->effective_from)) {
                throw ValidationException::withMessages(['effective_from' => 'A new salary structure must start after the current structure begins.']);
            }
            if ($existing) {
                $existing->update(['effective_to' => CarbonImmutable::parse($data['effective_from'])->subDay()->toDateString()]);
            }

            return SalaryStructure::create([
                'employee_id' => $employee->id,
                'monthly_basic' => $data['monthly_basic'],
                'currency' => $data['currency'],
                'effective_from' => $data['effective_from'],
                'recurring_allowances' => isset($data['allowances']) && (float) $data['allowances'] > 0 ? [['label' => 'Recurring allowances', 'amount' => $data['allowances']]] : [],
                'recurring_deductions' => isset($data['recurring_deductions']) && (float) $data['recurring_deductions'] > 0 ? [['label' => 'Recurring deductions', 'amount' => $data['recurring_deductions']]] : [],
            ]);
        });
        $this->logActivity($request, 'payroll.salary_structure_updated', $structure, null, ['employee_id' => $employee->id, 'effective_from' => $structure->effective_from->toDateString()]);

        return back()->with('success', 'Salary structure saved.');
    }

    public function store(Request $request, PayrollCalculator $calculator): RedirectResponse
    {
        abort_unless($request->user()?->hasPermissionTo('manage-payroll'), 403);
        $data = $request->validate([
            'month' => ['required', 'date_format:Y-m'],
            'absence_deduction_fraction' => ['required', 'numeric', 'between:0,1'],
            'unpaid_leave_deduction_fraction' => ['required', 'numeric', 'between:0,1'],
            'half_day_deduction_fraction' => ['required', 'numeric', 'between:0,1'],
            'overtime_rate_per_hour' => ['required', 'numeric', 'min:0', 'max:999999'],
            'standard_daily_minutes' => ['required', 'integer', 'between:1,1440'],
            'working_days_per_week' => ['required', 'integer', Rule::in([5, 6, 7])],
            'working_days_override' => ['nullable', 'integer', 'between:1,31'],
            'missing_attendance_as_absent' => ['required', 'boolean'],
        ]);
        $start = CarbonImmutable::createFromFormat('!Y-m', $data['month'])->startOfMonth();
        $end = $start->endOfMonth();
        if (Payroll::query()->whereDate('period_start', $start)->whereDate('period_end', $end)->exists()) {
            throw ValidationException::withMessages(['month' => 'Payroll already exists for this month.']);
        }
        $policyData = [
            'absence_deduction_fraction' => (float) $data['absence_deduction_fraction'],
            'unpaid_leave_deduction_fraction' => (float) $data['unpaid_leave_deduction_fraction'],
            'half_day_deduction_fraction' => (float) $data['half_day_deduction_fraction'],
            'overtime_rate_per_hour' => (float) $data['overtime_rate_per_hour'],
            'standard_daily_minutes' => (int) $data['standard_daily_minutes'],
            'working_days_per_week' => (int) $data['working_days_per_week'],
            'working_days_override' => isset($data['working_days_override']) ? (int) $data['working_days_override'] : 0,
            'missing_attendance_as_absent' => (bool) $data['missing_attendance_as_absent'],
        ];
        $items = [];
        foreach (Employee::query()->where('employment_status', 'active')->orderBy('id')->get() as $employee) {
            $policy = new PayrollPolicy(['rules' => $policyData]);
            $calculation = $calculator->calculate($employee, $start, $end, $policy);
            if ($calculation !== []) {
                $items[$employee->id] = $calculation;
            }
        }
        if ($items === []) {
            throw ValidationException::withMessages(['month' => 'No active employees have a salary structure effective during this month.']);
        }

        try {
            $payroll = DB::transaction(function () use ($request, $start, $end, $policyData, $items): Payroll {
                $policy = PayrollPolicy::create([
                    'name' => 'Payroll policy '.$start->format('F Y'),
                    'effective_from' => $start->toDateString(),
                    'rules' => $policyData,
                    'created_by' => $request->user()->id,
                ]);
                $payroll = Payroll::create([
                    'period_start' => $start->toDateString(), 'period_end' => $end->toDateString(),
                    'status' => 'draft', 'policy_id' => $policy->id, 'generated_by' => $request->user()->id,
                ]);
                foreach ($items as $employeeId => $calculation) {
                    $payroll->items()->create(['employee_id' => $employeeId, ...$calculation]);
                }

                return $payroll;
            });
        } catch (QueryException $exception) {
            if ($exception->getCode() === '23000') {
                throw ValidationException::withMessages(['month' => 'Payroll already exists for this month.']);
            }
            throw $exception;
        }
        $this->logActivity($request, 'payroll.draft_generated', $payroll, null, ['period_start' => $start->toDateString(), 'period_end' => $end->toDateString(), 'employee_count' => count($items)]);

        return to_route('admin.payroll.show', $payroll)->with('success', 'Payroll draft generated. Review adjustments before approval.');
    }

    public function show(Payroll $payroll): Response
    {
        $this->authorize('viewPayroll', $payroll);
        $payroll->load(['generator:id,name', 'approver:id,name', 'policy:id,name,rules', 'items.employee:id,employee_code,full_name,email']);

        return Inertia::render('payroll/show', [
            'payroll' => $payroll,
            'canManagePayroll' => request()->user()?->hasPermissionTo('manage-payroll') ?? false,
        ]);
    }

    public function adjust(Request $request, Payroll $payroll, PayrollItem $item): RedirectResponse
    {
        $this->authorize('approve', $payroll);
        abort_unless($item->payroll_id === $payroll->id, 404);
        $data = $request->validate([
            'bonuses' => ['required', 'numeric', 'min:0', 'max:999999999'],
            'overtime_amount' => ['required', 'numeric', 'min:0', 'max:999999999'],
            'deductions' => ['required', 'numeric', 'min:0', 'max:999999999'],
            'advance_deduction' => ['required', 'numeric', 'min:0', 'max:999999999'],
        ]);
        $item->update([
            ...$data,
            'final_payable' => max(0, round((float) $item->basic_amount + (float) $item->allowances + (float) $data['overtime_amount'] + (float) $data['bonuses'] - (float) $data['deductions'] - (float) $data['advance_deduction'], 2)),
        ]);
        $this->logActivity($request, 'payroll.item_adjusted', $payroll, null, ['payroll_item_id' => $item->id, 'final_payable' => $item->final_payable]);

        return back()->with('success', 'Payroll adjustment saved.');
    }

    public function approve(Request $request, Payroll $payroll): RedirectResponse
    {
        $this->authorize('approve', $payroll);
        DB::transaction(function () use ($request, $payroll): void {
            $payroll = Payroll::query()->whereKey($payroll->id)->lockForUpdate()->firstOrFail();
            if ($payroll->status !== 'draft') {
                throw ValidationException::withMessages(['payroll' => 'Only a draft payroll can be approved.']);
            }
            $payroll->update(['status' => 'approved', 'approved_by' => $request->user()->id, 'approved_at' => now()]);
            $this->logActivity($request, 'payroll.approved', $payroll, ['status' => 'draft'], ['status' => 'approved']);
        });
        $payroll->refresh()->load('items.employee.user');
        foreach ($payroll->items as $item) {
            if ($item->employee->user) {
                $item->employee->user->notify(new MonthlyPayrollSummaryNotification($item));
            }
        }

        return back()->with('success', 'Payroll approved. Employees can now access their payslips.');
    }

    public function payslip(Request $request, PayrollItem $item, PayslipPdf $pdf): StreamedResponse
    {
        $this->authorize('view', $item);
        abort_unless($item->payroll()->where('status', 'approved')->exists(), 404);
        $item->load(['employee:id,employee_code,full_name,email', 'payroll:id,period_start,period_end,status']);
        $slip = Payslip::firstOrNew(['payroll_item_id' => $item->id]);
        if (! $slip->exists || ! Storage::disk('local')->exists($slip->storage_path)) {
            $path = 'private-payslips/'.$item->payroll_id.'/'.$item->employee_id.'.pdf';
            $lines = [
                'Payslip for '.$item->payroll->period_start->format('F Y'),
                'Employee: '.$item->employee->full_name.' ('.$item->employee->employee_code.')',
                'Working days: '.$item->working_days.' | Present: '.$item->present_days.' | Absent: '.$item->absent_days,
                'Paid leave: '.$item->paid_leave_days.' | Unpaid leave: '.$item->unpaid_leave_days.' | Half days: '.$item->half_days,
                'Basic salary: '.$item->currency.' '.number_format((float) $item->basic_amount, 2),
                'Allowances: '.$item->currency.' '.number_format((float) $item->allowances, 2),
                'Overtime: '.$item->currency.' '.number_format((float) $item->overtime_amount, 2),
                'Bonuses: '.$item->currency.' '.number_format((float) $item->bonuses, 2),
                'Deductions: '.$item->currency.' '.number_format((float) $item->deductions, 2),
                'Advance deduction: '.$item->currency.' '.number_format((float) $item->advance_deduction, 2),
                'Final payable: '.$item->currency.' '.number_format((float) $item->final_payable, 2),
            ];
            Storage::disk('local')->put($path, $pdf->render($lines));
            $slip->fill(['storage_path' => $path, 'generated_at' => now()])->save();
        }

        return Storage::disk('local')->download($slip->storage_path, 'payslip-'.$item->employee->employee_code.'-'.$item->payroll->period_start->format('Y-m').'.pdf');
    }

    /** @param array<string, mixed>|null $before
     * @param  array<string, mixed>|null  $after
     */
    private function logActivity(Request $request, string $action, Payroll|SalaryStructure $subject, ?array $before, ?array $after): void
    {
        $log = ActivityLog::create([
            'actor_id' => $request->user()->id,
            'action' => $action,
            'before_changes' => $before,
            'after_changes' => $after,
            'ip_address' => $request->ip(),
        ]);
        $log->subject()->associate($subject);
        $log->save();
    }
}
