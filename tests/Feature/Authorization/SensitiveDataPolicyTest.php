<?php

namespace Tests\Feature\Authorization;

use App\Models\Employee;
use App\Models\Permission;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Gate;
use Tests\TestCase;

class SensitiveDataPolicyTest extends TestCase
{
    use RefreshDatabase;

    public function test_employee_can_only_view_their_own_profile_and_compensation(): void
    {
        [$owner, $ownedEmployee] = $this->employeeAccount('own@example.com');
        [, $otherEmployee] = $this->employeeAccount('other@example.com');

        $this->assertTrue(Gate::forUser($owner)->allows('view', $ownedEmployee));
        $this->assertTrue(Gate::forUser($owner)->allows('viewCompensation', $ownedEmployee));
        $this->assertFalse(Gate::forUser($owner)->allows('view', $otherEmployee));
        $this->assertFalse(Gate::forUser($owner)->allows('viewCompensation', $otherEmployee));
        $this->assertFalse(Gate::forUser($owner)->allows('viewBankDetails', $ownedEmployee));
    }

    public function test_payroll_permission_grants_compensation_access_without_bank_access(): void
    {
        [$user] = $this->employeeAccount('accountant@example.com');
        [, $employee] = $this->employeeAccount('subject@example.com');
        $role = Role::create(['name' => 'Accountant', 'slug' => 'accountant']);
        $permission = Permission::create(['name' => 'View Payroll', 'slug' => 'view-payroll']);
        $role->permissions()->attach($permission);
        $user->roles()->attach($role);

        $this->assertTrue(Gate::forUser($user)->allows('viewCompensation', $employee));
        $this->assertFalse(Gate::forUser($user)->allows('viewBankDetails', $employee));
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
            'joining_date' => '2026-01-01',
        ]);

        return [$user, $employee];
    }
}
