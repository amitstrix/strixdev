<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Carbon;

/** @property Carbon $joining_date */
class Employee extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'user_id', 'department_id', 'designation_id', 'employee_code', 'full_name', 'email', 'phone',
        'address', 'profile_photo_path', 'joining_date', 'employment_status', 'emergency_contact_name',
        'emergency_contact_phone', 'bank_details',
    ];

    protected $hidden = ['bank_details'];

    protected function casts(): array
    {
        return ['joining_date' => 'date', 'bank_details' => 'encrypted:array'];
    }

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** @return BelongsTo<Department, $this> */
    public function department(): BelongsTo
    {
        return $this->belongsTo(Department::class);
    }

    /** @return BelongsTo<Designation, $this> */
    public function designation(): BelongsTo
    {
        return $this->belongsTo(Designation::class);
    }

    /** @return HasMany<EmployeeDocument, $this> */
    public function documents(): HasMany
    {
        return $this->hasMany(EmployeeDocument::class);
    }

    /** @return HasMany<Attendance, $this> */
    public function attendances(): HasMany
    {
        return $this->hasMany(Attendance::class);
    }

    /** @return HasMany<LeaveApplication, $this> */
    public function leaveApplications(): HasMany
    {
        return $this->hasMany(LeaveApplication::class);
    }

    /** @return HasMany<LeaveBalance, $this> */
    public function leaveBalances(): HasMany
    {
        return $this->hasMany(LeaveBalance::class);
    }

    /** @return HasMany<SalaryStructure, $this> */
    public function salaryStructures(): HasMany
    {
        return $this->hasMany(SalaryStructure::class);
    }

    /** @return HasOne<SalaryStructure, $this> */
    public function currentSalaryStructure(): HasOne
    {
        return $this->hasOne(SalaryStructure::class)->ofMany('effective_from', 'max');
    }
}
