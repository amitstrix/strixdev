<?php

namespace Tests\Feature\Authorization;

use App\Models\Permission;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RolePermissionTest extends TestCase
{
    use RefreshDatabase;

    public function test_permissions_are_resolved_through_assigned_roles(): void
    {
        $user = User::factory()->create();
        $role = Role::create(['name' => 'Accountant', 'slug' => 'accountant']);
        $permission = Permission::create(['name' => 'View payroll', 'slug' => 'view-payroll']);
        $role->permissions()->attach($permission);
        $user->roles()->attach($role);

        $this->assertTrue($user->hasRole('accountant'));
        $this->assertTrue($user->hasPermissionTo('view-payroll'));
        $this->assertFalse($user->hasPermissionTo('manage-roles'));
    }

    public function test_super_admin_role_grants_all_permissions(): void
    {
        $user = User::factory()->create();
        $user->roles()->attach(Role::create(['name' => 'Super Admin', 'slug' => 'super-admin']));

        $this->assertTrue($user->hasPermissionTo('manage-company-settings'));
        $this->assertTrue($user->hasPermissionTo('any-future-permission'));
    }
}
