<?php

namespace App\Policies;

use App\Models\User;
use App\Models\WebsiteEnquiry;

class WebsiteEnquiryPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo('manage-enquiries');
    }

    public function view(User $user, WebsiteEnquiry $enquiry): bool
    {
        return $user->hasPermissionTo('manage-enquiries');
    }

    public function update(User $user, WebsiteEnquiry $enquiry): bool
    {
        return $user->hasPermissionTo('manage-enquiries');
    }

    public function delete(User $user, WebsiteEnquiry $enquiry): bool
    {
        return $user->hasPermissionTo('manage-enquiries');
    }
}
