<?php

namespace Tests\Feature;

use App\Models\Department;
use App\Models\Employee;
use App\Models\Permission;
use App\Models\Role;
use App\Models\User;
use App\Notifications\QueuedPasswordReset;
use App\Notifications\QueuedVerifyEmail;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class EmployeeManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
    }

    private function manager(): User
    {
        $user = User::factory()->create();
        $permission = Permission::create(['slug' => 'manage-employees', 'name' => 'Manage employees']);
        $role = Role::create(['slug' => 'hr-manager', 'name' => 'HR Manager']);
        $role->permissions()->attach($permission);
        $user->roles()->attach($role);

        return $user;
    }

    public function test_employee_manager_can_create_employee_and_employee_account(): void
    {
        Notification::fake();
        $manager = $this->manager();
        $department = Department::create(['name' => 'Engineering', 'is_active' => true]);

        $response = $this->actingAs($manager)->post(route('admin.employees.store'), [
            'full_name' => 'Asha Shah',
            'email' => 'asha@example.com',
            'department_id' => $department->id,
            'joining_date' => '2026-01-15',
            'employment_status' => 'active',
            'create_account' => true,
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('employees', ['email' => 'asha@example.com', 'department_id' => $department->id]);
        $this->assertDatabaseHas('users', ['email' => 'asha@example.com', 'is_active' => true]);
        $this->assertDatabaseHas('roles', ['slug' => 'employee']);
        $this->assertDatabaseHas('employees', ['employee_code' => 'STRX-2026-000001']);
        $employeeUser = User::query()->where('email', 'asha@example.com')->firstOrFail();
        Notification::assertSentTo($employeeUser, QueuedPasswordReset::class);
        Notification::assertSentTo($employeeUser, QueuedVerifyEmail::class);
    }

    public function test_employee_cannot_open_employee_directory(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)->get(route('admin.employees.index'))->assertForbidden();
    }

    public function test_employee_documents_are_stored_privately_and_only_the_owner_or_manager_can_download(): void
    {
        Storage::fake('local');
        $manager = $this->manager();
        $employeeUser = User::factory()->create();
        $employee = Employee::create([
            'user_id' => $employeeUser->id,
            'employee_code' => 'STRX-2026-000001',
            'full_name' => $employeeUser->name,
            'email' => $employeeUser->email,
            'joining_date' => '2026-01-15',
            'employment_status' => 'active',
        ]);

        $this->actingAs($manager)->post(route('admin.employees.documents.store', $employee), [
            'document_type' => 'contract',
            'document' => UploadedFile::fake()->createWithContent('contract.pdf', '%PDF-1.4 private contract'),
        ])->assertRedirect();

        $this->assertDatabaseHas('employee_documents', ['employee_id' => $employee->id, 'original_name' => 'contract.pdf']);
        $document = $employee->documents()->firstOrFail();
        Storage::disk('local')->assertExists($document->storage_path);
        $this->actingAs($employeeUser)->get(route('admin.employees.documents.download', [$employee, $document]))->assertOk();
        $other = User::factory()->create();
        $this->actingAs($other)->get(route('admin.employees.documents.download', [$employee, $document]))->assertForbidden();
    }

    public function test_bank_details_are_encrypted_and_hidden_from_hr_directory_response(): void
    {
        $manager = $this->manager();
        $employee = Employee::create([
            'employee_code' => 'STRX-2026-000001',
            'full_name' => 'Asha Shah',
            'email' => 'asha@example.com',
            'joining_date' => '2026-01-15',
            'employment_status' => 'active',
            'bank_details' => ['account_number' => '1234567890'],
        ]);
        $employee->refresh();

        $this->assertSame('1234567890', $employee->bank_details['account_number']);
        $this->assertStringNotContainsString('1234567890', (string) $employee->getRawOriginal('bank_details'));
        $this->actingAs($manager)->get(route('admin.employees.show', $employee))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->where('canViewBankDetails', false)->where('bankDetails', null));
    }

    public function test_deactivated_employee_account_is_logged_out(): void
    {
        $user = User::factory()->create(['is_active' => false]);

        $this->actingAs($user)->get(route('dashboard'))
            ->assertRedirect(route('login'))
            ->assertSessionHasErrors('email');
        $this->assertGuest();
    }
}
