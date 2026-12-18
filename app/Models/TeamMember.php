<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TeamMember extends Model
{
    protected $fillable = ['employee_id', 'name', 'designation', 'bio', 'photo_path', 'skills', 'social_links', 'is_published', 'sort_order'];

    protected function casts(): array
    {
        return ['skills' => 'array', 'social_links' => 'array', 'is_published' => 'boolean'];
    }

    /** @return BelongsTo<Employee, $this> */
    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }
}
