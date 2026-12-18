<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property Carbon $work_date
 * @property Carbon|null $check_in_at
 * @property Carbon|null $check_out_at
 */
class Attendance extends Model
{
    protected $fillable = [
        'employee_id', 'work_date', 'check_in_at', 'check_out_at', 'working_minutes', 'status',
        'is_late', 'is_early_departure', 'source', 'notes',
    ];

    protected function casts(): array
    {
        return [
            'work_date' => 'date', 'check_in_at' => 'datetime', 'check_out_at' => 'datetime',
            'is_late' => 'boolean', 'is_early_departure' => 'boolean',
        ];
    }

    /** @return BelongsTo<Employee, $this> */
    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }

    /** @return HasMany<AttendanceAudit, $this> */
    public function audits(): HasMany
    {
        return $this->hasMany(AttendanceAudit::class);
    }
}
