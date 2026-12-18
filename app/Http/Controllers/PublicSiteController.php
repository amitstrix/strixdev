<?php

namespace App\Http\Controllers;

use App\Models\CompanySetting;
use App\Models\Project;
use App\Models\Service;
use App\Models\TeamMember;
use App\Models\Testimonial;
use Inertia\Inertia;
use Inertia\Response;

class PublicSiteController extends Controller
{
    public function home(): Response
    {
        $home = CompanySetting::query()->where('key', 'home_content')->first()->value ?? [];

        return Inertia::render('public/home', [
            'content' => $home,
            'seo' => $this->seo('home'),
            'services' => Service::query()->where('is_published', true)->orderBy('sort_order')->get(),
            'projects' => Project::query()->where('is_published', true)->where('is_featured', true)->orderBy('sort_order')->get(),
            'teamMembers' => TeamMember::query()->where('is_published', true)->orderBy('sort_order')->limit(6)->get(),
            'testimonials' => Testimonial::query()->where('is_published', true)->orderBy('sort_order')->limit(3)->get(),
        ]);
    }

    public function about(): Response
    {
        return Inertia::render('public/about', [
            'content' => CompanySetting::query()->where('key', 'about_content')->first()->value ?? [],
            'seo' => $this->seo('about'),
        ]);
    }

    public function services(): Response
    {
        return Inertia::render('public/services', [
            'services' => Service::query()->where('is_published', true)->orderBy('sort_order')->get(),
            'seo' => $this->seo('services'),
        ]);
    }

    public function team(): Response
    {
        return Inertia::render('public/team', [
            'teamMembers' => TeamMember::query()->where('is_published', true)->orderBy('sort_order')->get(),
            'seo' => $this->seo('team'),
        ]);
    }

    public function contact(): Response
    {
        $contact = CompanySetting::query()->where('key', 'contact_content')->first()->value ?? [];

        return Inertia::render('public/contact', [
            'services' => Service::query()->where('is_published', true)->orderBy('sort_order')->get(['id', 'name']),
            'mapEmbedUrl' => $contact['map_embed_url'] ?? null,
            'contactDetails' => $contact,
            'seo' => $this->seo('contact'),
        ]);
    }

    /** @return array<string, string|null> */
    private function seo(string $page): array
    {
        $seo = CompanySetting::query()->where('key', 'seo_content')->first()->value ?? [];

        return [
            'title' => $seo[$page.'_title'] ?? null,
            'description' => $seo[$page.'_description'] ?? null,
        ];
    }
}
