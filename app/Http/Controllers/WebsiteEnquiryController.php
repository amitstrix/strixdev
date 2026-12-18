<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreWebsiteEnquiryRequest;
use App\Models\CompanySetting;
use App\Models\Service;
use App\Models\WebsiteEnquiry;
use App\Notifications\NewWebsiteEnquiryNotification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Notification;

class WebsiteEnquiryController extends Controller
{
    public function store(StoreWebsiteEnquiryRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $service = isset($validated['service_id'])
            ? Service::query()->whereKey((int) $validated['service_id'])->first()
            : null;

        $enquiry = WebsiteEnquiry::create([
            ...$validated,
            'service_requested' => $service?->name,
            'source' => 'website',
        ]);
        $contact = CompanySetting::query()->where('key', 'contact_content')->first()->value ?? [];
        $contactEmail = config('company.contact_email') ?: ($contact['email'] ?? null);
        if (is_string($contactEmail) && filter_var($contactEmail, FILTER_VALIDATE_EMAIL)) {
            Notification::route('mail', $contactEmail)->notify(new NewWebsiteEnquiryNotification($enquiry));
        }

        return back()->with('enquiry_submitted', true);
    }
}
