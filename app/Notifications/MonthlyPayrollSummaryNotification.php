<?php

namespace App\Notifications;

use App\Models\PayrollItem;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class MonthlyPayrollSummaryNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(public PayrollItem $item)
    {
        $this->item->loadMissing(['employee', 'payroll']);
    }

    /** @return list<string> */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $period = $this->item->payroll->period_start->format('F Y');
        $money = fn (float|string $amount): string => $this->item->currency.' '.number_format((float) $amount, 2);

        return (new MailMessage)
            ->subject('Monthly attendance and salary summary · '.$period)
            ->greeting('Dear '.$this->item->employee->full_name.',')
            ->line('Here is your attendance and salary summary for '.$period.'.')
            ->line('Total working days: '.$this->item->working_days)
            ->line('Present days: '.$this->item->present_days)
            ->line('Absent days: '.$this->item->absent_days)
            ->line('Paid leave: '.$this->item->paid_leave_days)
            ->line('Unpaid leave: '.$this->item->unpaid_leave_days)
            ->line('Basic salary: '.$money($this->item->basic_amount))
            ->line('Total deductions: '.$money((float) $this->item->deductions + (float) $this->item->advance_deduction))
            ->line('Final payable salary: '.$money($this->item->final_payable))
            ->action('Sign in to view your payslip', url('/dashboard'))
            ->salutation('Regards, HR Department · Strix Dev Private Limited');
    }
}
