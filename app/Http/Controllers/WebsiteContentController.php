<?php

namespace App\Http\Controllers;

use App\Models\CompanySetting;
use App\Models\Employee;
use App\Models\Project;
use App\Models\Service;
use App\Models\TeamMember;
use App\Models\Testimonial;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class WebsiteContentController extends Controller
{
    public function index(Request $request): Response
    {
        $this->authorizeEditor($request);

        return Inertia::render('admin/website-content/index', [
            'services' => Service::query()->orderBy('sort_order')->orderBy('name')->get(),
            'projects' => Project::query()->orderBy('sort_order')->orderBy('name')->get(),
            'teamMembers' => TeamMember::query()->with('employee:id,full_name')->orderBy('sort_order')->orderBy('name')->get(),
            'testimonials' => Testimonial::query()->orderBy('sort_order')->orderBy('author_name')->get(),
            'employees' => Employee::query()->where('employment_status', 'active')->orderBy('full_name')->get(['id', 'full_name', 'employee_code']),
            'settings' => CompanySetting::query()->where('group', 'website')->get()->mapWithKeys(fn (CompanySetting $setting): array => [$setting->key => $setting->value]),
        ]);
    }

    public function updateSettings(Request $request): RedirectResponse
    {
        $this->authorizeEditor($request);
        $data = $request->validate([
            'home.headline' => ['required', 'string', 'max:180'],
            'home.subheadline' => ['required', 'string', 'max:800'],
            'home.intro' => ['required', 'string', 'max:1200'],
            'about.mission' => ['required', 'string', 'max:1200'],
            'about.vision' => ['required', 'string', 'max:1200'],
            'contact.email' => ['nullable', 'email', 'max:255'],
            'contact.phone' => ['nullable', 'string', 'max:32'],
            'contact.address' => ['nullable', 'string', 'max:500'],
            'contact.map_embed_url' => ['nullable', 'url', 'starts_with:https://www.google.com/maps/embed'],
            'seo.home_title' => ['nullable', 'string', 'max:70'],
            'seo.home_description' => ['nullable', 'string', 'max:180'],
            'seo.about_title' => ['nullable', 'string', 'max:70'],
            'seo.about_description' => ['nullable', 'string', 'max:180'],
            'seo.services_title' => ['nullable', 'string', 'max:70'],
            'seo.services_description' => ['nullable', 'string', 'max:180'],
            'seo.team_title' => ['nullable', 'string', 'max:70'],
            'seo.team_description' => ['nullable', 'string', 'max:180'],
            'seo.contact_title' => ['nullable', 'string', 'max:70'],
            'seo.contact_description' => ['nullable', 'string', 'max:180'],
        ]);
        foreach (['home', 'about', 'contact', 'seo'] as $group) {
            CompanySetting::updateOrCreate(['key' => $group.'_content'], ['value' => $data[$group] ?? [], 'group' => 'website']);
        }

        return back()->with('success', 'Public website content and SEO settings saved.');
    }

    public function storeService(Request $request): RedirectResponse
    {
        $this->authorizeEditor($request);
        $data = $this->serviceData($request);
        Service::create($data);

        return back()->with('success', 'Service added to website content.');
    }

    public function updateService(Request $request, Service $service): RedirectResponse
    {
        $this->authorizeEditor($request);
        $service->update($this->serviceData($request, $service));

        return back()->with('success', 'Service updated.');
    }

    public function destroyService(Request $request, Service $service): RedirectResponse
    {
        $this->authorizeEditor($request);
        abort_if($service->enquiries()->exists(), 409, 'This service is linked to enquiries. Unpublish it to preserve enquiry history.');
        $this->deletePublicFile($service->image_path);
        $service->delete();

        return back()->with('success', 'Service deleted.');
    }

    public function storeProject(Request $request): RedirectResponse
    {
        $this->authorizeEditor($request);
        Project::create($this->projectData($request));

        return back()->with('success', 'Project added to the portfolio.');
    }

    public function updateProject(Request $request, Project $project): RedirectResponse
    {
        $this->authorizeEditor($request);
        $project->update($this->projectData($request, $project));

        return back()->with('success', 'Portfolio project updated.');
    }

    public function destroyProject(Request $request, Project $project): RedirectResponse
    {
        $this->authorizeEditor($request);
        $this->deletePublicFile($project->cover_image_path);
        $project->delete();

        return back()->with('success', 'Portfolio project deleted.');
    }

    public function storeTeamMember(Request $request): RedirectResponse
    {
        $this->authorizeEditor($request);
        TeamMember::create($this->teamData($request));

        return back()->with('success', 'Team member added.');
    }

    public function updateTeamMember(Request $request, TeamMember $teamMember): RedirectResponse
    {
        $this->authorizeEditor($request);
        $teamMember->update($this->teamData($request, $teamMember));

        return back()->with('success', 'Team profile updated.');
    }

    public function destroyTeamMember(Request $request, TeamMember $teamMember): RedirectResponse
    {
        $this->authorizeEditor($request);
        $this->deletePublicFile($teamMember->photo_path);
        $teamMember->delete();

        return back()->with('success', 'Team profile deleted.');
    }

    public function storeTestimonial(Request $request): RedirectResponse
    {
        $this->authorizeEditor($request);
        Testimonial::create($this->testimonialData($request));

        return back()->with('success', 'Testimonial added.');
    }

    public function updateTestimonial(Request $request, Testimonial $testimonial): RedirectResponse
    {
        $this->authorizeEditor($request);
        $testimonial->update($this->testimonialData($request, $testimonial));

        return back()->with('success', 'Testimonial updated.');
    }

    public function destroyTestimonial(Request $request, Testimonial $testimonial): RedirectResponse
    {
        $this->authorizeEditor($request);
        $this->deletePublicFile($testimonial->photo_path);
        $testimonial->delete();

        return back()->with('success', 'Testimonial deleted.');
    }

    /** @return array<string, mixed> */
    private function serviceData(Request $request, ?Service $service = null): array
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'summary' => ['required', 'string', 'max:500'],
            'body' => ['nullable', 'string', 'max:10000'],
            'icon' => ['nullable', 'string', 'max:64'],
            'sort_order' => ['required', 'integer', 'min:0', 'max:10000'],
            'is_published' => ['required', 'boolean'],
            'seo_title' => ['nullable', 'string', 'max:70'],
            'seo_description' => ['nullable', 'string', 'max:180'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ]);
        $slug = Str::slug($data['name']);
        validator(['slug' => $slug], ['slug' => ['required', Rule::unique('services', 'slug')->ignore($service?->id)]])->validate();
        $path = $service?->image_path;
        if ($request->hasFile('image')) {
            $this->deletePublicFile($path);
            $path = $request->file('image')->storePublicly('website/services', 'public');
        }

        return [
            'name' => $data['name'], 'slug' => $slug, 'summary' => $data['summary'], 'body' => $data['body'] ?? null,
            'icon' => $data['icon'] ?? null, 'sort_order' => $data['sort_order'], 'is_published' => $data['is_published'],
            'image_path' => $path, 'seo' => ['title' => $data['seo_title'] ?? null, 'description' => $data['seo_description'] ?? null],
        ];
    }

    /** @return array<string, mixed> */
    private function projectData(Request $request, ?Project $project = null): array
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:160'], 'summary' => ['required', 'string', 'max:500'],
            'body' => ['nullable', 'string', 'max:10000'], 'client_name' => ['nullable', 'string', 'max:160'],
            'project_url' => ['nullable', 'url', 'max:2048'], 'technologies' => ['nullable', 'array', 'max:20'],
            'technologies.*' => ['string', 'max:60'], 'is_featured' => ['required', 'boolean'],
            'is_published' => ['required', 'boolean'], 'sort_order' => ['required', 'integer', 'min:0', 'max:10000'],
            'cover_image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'seo_title' => ['nullable', 'string', 'max:70'], 'seo_description' => ['nullable', 'string', 'max:180'],
        ]);
        $slug = Str::slug($data['name']);
        validator(['slug' => $slug], ['slug' => ['required', Rule::unique('projects', 'slug')->ignore($project?->id)]])->validate();
        $path = $project?->cover_image_path;
        if ($request->hasFile('cover_image')) {
            $this->deletePublicFile($path);
            $path = $request->file('cover_image')->storePublicly('website/projects', 'public');
        }

        return [
            'name' => $data['name'], 'slug' => $slug, 'summary' => $data['summary'], 'body' => $data['body'] ?? null,
            'client_name' => $data['client_name'] ?? null, 'project_url' => $data['project_url'] ?? null,
            'technologies' => array_values(array_unique($data['technologies'] ?? [])), 'cover_image_path' => $path,
            'is_featured' => $data['is_featured'], 'is_published' => $data['is_published'], 'sort_order' => $data['sort_order'],
            'seo' => ['title' => $data['seo_title'] ?? null, 'description' => $data['seo_description'] ?? null],
        ];
    }

    /** @return array<string, mixed> */
    private function teamData(Request $request, ?TeamMember $member = null): array
    {
        $data = $request->validate([
            'employee_id' => ['nullable', 'integer', 'exists:employees,id'], 'name' => ['required', 'string', 'max:160'],
            'designation' => ['required', 'string', 'max:160'], 'bio' => ['nullable', 'string', 'max:2000'],
            'skills' => ['nullable', 'array', 'max:20'], 'skills.*' => ['string', 'max:60'],
            'linkedin_url' => ['nullable', 'url', 'max:2048'], 'github_url' => ['nullable', 'url', 'max:2048'],
            'photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'is_published' => ['required', 'boolean'], 'sort_order' => ['required', 'integer', 'min:0', 'max:10000'],
        ]);
        $path = $member?->photo_path;
        if ($request->hasFile('photo')) {
            $this->deletePublicFile($path);
            $path = $request->file('photo')->storePublicly('website/team', 'public');
        }

        return [
            'employee_id' => $data['employee_id'] ?? null, 'name' => $data['name'], 'designation' => $data['designation'],
            'bio' => $data['bio'] ?? null, 'skills' => array_values(array_unique($data['skills'] ?? [])),
            'social_links' => array_filter(['linkedin' => $data['linkedin_url'] ?? null, 'github' => $data['github_url'] ?? null]),
            'photo_path' => $path, 'is_published' => $data['is_published'], 'sort_order' => $data['sort_order'],
        ];
    }

    /** @return array<string, mixed> */
    private function testimonialData(Request $request, ?Testimonial $testimonial = null): array
    {
        $data = $request->validate([
            'author_name' => ['required', 'string', 'max:160'], 'author_title' => ['nullable', 'string', 'max:160'],
            'company_name' => ['nullable', 'string', 'max:160'], 'quote' => ['required', 'string', 'max:2000'],
            'rating' => ['nullable', 'integer', 'between:1,5'], 'sort_order' => ['required', 'integer', 'min:0', 'max:10000'],
            'is_published' => ['required', 'boolean'], 'photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ]);
        $path = $testimonial?->photo_path;
        if ($request->hasFile('photo')) {
            $this->deletePublicFile($path);
            $path = $request->file('photo')->storePublicly('website/testimonials', 'public');
        }

        return [...$data, 'photo_path' => $path];
    }

    private function deletePublicFile(?string $path): void
    {
        if ($path) {
            Storage::disk('public')->delete($path);
        }
    }

    private function authorizeEditor(Request $request): void
    {
        abort_unless($request->user() instanceof User && $request->user()->hasPermissionTo('manage-website-content'), 403);
    }
}
