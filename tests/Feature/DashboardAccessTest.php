<?php

namespace Tests\Feature;

use App\Models\Attendance;
use App\Models\Employee;
use App\Models\Payroll;
use App\Models\PayrollItem;
use App\Models\Permission;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DashboardAccessTest extends TestCase
{
    use RefreshDatabase;

    public function test_employee_dashboard_only_returns_the_signed_in_employees_payroll(): void
    {
        [$user, $employee] = $this->employeeAccount('employee@example.com');
        [, $anotherEmployee] = $this->employeeAccount('another@example.com');
        $payroll = Payroll::create([
            'period_start' => now()->startOfMonth()->toDateString(),
            'period_end' => now()->endOfMonth()->toDateString(),
            'status' => 'approved',
        ]);
        $this->payrollItem($payroll, $employee, '12000.00');
        $this->payrollItem($payroll, $anotherEmployee, '99000.00');

        $this->actingAs($user)->get('/dashboard')->assertInertia(fn (Assert $page) => $page
            ->component('dashboard')
            ->where('mode', 'employee')
            ->where('employee.name', $employee->full_name)
            ->where('latestPayrollItem.final_payable', '12000.00')
            ->missing('stats')
            ->missing('payrollOverview'));
    }

    public function test_authorized_staff_dashboard_returns_company_metrics(): void
    {
        $user = User::factory()->create();
        $role = Role::create(['name' => 'HR Manager', 'slug' => 'hr-manager']);
        $role->permissions()->attach([
            Permission::create(['name' => 'Manage Employees', 'slug' => 'manage-employees'])->id,
            Permission::create(['name' => 'View Reports', 'slug' => 'view-reports'])->id,
        ]);
        $user->roles()->attach($role);

        [, $employee] = $this->employeeAccount('staff-member@example.com');
        Attendance::create([
            'employee_id' => $employee->id,
            'work_date' => now()->toDateString(),
            'check_in_at' => now(),
            'status' => 'present',
        ]);

        $this->actingAs($user)->get('/dashboard')->assertInertia(fn (Assert $page) => $page
            ->component('dashboard')
            ->where('mode', 'company')
            ->where('stats.employees', 1)
            ->where('stats.presentToday', 1)
            ->where('stats.payrollThisMonth', null)
            ->has('attendanceOverview', 7));
    }

    /** @return array{User, Employee} */
    private function employeeAccount(string $email): array
    {
        $user = User::factory()->create(['email' => $email]);
        $employee = Employee::create([
            'user_id' => $user->id,
            'employee_code' => strtoupper(substr(sha1($email), 0, 10)),
            'full_name' => 'Test Employee',
            'email' => $email,
            'joining_date' => now()->toDateString(),
        ]);

        return [$user, $employee];
    }

    private function payrollItem(Payroll $payroll, Employee $employee, string $payable): PayrollItem
    {
        return PayrollItem::create([
            'payroll_id' => $payroll->id,
            'employee_id' => $employee->id,
            'working_days' => 26,
            'basic_amount' => $payable,
            'final_payable' => $payable,
            'calculation_snapshot' => ['source' => 'test'],
        ]);
    }
}
