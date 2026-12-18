<?php

namespace App\Providers;

use App\Models\Attendance;
use App\Models\EmailLog;
use App\Models\Employee;
use App\Models\EmployeeDocument;
use App\Models\LeaveApplication;
use App\Models\Payroll;
use App\Models\PayrollItem;
use App\Models\WebsiteEnquiry;
use App\Policies\AttendancePolicy;
use App\Policies\EmployeePolicy;
use App\Policies\LeaveApplicationPolicy;
use App\Policies\PayrollPolicy;
use App\Policies\WebsiteEnquiryPolicy;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Notifications\AnonymousNotifiable;
use Illuminate\Notifications\Events\NotificationFailed;
use Illuminate\Notifications\Events\NotificationSending;
use Illuminate\Notifications\Events\NotificationSent;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Gate::policy(Employee::class, EmployeePolicy::class);
        Gate::policy(EmployeeDocument::class, EmployeePolicy::class);
        Gate::policy(Attendance::class, AttendancePolicy::class);
        Gate::policy(LeaveApplication::class, LeaveApplicationPolicy::class);
        Gate::policy(Payroll::class, PayrollPolicy::class);
        Gate::policy(PayrollItem::class, PayrollPolicy::class);
        Gate::policy(WebsiteEnquiry::class, WebsiteEnquiryPolicy::class);
        $this->trackEmailNotifications();

        $this->configureDefaults();
    }

    private function trackEmailNotifications(): void
    {
        Event::listen(NotificationSending::class, function (NotificationSending $event): void {
            if ($event->channel !== 'mail') {
                return;
            }
            $recipient = $this->notificationRecipient($event->notifiable, $event->notification);
            if (! $recipient || ! method_exists($event->notification, 'toMail')) {
                return;
            }
            $message = $event->notification->toMail($event->notifiable);
            EmailLog::create([
                'notification_id' => $event->notification->id,
                'recipient' => $recipient,
                'subject' => $message instanceof MailMessage ? $message->subject : class_basename($event->notification),
                'notification_type' => class_basename($event->notification),
                'status' => 'sending',
            ]);
        });

        Event::listen(NotificationSent::class, function (NotificationSent $event): void {
            $this->finishEmailLog($event->notifiable, $event->notification, 'sent');
        });

        Event::listen(NotificationFailed::class, function (NotificationFailed $event): void {
            $exception = $event->data['exception'] ?? null;
            $this->finishEmailLog($event->notifiable, $event->notification, 'failed', $exception instanceof \Throwable ? $exception->getMessage() : 'Mail delivery failed.');
        });
    }

    private function finishEmailLog(mixed $notifiable, mixed $notification, string $status, ?string $error = null): void
    {
        if ($notifiable instanceof AnonymousNotifiable || $notifiable instanceof Model) {
            $recipient = $this->notificationRecipient($notifiable, $notification);
            $notificationId = $notification instanceof Notification ? $notification->id : null;
            if (! $recipient || ! $notificationId) {
                return;
            }
            $log = EmailLog::query()->where('notification_id', $notificationId)->where('recipient', $recipient)->latest('id')->first();
            $log?->update(['status' => $status, 'error_message' => $error, 'sent_at' => $status === 'sent' ? now() : null]);
        }
    }

    private function notificationRecipient(mixed $notifiable, mixed $notification): ?string
    {
        if (! is_object($notifiable) || ! method_exists($notifiable, 'routeNotificationFor') || ! $notification instanceof Notification) {
            return null;
        }
        $recipient = $notifiable->routeNotificationFor('mail', $notification);

        return is_string($recipient) ? $recipient : null;
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );
    }
}
