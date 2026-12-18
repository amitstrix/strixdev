<?php

namespace App\Models;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property CarbonImmutable $period_start
 * @property-read float|string|null $items_sum_final_payable
 */
class Payroll extends Model
{
    protected $fillable = ['period_start', 'period_end', 'status', 'policy_id', 'generated_by', 'approved_by', 'approved_at'];

    protected function casts(): array
    {
        return ['period_start' => 'date', 'period_end' => 'date', 'approved_at' => 'datetime'];
    }

    /** @return BelongsTo<PayrollPolicy, $this> */
    public function policy(): BelongsTo
    {
        return $this->belongsTo(PayrollPolicy::class, 'policy_id');
    }

    /** @return BelongsTo<User, $this> */
    public function generator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'generated_by');
    }

    /** @return BelongsTo<User, $this> */
    public function approver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by');
    }

    /** @return HasMany<PayrollItem, $this> */
    public function items(): HasMany
    {
        return $this->hasMany(PayrollItem::class);
    }
}
