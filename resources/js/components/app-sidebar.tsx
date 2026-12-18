import { Link } from '@inertiajs/react';
import {
    Building2,
    CalendarCheck2,
    CalendarDays,
    Banknote,
    MailCheck,
    Inbox,
    Globe2,
    PanelsTopLeft,
    LayoutGrid,
    Users,
    UserRoundCog,
} from 'lucide-react';
import { usePage } from '@inertiajs/react';
import AppLogo from '@/components/app-logo';
import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import type { NavItem } from '@/types';

const mainNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: dashboard(),
        icon: LayoutGrid,
    },
];

const employeeNavItems: NavItem[] = [
    { title: 'Employees', href: '/admin/employees', icon: Users },
    { title: 'Departments', href: '/admin/departments', icon: Building2 },
];

const attendanceNavItem: NavItem = {
    title: 'Attendance',
    href: '/attendance',
    icon: CalendarCheck2,
};
const leaveNavItem: NavItem = {
    title: 'Leave',
    href: '/leave',
    icon: CalendarDays,
};
const payrollNavItem: NavItem = {
    title: 'Payroll',
    href: '/admin/payroll',
    icon: Banknote,
};
const emailLogsNavItem: NavItem = {
    title: 'Email logs',
    href: '/admin/email-logs',
    icon: MailCheck,
};
const enquiriesNavItem: NavItem = {
    title: 'Enquiries',
    href: '/admin/enquiries',
    icon: Inbox,
};
const websiteContentNavItem: NavItem = {
    title: 'Website content',
    href: '/admin/website-content',
    icon: PanelsTopLeft,
};
const manageUsersNavItem: NavItem = {
    title: 'User accounts',
    href: '/admin/users',
    icon: UserRoundCog,
};

const footerNavItems: NavItem[] = [
    {
        title: 'Public Website',
        href: '/',
        icon: Globe2,
    },
];

export function AppSidebar() {
    const { auth } = usePage().props;
    const navigation = [
        ...mainNavItems,
        ...(auth.canManageEmployees ? employeeNavItems : []),
        ...(auth.canAccessAttendance ? [attendanceNavItem] : []),
        ...(auth.canAccessLeaves ? [leaveNavItem] : []),
        ...(auth.canAccessPayroll ? [payrollNavItem] : []),
        ...(auth.canViewEmailLogs ? [emailLogsNavItem] : []),
        ...(auth.canManageEnquiries ? [enquiriesNavItem] : []),
        ...(auth.canManageWebsiteContent ? [websiteContentNavItem] : []),
        ...(auth.canManageUsers ? [manageUsersNavItem] : []),
    ];

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={navigation} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
