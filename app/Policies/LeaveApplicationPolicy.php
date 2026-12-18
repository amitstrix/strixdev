<?php

namespace App\Policies;

use App\Models\Employee;
use App\Models\LeaveApplication;
use App\Models\User;

class LeaveApplicationPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo('manage-leaves');
    }

    public function view(User $user, LeaveApplication $application): bool
    {
        return $user->hasPermissionTo('manage-leaves') || $user->employee?->is($application->employee) === true;
    }

    public function create(User $user, Employee $employee): bool
    {
        return $user->employee?->is($employee) === true;
    }

    public function review(User $user, LeaveApplication $application): bool
    {
        return $user->hasPermissionTo('manage-leaves') && $application->status === 'pending';
    }
}
