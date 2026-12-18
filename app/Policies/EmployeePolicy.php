<?php

namespace App\Policies;

use App\Models\Employee;
use App\Models\EmployeeDocument;
use App\Models\User;

class EmployeePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo('manage-employees');
    }

    public function view(User $user, Employee $employee): bool
    {
        return $user->hasPermissionTo('manage-employees') || $user->employee?->is($employee) === true;
    }

    public function create(User $user): bool
    {
        return $user->hasPermissionTo('manage-employees');
    }

    public function update(User $user, Employee $employee): bool
    {
        return $user->hasPermissionTo('manage-employees');
    }

    public function updateProfile(User $user, Employee $employee): bool
    {
        return $user->employee?->is($employee) === true;
    }

    public function delete(User $user, Employee $employee): bool
    {
        return $user->hasPermissionTo('manage-employees');
    }

    public function viewCompensation(User $user, Employee $employee): bool
    {
        return $user->hasPermissionTo('view-payroll') || $user->employee?->is($employee) === true;
    }

    public function viewBankDetails(User $user, Employee $employee): bool
    {
        return $user->hasPermissionTo('view-bank-details');
    }

    public function updateBankDetails(User $user, Employee $employee): bool
    {
        return $user->hasPermissionTo('view-bank-details');
    }

    public function viewDocument(User $user, EmployeeDocument $document): bool
    {
        return $user->hasPermissionTo('manage-employees') || $user->employee?->id === $document->employee_id;
    }
}
