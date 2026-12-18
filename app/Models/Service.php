<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Service extends Model
{
    protected $fillable = ['name', 'slug', 'summary', 'body', 'icon', 'image_path', 'is_published', 'sort_order', 'seo'];

    protected function casts(): array
    {
        return ['is_published' => 'boolean', 'seo' => 'array'];
    }

    /** @return HasMany<WebsiteEnquiry, $this> */
    public function enquiries(): HasMany
    {
        return $this->hasMany(WebsiteEnquiry::class);
    }
}
