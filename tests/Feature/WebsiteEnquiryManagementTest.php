<?php

namespace Tests\Feature;

use App\Models\Employee;
use App\Models\EnquiryNote;
use App\Models\Permission;
use App\Models\Role;
use App\Models\User;
use App\Models\WebsiteEnquiry;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class WebsiteEnquiryManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
    }

    private function manager(): User
    {
        $user = User::factory()->create();
        $permission = Permission::create(['slug' => 'manage-enquiries', 'name' => 'Manage enquiries']);
        $role = Role::create(['slug' => 'admin', 'name' => 'Admin']);
        $role->permissions()->attach($permission);
        $user->roles()->attach($role);

        return $user;
    }

    private function enquiry(): WebsiteEnquiry
    {
        return WebsiteEnquiry::create([
            'name' => 'Jane Smith', 'email' => 'jane@example.com', 'phone' => '+91 98765 43210',
            'company_name' => 'Example Co', 'service_requested' => 'API Development',
            'project_budget' => '₹50,000–₹1,00,000', 'message' => 'We need a customer API integration.',
            'status' => 'new', 'source' => 'website',
        ]);
    }

    public function test_manager_can_filter_assign_update_and_add_internal_notes(): void
    {
        $manager = $this->manager();
        $enquiry = $this->enquiry();
        $employee = Employee::create([
            'employee_code' => 'STRX-2026-000001', 'full_name' => 'Asha Shah', 'email' => 'asha@example.com',
            'joining_date' => '2026-01-01', 'employment_status' => 'active',
        ]);

        $this->actingAs($manager)->get(route('admin.enquiries.index', ['search' => 'Jane', 'status' => 'new']))->assertOk()->assertSee('Jane Smith');
        $this->actingAs($manager)->put(route('admin.enquiries.update', $enquiry), ['status' => 'in_progress', 'assigned_to' => $employee->id])->assertRedirect();
        $this->actingAs($manager)->post(route('admin.enquiries.notes.store', $enquiry), ['body' => 'Called the prospect and scheduled a discovery meeting.'])->assertRedirect();

        $this->assertDatabaseHas('website_enquiries', ['id' => $enquiry->id, 'status' => 'in_progress', 'assigned_to' => $employee->id]);
        $this->assertDatabaseHas('enquiry_notes', ['website_enquiry_id' => $enquiry->id, 'author_id' => $manager->id]);
        $this->actingAs($manager)->get(route('admin.enquiries.show', $enquiry))->assertOk()
            ->assertInertia(fn (Assert $page) => $page->where('enquiry.notes.0.body', 'Called the prospect and scheduled a discovery meeting.'));
    }

    public function test_manager_can_archive_or_delete_an_enquiry_and_deletion_cascades_notes(): void
    {
        $manager = $this->manager();
        $enquiry = $this->enquiry();
        $note = EnquiryNote::create(['website_enquiry_id' => $enquiry->id, 'author_id' => $manager->id, 'body' => 'Private note.']);

        $this->actingAs($manager)->put(route('admin.enquiries.update', $enquiry), ['status' => 'archived', 'assigned_to' => null])->assertRedirect();
        $this->assertDatabaseHas('website_enquiries', ['id' => $enquiry->id, 'status' => 'archived']);
        $this->actingAs($manager)->delete(route('admin.enquiries.destroy', $enquiry))->assertRedirect(route('admin.enquiries.index'));
        $this->assertDatabaseMissing('website_enquiries', ['id' => $enquiry->id]);
        $this->assertDatabaseMissing('enquiry_notes', ['id' => $note->id]);
    }

    public function test_employee_role_cannot_access_client_enquiries(): void
    {
        $this->actingAs(User::factory()->create())->get(route('admin.enquiries.index'))->assertForbidden();
    }
}
