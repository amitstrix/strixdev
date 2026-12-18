<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

/**
 * @property float|string $basic_amount
 * @property float|string $allowances
 * @property float|string $overtime_amount
 * @property float|string $bonuses
 * @property float|string $deductions
 * @property float|string $advance_deduction
 * @property float|string $final_payable
 * @property array<string, mixed> $calculation_snapshot
 */
class PayrollItem extends Model
{
    protected $fillable = [
        'payroll_id', 'employee_id', 'working_days', 'present_days', 'absent_days', 'paid_leave_days',
        'unpaid_leave_days', 'half_days', 'basic_amount', 'allowances', 'overtime_amount', 'bonuses',
        'deductions', 'advance_deduction', 'final_payable', 'currency', 'calculation_snapshot',
    ];

    protected function casts(): array
    {
        return [
            'present_days' => 'decimal:2', 'absent_days' => 'decimal:2', 'paid_leave_days' => 'decimal:2',
            'unpaid_leave_days' => 'decimal:2', 'half_days' => 'decimal:2', 'basic_amount' => 'decimal:2',
            'allowances' => 'decimal:2', 'overtime_amount' => 'decimal:2', 'bonuses' => 'decimal:2',
            'deductions' => 'decimal:2', 'advance_deduction' => 'decimal:2', 'final_payable' => 'decimal:2',
            'calculation_snapshot' => 'array',
        ];
    }

    /** @return BelongsTo<Payroll, $this> */
    public function payroll(): BelongsTo
    {
        return $this->belongsTo(Payroll::class);
    }

    /** @return BelongsTo<Employee, $this> */
    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }

    /** @return HasOne<Payslip, $this> */
    public function payslip(): HasOne
    {
        return $this->hasOne(Payslip::class);
    }
}
