<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class LeaveType extends Model
{
    protected $fillable = ['name', 'slug', 'is_paid', 'requires_document', 'is_active'];

    protected function casts(): array
    {
        return ['is_paid' => 'boolean', 'requires_document' => 'boolean', 'is_active' => 'boolean'];
    }

    /** @return HasMany<LeaveApplication, $this> */
    public function applications(): HasMany
    {
        return $this->hasMany(LeaveApplication::class);
    }
}
