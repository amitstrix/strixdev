<?php

namespace App\Notifications;

use App\Models\WebsiteEnquiry;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class NewWebsiteEnquiryNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(public WebsiteEnquiry $enquiry)
    {
        $this->enquiry->loadMissing('service:id,name');
    }

    /** @return list<string> */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('New website enquiry · Strix Dev')
            ->greeting('A new project enquiry has arrived.')
            ->line('From: '.$this->enquiry->name.' · '.$this->enquiry->email)
            ->line('Company: '.($this->enquiry->company_name ?: 'Not provided'))
            ->line('Service: '.$this->enquiry->service_requested)
            ->line('Budget: '.($this->enquiry->project_budget ?: 'Not provided'))
            ->line('Message: '.$this->enquiry->message)
            ->action('Review enquiry', url('/admin/enquiries'));
    }
}
