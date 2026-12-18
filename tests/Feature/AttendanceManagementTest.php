<?php

namespace Tests\Feature;

use App\Models\Attendance;
use App\Models\Employee;
use App\Models\Permission;
use App\Models\Role;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AttendanceManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
    }

    private function employeeUser(): array
    {
        $user = User::factory()->create();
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

    private function attendanceManager(): User
    {
        $user = User::factory()->create();
        $permission = Permission::create(['slug' => 'manage-attendance', 'name' => 'Manage attendance']);
        $role = Role::create(['slug' => 'hr-manager', 'name' => 'HR Manager']);
        $role->permissions()->attach($permission);
        $user->roles()->attach($role);

        return $user;
    }

    public function test_employee_can_check_in_once_and_check_out_with_working_time(): void
    {
        CarbonImmutable::setTestNow(CarbonImmutable::parse('2026-12-16 09:00:00'));
        [$user, $employee] = $this->employeeUser();

        $this->actingAs($user)->post(route('attendance.check-in'))->assertSessionHasNoErrors();
        $this->assertDatabaseHas('attendances', ['employee_id' => $employee->id, 'status' => 'present']);
        $this->actingAs($user)->post(route('attendance.check-in'))->assertSessionHasErrors('attendance');

        CarbonImmutable::setTestNow(CarbonImmutable::parse('2026-12-16 18:00:00'));
        $this->actingAs($user)->post(route('attendance.check-out'))->assertSessionHasNoErrors();
        $this->assertDatabaseHas('attendances', ['employee_id' => $employee->id, 'working_minutes' => 540]);
        CarbonImmutable::setTestNow();
    }

    public function test_employee_cannot_see_or_correct_another_employees_attendance(): void
    {
        [$owner, $employee] = $this->employeeUser();
        [$other] = $this->employeeUser();
        $record = Attendance::create(['employee_id' => $employee->id, 'work_date' => today(), 'status' => 'present']);

        $this->actingAs($other)->get(route('attendance.index'))->assertOk()->assertDontSee($employee->full_name);
        $this->actingAs($other)->put(route('admin.attendance.correct', $record), [
            'status' => 'absent', 'reason' => 'Wrong employee correction',
        ])->assertForbidden();
        $this->assertDatabaseHas('attendances', ['id' => $record->id, 'status' => 'present']);
        $this->assertNotNull($owner);
    }

    public function test_hr_correction_creates_audit_history(): void
    {
        $manager = $this->attendanceManager();
        [, $employee] = $this->employeeUser();
        $record = Attendance::create(['employee_id' => $employee->id, 'work_date' => today(), 'status' => 'present']);

        $this->actingAs($manager)->put(route('admin.attendance.correct', $record), [
            'status' => 'half-day', 'reason' => 'Employee left early for a medical visit', 'notes' => 'Reviewed with HR',
        ])->assertRedirect();

        $this->assertDatabaseHas('attendances', ['id' => $record->id, 'status' => 'half-day', 'source' => 'manual']);
        $this->assertDatabaseHas('attendance_audits', ['attendance_id' => $record->id, 'actor_id' => $manager->id, 'reason' => 'Employee left early for a medical visit']);
    }

    public function test_hr_can_add_a_missed_or_absent_record_with_an_audit_entry(): void
    {
        $manager = $this->attendanceManager();
        [, $employee] = $this->employeeUser();

        $this->actingAs($manager)->post(route('admin.attendance.store'), [
            'employee_id' => $employee->id,
            'work_date' => '2026-12-15',
            'status' => 'absent',
            'reason' => 'Approved HR correction for missed entry',
        ])->assertRedirect();

        $record = Attendance::query()->where('employee_id', $employee->id)->firstOrFail();
        $this->assertSame('manual', $record->source);
        $this->assertDatabaseHas('attendance_audits', ['attendance_id' => $record->id, 'actor_id' => $manager->id]);
    }
}
