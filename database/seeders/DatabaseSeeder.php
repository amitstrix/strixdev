<?php

namespace Database\Seeders;

use App\Models\LeaveType;
use App\Models\Permission;
use App\Models\Role;
use App\Models\Service;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $permissions = [
            'manage-users', 'manage-roles', 'manage-company-settings', 'manage-employees',
            'manage-attendance', 'manage-leaves', 'manage-payroll', 'view-payroll', 'view-bank-details',
            'manage-enquiries', 'manage-website-content', 'view-reports',
        ];

        foreach ($permissions as $slug) {
            Permission::firstOrCreate(['slug' => $slug], [
                'name' => str($slug)->replace('-', ' ')->title(),
            ]);
        }

        $rolePermissions = [
            'super-admin' => $permissions,
            'admin' => ['manage-users', 'manage-employees', 'manage-enquiries', 'manage-website-content', 'manage-payroll', 'view-payroll', 'view-reports'],
            'hr-manager' => ['manage-employees', 'manage-attendance', 'manage-leaves', 'view-reports'],
            'accountant' => ['manage-payroll', 'view-payroll', 'view-bank-details', 'view-reports'],
            'employee' => [],
        ];

        $roleNames = [
            'super-admin' => 'Super Admin',
            'admin' => 'Admin',
            'hr-manager' => 'HR Manager',
            'accountant' => 'Accountant',
            'employee' => 'Employee',
        ];

        foreach ($rolePermissions as $slug => $permissionSlugs) {
            $role = Role::firstOrCreate(['slug' => $slug], ['name' => $roleNames[$slug]]);
            $role->permissions()->sync(Permission::query()->whereIn('slug', $permissionSlugs)->pluck('id'));
        }

        $services = [
            ['name' => 'WordPress Development', 'slug' => 'wordpress-development', 'summary' => 'Flexible WordPress sites and custom themes built around your content and growth plans.'],
            ['name' => 'Webflow Development', 'slug' => 'webflow-development', 'summary' => 'Responsive Webflow experiences with polished interactions and editor-friendly content workflows.'],
            ['name' => 'Node.js Development', 'slug' => 'nodejs-development', 'summary' => 'Fast, dependable Node.js services, integrations, and real-time applications.'],
            ['name' => 'Laravel Development', 'slug' => 'laravel-development', 'summary' => 'Secure Laravel platforms, internal tools, and APIs built for long-term maintainability.'],
            ['name' => 'AngularJS Development', 'slug' => 'angularjs-development', 'summary' => 'Modernization, maintenance, and feature development for AngularJS products.'],
            ['name' => 'Custom Web Applications', 'slug' => 'custom-web-applications', 'summary' => 'Purpose-built web applications that make complex workflows easier to run.'],
            ['name' => 'API Development', 'slug' => 'api-development', 'summary' => 'Clear, secure APIs that connect products, teams, and business systems.'],
            ['name' => 'Website Maintenance', 'slug' => 'website-maintenance', 'summary' => 'Ongoing updates, monitoring, and improvements that keep your website healthy.'],
        ];

        foreach ($services as $index => $service) {
            Service::firstOrCreate(['slug' => $service['slug']], [
                ...$service,
                'is_published' => true,
                'sort_order' => $index,
            ]);
        }

        foreach ([
            ['name' => 'Casual Leave', 'slug' => 'casual-leave'],
            ['name' => 'Sick Leave', 'slug' => 'sick-leave'],
            ['name' => 'Paid Leave', 'slug' => 'paid-leave'],
            ['name' => 'Unpaid Leave', 'slug' => 'unpaid-leave'],
            ['name' => 'Emergency Leave', 'slug' => 'emergency-leave'],
        ] as $leaveType) {
            LeaveType::firstOrCreate(['slug' => $leaveType['slug']], [
                'name' => $leaveType['name'],
                'is_paid' => $leaveType['slug'] === 'paid-leave',
            ]);
        }
    }
}
