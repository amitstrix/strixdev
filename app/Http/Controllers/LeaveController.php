<?php

namespace App\Http\Controllers;

use App\Models\Attendance;
use App\Models\AttendanceAudit;
use App\Models\Employee;
use App\Models\LeaveApplication;
use App\Models\LeaveBalance;
use App\Models\LeaveType;
use App\Models\User;
use App\Notifications\LeaveApplicationNotification;
use Carbon\CarbonImmutable;
use Carbon\CarbonPeriod;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class LeaveController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user instanceof User, 403);
        $managed = $user->hasPermissionTo('manage-leaves');
        $employee = $user->employee;
        abort_unless($managed || $employee, 403);

        $applications = LeaveApplication::query()->with(['leaveType:id,name,is_paid', 'employee:id,employee_code,full_name', 'reviewer:id,name'])
            ->when(! $managed, fn ($query) => $query->where('employee_id', $employee?->id))
            ->when($managed && $request->filled('status'), fn ($query) => $query->where('status', $request->query('status')))
            ->latest('created_at')->paginate(15)->withQueryString();

        return Inertia::render('leave/index', [
            'applications' => $applications,
            'leaveTypes' => LeaveType::query()->where('is_active', true)->orderBy('name')->get(['id', 'name', 'is_paid', 'requires_document']),
            'balances' => $managed
                ? LeaveBalance::query()->with(['employee:id,full_name,employee_code', 'leaveType:id,name,is_paid'])->where('year', now()->year)->get()
                : $employee->leaveBalances()->with('leaveType:id,name,is_paid')->where('year', now()->year)->get(),
            'employees' => $managed ? Employee::query()->where('employment_status', 'active')->orderBy('full_name')->get(['id', 'full_name', 'employee_code']) : [],
            'filters' => ['status' => $request->query('status')],
            'managed' => $managed,
            'canManageEmployees' => $user->hasPermissionTo('manage-employees'),
            'employeeId' => $employee?->id,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $user = $request->user();
        $employee = $user?->employee;
        abort_unless($employee instanceof Employee, 403, 'Your account is not linked to an employee profile.');
        $this->authorize('create', [LeaveApplication::class, $employee]);
        $data = $request->validate([
            'leave_type_id' => ['required', 'integer', Rule::exists('leave_types', 'id')->where('is_active', true)],
            'starts_on' => ['required', 'date'],
            'ends_on' => ['required', 'date', 'after_or_equal:starts_on'],
            'reason' => ['required', 'string', 'min:10', 'max:2000'],
            'supporting_document' => ['nullable', 'file', 'mimes:pdf,doc,docx,jpg,jpeg,png', 'max:5120'],
        ]);
        $type = LeaveType::query()->whereKey((int) $data['leave_type_id'])->firstOrFail();
        if ($type->requires_document && ! $request->hasFile('supporting_document')) {
            throw ValidationException::withMessages(['supporting_document' => 'This leave type requires a supporting document.']);
        }
        if (! $this->hasWorkingDay($data['starts_on'], $data['ends_on'])) {
            throw ValidationException::withMessages(['starts_on' => 'The selected dates must include at least one weekday.']);
        }
        $overlap = $employee->leaveApplications()->whereIn('status', ['pending', 'approved'])
            ->whereDate('starts_on', '<=', $data['ends_on'])->whereDate('ends_on', '>=', $data['starts_on'])->exists();
        if ($overlap) {
            throw ValidationException::withMessages(['starts_on' => 'These dates overlap a pending or approved leave request.']);
        }
        $file = $request->file('supporting_document');
        $path = $file?->store('employee-leave-documents/'.$employee->employee_code, 'local');
        $application = $employee->leaveApplications()->create([
            'leave_type_id' => $type->id,
            'starts_on' => $data['starts_on'],
            'ends_on' => $data['ends_on'],
            'requested_days' => $this->workingDays($data['starts_on'], $data['ends_on']),
            'reason' => $data['reason'],
            'supporting_document_path' => $path,
            'status' => 'pending',
        ]);

        $reviewers = User::query()->whereHas('roles.permissions', fn ($query) => $query->where('slug', 'manage-leaves'))->get();
        Notification::send($reviewers, new LeaveApplicationNotification($application, 'submitted'));

        return back()->with('success', 'Leave request submitted. HR has been notified.');
    }

    public function review(Request $request, LeaveApplication $application): RedirectResponse
    {
        $this->authorize('review', $application);
        $data = $request->validate([
            'status' => ['required', Rule::in(['approved', 'rejected'])],
            'review_note' => ['nullable', 'string', 'max:2000', Rule::requiredIf(fn () => $request->input('status') === 'rejected')],
        ]);
        $application->loadMissing('leaveType');

        DB::transaction(function () use ($application, $data, $request): void {
            $application = LeaveApplication::query()->whereKey($application->id)->lockForUpdate()->firstOrFail();
            if ($application->status !== 'pending') {
                throw ValidationException::withMessages(['status' => 'This leave request has already been reviewed.']);
            }
            $application->load('leaveType');
            if ($data['status'] === 'approved') {
                $this->applyApprovedLeave($application);
            }
            $application->update([
                'status' => $data['status'],
                'reviewed_by' => $request->user()->id,
                'reviewed_at' => now(),
                'review_note' => $data['review_note'] ?? null,
            ]);
        });
        $application->refresh();
        $application->loadMissing(['employee.user', 'leaveType']);

        if ($application->employee->user) {
            $application->employee->user->notify(new LeaveApplicationNotification($application, $data['status']));
        }

        return back()->with('success', 'Leave request '.$data['status'].'. The employee has been notified.');
    }

    public function updateBalance(Request $request, Employee $employee, LeaveType $leaveType): RedirectResponse
    {
        abort_unless($request->user()?->hasPermissionTo('manage-leaves'), 403);
        $data = $request->validate([
            'year' => ['required', 'integer', 'between:2000,2200'],
            'entitled_days' => ['required', 'numeric', 'min:0', 'max:366'],
            'is_paid' => ['required', 'boolean'],
            'requires_document' => ['required', 'boolean'],
        ]);
        $balance = LeaveBalance::firstOrNew(['employee_id' => $employee->id, 'leave_type_id' => $leaveType->id, 'year' => $data['year']]);
        if ((float) $data['entitled_days'] < (float) $balance->used_days) {
            throw ValidationException::withMessages(['entitled_days' => 'Entitlement cannot be lower than leave already used.']);
        }
        $balance->entitled_days = $data['entitled_days'];
        $balance->save();
        $leaveType->update(['is_paid' => $data['is_paid'], 'requires_document' => $data['requires_document']]);

        return back()->with('success', 'Leave policy and balance updated.');
    }

    public function download(LeaveApplication $application): StreamedResponse
    {
        $user = request()->user();
        abort_unless($user instanceof User && ($user->hasPermissionTo('manage-leaves') || $user->employee?->id === $application->employee_id), 403);
        $path = $application->supporting_document_path;
        abort_unless(is_string($path) && $path !== '', 404);

        return Storage::disk('local')->download($path, basename($path));
    }

    private function applyApprovedLeave(LeaveApplication $application): void
    {
        $start = CarbonImmutable::parse($application->starts_on);
        $end = CarbonImmutable::parse($application->ends_on);
        $workingDaysByYear = [];
        foreach (CarbonPeriod::create($start, $end) as $date) {
            if ($date->isWeekend()) {
                continue;
            }
            $workingDaysByYear[$date->year] = ($workingDaysByYear[$date->year] ?? 0) + 1;
            $attendance = Attendance::firstOrNew(['employee_id' => $application->employee_id, 'work_date' => $date->toDateString()]);
            if ($attendance->exists && in_array($attendance->status, ['present', 'late', 'half-day'], true)) {
                throw ValidationException::withMessages(['status' => 'An attendance record already exists during this leave period. Resolve the attendance first.']);
            }
            $before = $attendance->exists ? $attendance->only(['status', 'source', 'notes']) : null;
            $attendance->fill(['status' => 'on-leave', 'source' => 'leave', 'notes' => 'Approved leave request #'.$application->id]);
            $attendance->save();
            AttendanceAudit::create([
                'attendance_id' => $attendance->id,
                'actor_id' => request()->user()?->id,
                'before_changes' => $before,
                'after_changes' => ['status' => 'on-leave', 'source' => 'leave'],
                'reason' => 'Attendance synchronized from approved leave request #'.$application->id,
            ]);
        }

        if ($application->leaveType->is_paid) {
            $balancesExist = LeaveBalance::query()->where('employee_id', $application->employee_id)
                ->where('leave_type_id', $application->leave_type_id)->whereIn('year', array_keys($workingDaysByYear))->exists();
            foreach ($workingDaysByYear as $year => $days) {
                $balance = LeaveBalance::query()->where('employee_id', $application->employee_id)
                    ->where('leave_type_id', $application->leave_type_id)->where('year', $year)->lockForUpdate()->first();
                if ($balancesExist && ! $balance) {
                    throw ValidationException::withMessages(['status' => 'A leave balance must be configured for each year in this request.']);
                }
                if ($balance) {
                    $remaining = (float) $balance->entitled_days - (float) $balance->used_days;
                    if ($remaining < $days) {
                        throw ValidationException::withMessages(['status' => 'The employee does not have enough remaining leave balance.']);
                    }
                    $balance->increment('used_days', $days);
                }
            }
        }
    }

    private function workingDays(string $start, string $end): int
    {
        $days = 0;
        foreach (CarbonPeriod::create(CarbonImmutable::parse($start), CarbonImmutable::parse($end)) as $date) {
            $days += $date->isWeekend() ? 0 : 1;
        }

        return $days;
    }

    private function hasWorkingDay(string $start, string $end): bool
    {
        return $this->workingDays($start, $end) > 0;
    }
}
