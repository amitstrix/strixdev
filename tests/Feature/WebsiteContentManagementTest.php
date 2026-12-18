<?php

namespace Tests\Feature;

use App\Models\Permission;
use App\Models\Role;
use App\Models\Service;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class WebsiteContentManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
    }

    private function editor(): User
    {
        $user = User::factory()->create();
        $permission = Permission::create(['slug' => 'manage-website-content', 'name' => 'Manage website content']);
        $role = Role::create(['slug' => 'content-editor', 'name' => 'Content editor']);
        $role->permissions()->attach($permission);
        $user->roles()->attach($role);

        return $user;
    }

    public function test_content_editor_can_edit_site_settings_and_public_services(): void
    {
        $editor = $this->editor();
        $this->actingAs($editor)->get(route('admin.website-content.index'))->assertOk();

        $this->actingAs($editor)->put(route('admin.website-content.settings'), [
            'home' => ['headline' => 'Ship better software', 'subheadline' => 'A sharper eyebrow', 'intro' => 'A custom introduction.'],
            'about' => ['mission' => 'Mission copy.', 'vision' => 'Vision copy.'],
            'contact' => ['email' => 'hello@example.com', 'phone' => '+91 1234567890', 'address' => 'Pune', 'map_embed_url' => ''],
            'seo' => ['home_title' => 'Custom home', 'home_description' => 'Custom search description.'],
        ])->assertRedirect();

        $this->actingAs($editor)->post(route('admin.website-content.services.store'), [
            'name' => 'Product Engineering', 'summary' => 'Build useful products.', 'body' => 'Detailed service description.',
            'icon' => 'Code2', 'sort_order' => 1, 'is_published' => true,
            'seo_title' => 'Product engineering', 'seo_description' => 'Product engineering services.',
        ])->assertRedirect();
        $service = Service::query()->where('slug', 'product-engineering')->firstOrFail();

        $this->actingAs($editor)->put(route('admin.website-content.services.update', $service), [
            'name' => 'Product Engineering', 'summary' => 'Updated service summary.', 'body' => 'Detailed service description.',
            'icon' => 'Code2', 'sort_order' => 1, 'is_published' => true,
            'seo_title' => 'Product engineering', 'seo_description' => 'Product engineering services.',
        ])->assertRedirect();

        $this->assertDatabaseHas('company_settings', ['key' => 'home_content']);
        $this->assertDatabaseHas('services', ['id' => $service->id, 'summary' => 'Updated service summary.']);
        $this->get('/')->assertOk();
    }

    public function test_users_without_content_permission_cannot_access_the_editor(): void
    {
        $this->actingAs(User::factory()->create())->get(route('admin.website-content.index'))->assertForbidden();
    }
}
