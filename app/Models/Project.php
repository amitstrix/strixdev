<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Project extends Model
{
    protected $fillable = [
        'name', 'slug', 'summary', 'body', 'client_name', 'cover_image_path', 'gallery', 'technologies',
        'project_url', 'is_featured', 'is_published', 'sort_order', 'seo',
    ];

    protected function casts(): array
    {
        return [
            'gallery' => 'array', 'technologies' => 'array', 'seo' => 'array',
            'is_featured' => 'boolean', 'is_published' => 'boolean',
        ];
    }
}
