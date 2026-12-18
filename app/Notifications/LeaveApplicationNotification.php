<?php

namespace App\Notifications;

use App\Models\LeaveApplication;
use Carbon\CarbonImmutable;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class LeaveApplicationNotification extends Notification
{
    use Queueable;

    public function __construct(public LeaveApplication $application, public string $event)
    {
        $this->application->loadMissing(['employee', 'leaveType']);
    }

    /** @return list<string> */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $employee = $this->application->employee;
        $message = (new MailMessage)
            ->subject(match ($this->event) {
                'submitted' => 'Leave request received · Strix Dev',
                'approved' => 'Leave request approved · Strix Dev',
                'rejected' => 'Leave request update · Strix Dev',
                default => 'Leave request update · Strix Dev',
            })
            ->greeting('Hello '.($notifiable->name ?? $employee->full_name).',')
            ->line($this->event === 'submitted'
                ? $employee->full_name.' submitted a '.$this->application->leaveType->name.' request.'
                : 'Your '.$this->application->leaveType->name.' request was '.$this->event.'.')
            ->line('Dates: '.CarbonImmutable::parse($this->application->starts_on)->toFormattedDateString().' – '.CarbonImmutable::parse($this->application->ends_on)->toFormattedDateString())
            ->line('Requested working days: '.number_format((float) $this->application->requested_days, 2));

        if ($this->application->review_note) {
            $message->line('HR note: '.$this->application->review_note);
        }

        return $message->action('Open employee portal', url('/dashboard'))->salutation('Regards, HR Department · Strix Dev Private Limited');
    }
}
