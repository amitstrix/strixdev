<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class EnquiryNote extends Model
{
    protected $fillable = ['website_enquiry_id', 'author_id', 'body'];

    /** @return BelongsTo<WebsiteEnquiry, $this> */
    public function enquiry(): BelongsTo
    {
        return $this->belongsTo(WebsiteEnquiry::class, 'website_enquiry_id');
    }

    /** @return BelongsTo<User, $this> */
    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'author_id');
    }
}
