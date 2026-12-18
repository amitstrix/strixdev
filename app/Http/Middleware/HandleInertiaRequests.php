<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $request->user(),
                'canManageEmployees' => fn (): bool => $request->user()?->hasPermissionTo('manage-employees') ?? false,
                'canAccessAttendance' => fn (): bool => ($request->user()?->hasPermissionTo('manage-attendance') ?? false) || (bool) $request->user()?->employee()->exists(),
                'canAccessLeaves' => fn (): bool => ($request->user()?->hasPermissionTo('manage-leaves') ?? false) || (bool) $request->user()?->employee()->exists(),
                'canAccessPayroll' => fn (): bool => ($request->user()?->hasPermissionTo('view-payroll') ?? false) || ($request->user()?->hasPermissionTo('manage-payroll') ?? false),
                'canViewEmailLogs' => fn (): bool => ($request->user()?->hasPermissionTo('view-reports') ?? false) || ($request->user()?->hasPermissionTo('manage-company-settings') ?? false),
                'canManageEnquiries' => fn (): bool => $request->user()?->hasPermissionTo('manage-enquiries') ?? false,
                'canManageWebsiteContent' => fn (): bool => $request->user()?->hasPermissionTo('manage-website-content') ?? false,
                'canManageUsers' => fn (): bool => $request->user()?->hasPermissionTo('manage-users') ?? false,
            ],
            'flash' => [
                'success' => fn (): ?string => $request->session()->get('success'),
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }
}
