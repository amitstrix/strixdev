<?php

namespace App\Policies;

use App\Models\Employee;
use App\Models\Payroll;
use App\Models\PayrollItem;
use App\Models\User;

class PayrollPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo('view-payroll') || $user->hasPermissionTo('manage-payroll');
    }

    public function viewPayroll(User $user, Payroll $payroll): bool
    {
        return $user->hasPermissionTo('view-payroll') || $user->hasPermissionTo('manage-payroll');
    }

    public function view(User $user, PayrollItem $item): bool
    {
        return $user->hasPermissionTo('view-payroll') || $user->hasPermissionTo('manage-payroll') || ($user->employee?->id === $item->employee_id && $item->payroll?->status === 'approved');
    }

    public function viewEmployee(User $user, Employee $employee): bool
    {
        return $user->hasPermissionTo('view-payroll') || $user->hasPermissionTo('manage-payroll') || $user->employee?->is($employee) === true;
    }

    public function create(User $user): bool
    {
        return $user->hasPermissionTo('manage-payroll');
    }

    public function approve(User $user, Payroll $payroll): bool
    {
        return $user->hasPermissionTo('manage-payroll') && $payroll->status === 'draft';
    }
}
