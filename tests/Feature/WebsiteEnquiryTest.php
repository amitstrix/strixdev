<?php

namespace Tests\Feature;

use App\Models\Service;
use App\Notifications\NewWebsiteEnquiryNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class WebsiteEnquiryTest extends TestCase
{
    use RefreshDatabase;

    public function test_contact_form_saves_a_valid_enquiry(): void
    {
        Notification::fake();
        config(['company.contact_email' => 'projects@strixdev.example']);
        $service = Service::create([
            'name' => 'Laravel Development',
            'slug' => 'laravel-development',
            'is_published' => true,
        ]);

        $this->post('/contact', [
            'name' => 'Jane Smith',
            'email' => 'jane@example.com',
            'phone' => '+91 98765 43210',
            'company_name' => 'Example Company',
            'service_id' => $service->id,
            'project_budget' => 'Not sure',
            'message' => 'We are looking for help building a new client portal.',
            'website' => '',
        ])->assertRedirect();

        $this->assertDatabaseHas('website_enquiries', [
            'email' => 'jane@example.com',
            'service_id' => $service->id,
            'service_requested' => 'Laravel Development',
            'status' => 'new',
            'source' => 'website',
        ]);
        Notification::assertSentOnDemand(NewWebsiteEnquiryNotification::class, fn ($notification, $channels, $notifiable) => $notifiable->routes['mail'] === 'projects@strixdev.example');
    }

    public function test_contact_form_rejects_invalid_or_honeypot_submissions(): void
    {
        $this->post('/contact', [
            'name' => 'Spammer',
            'email' => 'not-an-email',
            'message' => 'Short',
            'website' => 'https://spam.example',
        ])->assertSessionHasErrors(['email', 'message', 'website']);

        $this->assertDatabaseCount('website_enquiries', 0);
    }
}
