<?php

namespace Tests\Feature;

use App\Models\Attendance;
use App\Models\Employee;
use App\Models\LeaveApplication;
use App\Models\LeaveType;
use App\Models\Payroll;
use App\Models\PayrollItem;
use App\Models\PayrollPolicy;
use App\Models\Permission;
use App\Models\Role;
use App\Models\SalaryStructure;
use App\Models\User;
use App\Notifications\MonthlyPayrollSummaryNotification;
use Carbon\CarbonImmutable;
use Carbon\CarbonPeriod;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PayrollManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        Storage::fake('local');
    }

    private function payrollManager(): User
    {
        $user = User::factory()->create();
        $permissions = collect(['manage-payroll', 'view-payroll'])->map(fn ($slug) => Permission::create(['slug' => $slug, 'name' => $slug]));
        $role = Role::create(['slug' => 'accountant', 'name' => 'Accountant']);
        $role->permissions()->attach($permissions);
        $user->roles()->attach($role);

        return $user;
    }

    private function salariedEmployee(): array
    {
        $user = User::factory()->create();
        $employee = Employee::create([
            'user_id' => $user->id,
            'employee_code' => 'STRX-2026-000001',
            'full_name' => $user->name,
            'email' => $user->email,
            'joining_date' => '2026-01-01',
            'employment_status' => 'active',
        ]);
        SalaryStructure::create([
            'employee_id' => $employee->id,
            'monthly_basic' => 30000,
            'currency' => 'INR',
            'effective_from' => '2026-01-01',
            'recurring_allowances' => [],
            'recurring_deductions' => [],
        ]);

        return [$user, $employee];
    }

    public function test_configured_monthly_payroll_applies_paid_and_unpaid_leave_rules(): void
    {
        $manager = $this->payrollManager();
        [, $employee] = $this->salariedEmployee();
        $paid = LeaveType::create(['name' => 'Paid Leave', 'slug' => 'paid-leave', 'is_paid' => true]);
        $unpaid = LeaveType::create(['name' => 'Unpaid Leave', 'slug' => 'unpaid-leave', 'is_paid' => false]);
        LeaveApplication::create(['employee_id' => $employee->id, 'leave_type_id' => $paid->id, 'starts_on' => '2026-07-27', 'ends_on' => '2026-07-28', 'requested_days' => 2, 'reason' => 'Approved paid leave.', 'status' => 'approved']);
        LeaveApplication::create(['employee_id' => $employee->id, 'leave_type_id' => $unpaid->id, 'starts_on' => '2026-07-29', 'ends_on' => '2026-07-30', 'requested_days' => 2, 'reason' => 'Approved unpaid leave.', 'status' => 'approved']);

        $present = 0;
        foreach (CarbonPeriod::create(CarbonImmutable::parse('2026-07-01'), CarbonImmutable::parse('2026-07-31')) as $date) {
            if ($date->isSunday()) {
                continue;
            }
            if ($date->betweenIncluded(CarbonImmutable::parse('2026-07-27'), CarbonImmutable::parse('2026-07-30'))) {
                Attendance::create(['employee_id' => $employee->id, 'work_date' => $date->toDateString(), 'status' => 'on-leave', 'source' => 'leave']);

                continue;
            }
            if ($present < 22) {
                Attendance::create(['employee_id' => $employee->id, 'work_date' => $date->toDateString(), 'status' => 'present', 'working_minutes' => 540]);
                $present++;
            }
        }

        $response = $this->actingAs($manager)->post(route('admin.payroll.store'), [
            'month' => '2026-07',
            'absence_deduction_fraction' => 1,
            'unpaid_leave_deduction_fraction' => 1,
            'half_day_deduction_fraction' => 0.5,
            'overtime_rate_per_hour' => 0,
            'standard_daily_minutes' => 540,
            'working_days_per_week' => 6,
            'working_days_override' => 26,
            'missing_attendance_as_absent' => false,
        ]);
        $response->assertRedirect(route('admin.payroll.show', Payroll::firstOrFail()));

        $item = PayrollItem::firstOrFail();
        $this->assertSame(26, $item->working_days);
        $this->assertSame(22.0, (float) $item->present_days);
        $this->assertSame(2.0, (float) $item->paid_leave_days);
        $this->assertSame(2.0, (float) $item->unpaid_leave_days);
        $this->assertSame(27692.31, (float) $item->final_payable);
        $this->assertDatabaseHas('payrolls', ['id' => $item->payroll_id, 'status' => 'draft']);
        $this->assertDatabaseHas('activity_logs', ['action' => 'payroll.draft_generated']);

        $this->actingAs($manager)->post(route('admin.payroll.store'), [
            'month' => '2026-07', 'absence_deduction_fraction' => 1, 'unpaid_leave_deduction_fraction' => 1,
            'half_day_deduction_fraction' => 0.5, 'overtime_rate_per_hour' => 0, 'standard_daily_minutes' => 540,
            'working_days_per_week' => 6, 'working_days_override' => 26, 'missing_attendance_as_absent' => false,
        ])->assertSessionHasErrors('month');
    }

    public function test_only_payroll_roles_can_generate_and_only_employee_can_download_approved_payslip(): void
    {
        $manager = $this->payrollManager();
        [$employeeUser, $employee] = $this->salariedEmployee();
        $otherUser = User::factory()->create();
        $policy = PayrollPolicy::create(['name' => 'Test policy', 'effective_from' => '2026-01-01', 'rules' => []]);
        $payroll = Payroll::create(['period_start' => '2026-10-01', 'period_end' => '2026-10-31', 'status' => 'approved', 'policy_id' => $policy->id]);
        $item = PayrollItem::create([
            'payroll_id' => $payroll->id, 'employee_id' => $employee->id,
            'working_days' => 22, 'present_days' => 22, 'absent_days' => 0,
            'paid_leave_days' => 0, 'unpaid_leave_days' => 0, 'half_days' => 0,
            'basic_amount' => 30000, 'allowances' => 0, 'overtime_amount' => 0, 'bonuses' => 0,
            'deductions' => 0, 'advance_deduction' => 0, 'final_payable' => 30000,
            'currency' => 'INR', 'calculation_snapshot' => ['period_basic' => 30000],
        ]);

        $this->actingAs(User::factory()->create())->get(route('admin.payroll.index'))->assertForbidden();
        $this->actingAs($manager)->get(route('admin.payroll.index'))->assertOk();
        $this->actingAs($employeeUser)->get(route('payroll.payslip', $item))->assertOk()->assertHeader('content-type', 'application/pdf');
        Storage::disk('local')->assertExists('private-payslips/'.$payroll->id.'/'.$employee->id.'.pdf');
        $this->actingAs($otherUser)->get(route('payroll.payslip', $item))->assertForbidden();
    }

    public function test_accountant_can_update_salary_effective_date_without_overlapping_the_prior_structure(): void
    {
        $manager = $this->payrollManager();
        [, $employee] = $this->salariedEmployee();

        $this->actingAs($manager)->put(route('admin.payroll.salary.update', $employee), [
            'monthly_basic' => 35000, 'currency' => 'INR', 'effective_from' => '2026-07-01', 'allowances' => 1000, 'recurring_deductions' => 500,
        ])->assertRedirect()->assertSessionHasNoErrors();

        $current = SalaryStructure::query()->where('employee_id', $employee->id)->orderByDesc('effective_from')->firstOrFail();
        $prior = SalaryStructure::query()->where('employee_id', $employee->id)->whereNotNull('effective_to')->firstOrFail();
        $this->assertSame(35000.0, (float) $current->monthly_basic);
        $this->assertSame('2026-07-01', $current->effective_from->toDateString());
        $this->assertSame('2026-06-30', $prior->effective_to->toDateString());
    }

    public function test_draft_adjustments_are_saved_before_approval_and_payslip_access(): void
    {
        Notification::fake();
        $manager = $this->payrollManager();
        [$employeeUser, $employee] = $this->salariedEmployee();
        $policy = PayrollPolicy::create(['name' => 'Test policy', 'effective_from' => '2026-01-01', 'rules' => []]);
        $payroll = Payroll::create(['period_start' => '2026-10-01', 'period_end' => '2026-10-31', 'status' => 'draft', 'policy_id' => $policy->id]);
        $item = PayrollItem::create([
            'payroll_id' => $payroll->id, 'employee_id' => $employee->id,
            'working_days' => 22, 'present_days' => 22, 'absent_days' => 0,
            'paid_leave_days' => 0, 'unpaid_leave_days' => 0, 'half_days' => 0,
            'basic_amount' => 30000, 'allowances' => 0, 'overtime_amount' => 0, 'bonuses' => 0,
            'deductions' => 0, 'advance_deduction' => 0, 'final_payable' => 30000,
            'currency' => 'INR', 'calculation_snapshot' => ['period_basic' => 30000],
        ]);

        $this->actingAs($employeeUser)->get(route('payroll.payslip', $item))->assertForbidden();
        $this->actingAs($manager)->put(route('admin.payroll.items.update', [$payroll, $item]), [
            'bonuses' => 500, 'overtime_amount' => 0, 'deductions' => 1000, 'advance_deduction' => 0,
        ])->assertRedirect();
        $this->assertDatabaseHas('payroll_items', ['id' => $item->id, 'final_payable' => 29500]);
        $this->actingAs($manager)->post(route('admin.payroll.approve', $payroll))->assertRedirect();
        $this->actingAs($employeeUser)->get(route('payroll.payslip', $item))->assertOk();
        Notification::assertSentTo($employeeUser, MonthlyPayrollSummaryNotification::class);
        $this->assertDatabaseHas('activity_logs', ['action' => 'payroll.approved']);
    }
}
