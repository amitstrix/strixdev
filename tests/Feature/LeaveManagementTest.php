<?php

namespace Tests\Feature;

use App\Models\Attendance;
use App\Models\AttendanceAudit;
use App\Models\Employee;
use App\Models\LeaveApplication;
use App\Models\LeaveBalance;
use App\Models\LeaveType;
use App\Models\Permission;
use App\Models\Role;
use App\Models\User;
use App\Notifications\LeaveApplicationNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class LeaveManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
    }

    private function employeeUser(string $name = 'Employee'): array
    {
        $user = User::factory()->create(['name' => $name]);
        $employee = Employee::create([
            'user_id' => $user->id,
            'employee_code' => fake()->unique()->numerify('STRX-2026-######'),
            'full_name' => $user->name,
            'email' => $user->email,
            'joining_date' => today(),
            'employment_status' => 'active',
        ]);

        return [$user, $employee];
    }

    private function leaveManager(): User
    {
        $user = User::factory()->create();
        $permission = Permission::create(['slug' => 'manage-leaves', 'name' => 'Manage leaves']);
        $role = Role::create(['slug' => 'hr-manager', 'name' => 'HR Manager']);
        $role->permissions()->attach($permission);
        $user->roles()->attach($role);

        return $user;
    }

    public function test_employee_can_apply_with_private_document_and_hr_is_notified(): void
    {
        Notification::fake();
        Storage::fake('local');
        [$user, $employee] = $this->employeeUser();
        $manager = $this->leaveManager();
        $type = LeaveType::create(['name' => 'Sick Leave', 'slug' => 'sick-leave', 'requires_document' => true]);

        $this->actingAs($user)->post(route('leave.store'), [
            'leave_type_id' => $type->id,
            'starts_on' => '2026-12-21',
            'ends_on' => '2026-12-25',
            'reason' => 'I need time away to recover from an illness.',
            'supporting_document' => UploadedFile::fake()->create('doctor-note.pdf', 30, 'application/pdf'),
        ])->assertRedirect()->assertSessionHasNoErrors();

        $application = LeaveApplication::firstOrFail();
        $this->assertSame('5.00', $application->requested_days);
        Storage::disk('local')->assertExists($application->supporting_document_path);
        Notification::assertSentTo($manager, LeaveApplicationNotification::class, fn ($notification) => $notification->event === 'submitted');
    }

    public function test_approved_paid_leave_updates_balance_attendance_and_notifies_employee(): void
    {
        Notification::fake();
        [$user, $employee] = $this->employeeUser();
        $manager = $this->leaveManager();
        $type = LeaveType::create(['name' => 'Paid Leave', 'slug' => 'paid-leave', 'is_paid' => true]);
        $balance = LeaveBalance::create(['employee_id' => $employee->id, 'leave_type_id' => $type->id, 'year' => 2026, 'entitled_days' => 5, 'used_days' => 0]);
        $application = LeaveApplication::create([
            'employee_id' => $employee->id, 'leave_type_id' => $type->id,
            'starts_on' => '2026-12-21', 'ends_on' => '2026-12-25', 'requested_days' => 5,
            'reason' => 'Approved annual leave request.', 'status' => 'pending',
        ]);

        $this->actingAs($manager)->put(route('admin.leave.review', $application), ['status' => 'approved'])->assertRedirect()->assertSessionHasNoErrors();

        $this->assertDatabaseHas('leave_applications', ['id' => $application->id, 'status' => 'approved']);
        $this->assertDatabaseHas('leave_applications', ['id' => $application->id, 'status' => 'approved', 'reviewed_by' => $manager->id]);
        $this->assertSame(5.0, (float) $balance->fresh()->used_days);
        $this->assertSame(5, Attendance::query()->where('employee_id', $employee->id)->where('status', 'on-leave')->count());
        $this->assertSame(5, AttendanceAudit::query()->count());
        Notification::assertSentTo($user, LeaveApplicationNotification::class, fn ($notification) => $notification->event === 'approved');
    }

    public function test_employee_history_is_scoped_to_their_own_requests(): void
    {
        [$owner, $employee] = $this->employeeUser('Asha Shah');
        [, $otherEmployee] = $this->employeeUser('Ravi Kumar');
        $type = LeaveType::create(['name' => 'Unpaid Leave', 'slug' => 'unpaid-leave']);
        LeaveApplication::create(['employee_id' => $employee->id, 'leave_type_id' => $type->id, 'starts_on' => '2026-12-21', 'ends_on' => '2026-12-21', 'requested_days' => 1, 'reason' => 'Personal day request.', 'status' => 'pending']);
        LeaveApplication::create(['employee_id' => $otherEmployee->id, 'leave_type_id' => $type->id, 'starts_on' => '2026-12-21', 'ends_on' => '2026-12-21', 'requested_days' => 1, 'reason' => 'Private personal leave.', 'status' => 'pending']);

        $this->actingAs($owner)->get(route('leave.index'))->assertOk()->assertSee('Asha Shah')->assertDontSee('Ravi Kumar');
    }

    public function test_paid_leave_crossing_a_year_uses_each_years_balance(): void
    {
        Notification::fake();
        [, $employee] = $this->employeeUser();
        $manager = $this->leaveManager();
        $type = LeaveType::create(['name' => 'Paid Leave', 'slug' => 'paid-leave', 'is_paid' => true]);
        $balance2026 = LeaveBalance::create(['employee_id' => $employee->id, 'leave_type_id' => $type->id, 'year' => 2026, 'entitled_days' => 1, 'used_days' => 0]);
        $balance2027 = LeaveBalance::create(['employee_id' => $employee->id, 'leave_type_id' => $type->id, 'year' => 2027, 'entitled_days' => 2, 'used_days' => 0]);
        $application = LeaveApplication::create([
            'employee_id' => $employee->id, 'leave_type_id' => $type->id,
            'starts_on' => '2026-12-31', 'ends_on' => '2027-01-04', 'requested_days' => 3,
            'reason' => 'Leave spans the new year period.', 'status' => 'pending',
        ]);

        $this->actingAs($manager)->put(route('admin.leave.review', $application), ['status' => 'approved'])->assertRedirect()->assertSessionHasNoErrors();

        $this->assertSame(1.0, (float) $balance2026->fresh()->used_days);
        $this->assertSame(2.0, (float) $balance2027->fresh()->used_days);
    }
}
