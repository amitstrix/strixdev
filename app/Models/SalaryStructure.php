<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property string $monthly_basic
 * @property string $currency
 * @property Carbon $effective_from
 * @property Carbon|null $effective_to
 * @property array<array{label?: string, amount?: int|float|string}>|null $recurring_allowances
 * @property array<array{label?: string, amount?: int|float|string}>|null $recurring_deductions
 */
class SalaryStructure extends Model
{
    protected $fillable = ['employee_id', 'monthly_basic', 'currency', 'effective_from', 'effective_to', 'recurring_allowances', 'recurring_deductions'];

    protected function casts(): array
    {
        return [
            'monthly_basic' => 'decimal:2', 'effective_from' => 'date', 'effective_to' => 'date',
            'recurring_allowances' => 'array', 'recurring_deductions' => 'array',
        ];
    }

    /** @return BelongsTo<Employee, $this> */
    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }
}
