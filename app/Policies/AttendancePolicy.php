<?php

namespace App\Policies;

use App\Models\Attendance;
use App\Models\Employee;
use App\Models\User;

class AttendancePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo('manage-attendance');
    }

    public function view(User $user, Attendance $attendance): bool
    {
        return $user->hasPermissionTo('manage-attendance') || $user->employee?->is($attendance->employee) === true;
    }

    public function checkIn(User $user, Employee $employee): bool
    {
        return $user->employee?->is($employee) === true;
    }

    public function checkOut(User $user, Attendance $attendance): bool
    {
        return $user->employee?->is($attendance->employee) === true;
    }

    public function correct(User $user, Attendance $attendance): bool
    {
        return $user->hasPermissionTo('manage-attendance');
    }
}
