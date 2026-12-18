<?php

namespace Tests\Feature;

use App\Models\EmailLog;
use App\Models\Permission;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Notifications\Events\NotificationFailed;
use Illuminate\Notifications\Events\NotificationSending;
use Illuminate\Notifications\Events\NotificationSent;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Support\Facades\Event;
use Tests\TestCase;

class EmailNotificationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
    }

    public function test_notification_events_create_and_update_sent_and_failed_email_logs(): void
    {
        $user = User::factory()->create();
        $sent = new class extends Notification
        {
            public function toMail(object $notifiable): MailMessage
            {
                return (new MailMessage)->subject('Delivery test');
            }
        };
        $sent->id = 'a4c08842-3383-4c55-a728-76b6f1e14ff9';
        Event::dispatch(new NotificationSending($user, $sent, 'mail'));
        $this->assertDatabaseHas('email_logs', ['notification_id' => $sent->id, 'recipient' => $user->email, 'status' => 'sending']);
        Event::dispatch(new NotificationSent($user, $sent, 'mail'));
        $this->assertDatabaseHas('email_logs', ['notification_id' => $sent->id, 'recipient' => $user->email, 'status' => 'sent']);
        $this->assertNotNull(EmailLog::query()->where('notification_id', $sent->id)->firstOrFail()->sent_at);

        $failed = clone $sent;
        $failed->id = '2ec0402f-8bdd-43b1-a970-23bdd88ad7a0';
        Event::dispatch(new NotificationSending($user, $failed, 'mail'));
        Event::dispatch(new NotificationFailed($user, $failed, 'mail', ['exception' => new \RuntimeException('SMTP connection timed out')]));
        $this->assertDatabaseHas('email_logs', [
            'notification_id' => $failed->id,
            'recipient' => $user->email,
            'status' => 'failed',
            'error_message' => 'SMTP connection timed out',
        ]);
    }

    public function test_email_log_page_requires_reporting_access(): void
    {
        $this->actingAs(User::factory()->create())->get(route('admin.email-logs.index'))->assertForbidden();
        $user = User::factory()->create();
        $permission = Permission::create(['slug' => 'view-reports', 'name' => 'View reports']);
        $role = Role::create(['slug' => 'hr-manager', 'name' => 'HR Manager']);
        $role->permissions()->attach($permission);
        $user->roles()->attach($role);
        EmailLog::create(['recipient' => 'person@example.com', 'subject' => 'Leave request update', 'notification_type' => 'LeaveApplicationNotification', 'status' => 'sent', 'sent_at' => now()]);

        $this->actingAs($user)->get(route('admin.email-logs.index'))->assertOk()->assertSee('person@example.com');
    }
}
