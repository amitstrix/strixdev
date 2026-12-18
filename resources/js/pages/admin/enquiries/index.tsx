import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowUpRight, Inbox, Search } from 'lucide-react';
import type { FormEvent } from 'react';

type Enquiry = {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    company_name: string | null;
    service_requested: string | null;
    project_budget: string | null;
    status: string;
    created_at: string;
    service: { id: number; name: string } | null;
    assignee: { id: number; full_name: string } | null;
};
type Props = {
    enquiries: {
        data: Enquiry[];
        links: { url: string | null; label: string; active: boolean }[];
    };
    services: { id: number; name: string }[];
    filters: {
        search: string;
        status?: string | null;
        service_id?: string | null;
    };
};
const statuses = [
    'new',
    'contacted',
    'in_progress',
    'converted',
    'rejected',
    'archived',
];

export default function EnquiriesIndex({
    enquiries,
    services,
    filters,
}: Props) {
    const { flash } = usePage().props;
    const form = useForm({
        search: filters.search,
        status: filters.status ?? '',
        service_id: filters.service_id ?? '',
    });
    function apply(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.get('/admin/enquiries', { preserveState: true, replace: true });
    }
    return (
        <>
            <Head title="Website enquiries" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-8">
                <header>
                    <p className="text-sm text-muted-foreground">
                        Client pipeline
                    </p>
                    <h1 className="mt-1 text-3xl font-semibold tracking-tight">
                        Website enquiries
                    </h1>
                    <p className="mt-2 text-sm text-muted-foreground">
                        Review project requests, assign follow-up, and keep
                        internal notes.
                    </p>
                </header>
                {flash.success && (
                    <div
                        role="status"
                        className="rounded-xl border border-emerald-300/30 bg-emerald-300/[0.08] px-4 py-3 text-sm"
                    >
                        {flash.success}
                    </div>
                )}
                <form
                    onSubmit={apply}
                    className="grid gap-3 rounded-2xl border border-sidebar-border bg-card p-4 sm:grid-cols-2 xl:grid-cols-[1fr_14rem_14rem_auto] xl:items-end"
                >
                    <label className="text-xs font-medium">
                        Search name, email, or company
                        <div className="relative mt-2">
                            <Search
                                size={15}
                                className="absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground"
                            />
                            <input
                                className="w-full rounded-xl border border-sidebar-border bg-background py-2.5 pr-3 pl-9 text-sm"
                                value={form.data.search}
                                onChange={(e) =>
                                    form.setData('search', e.target.value)
                                }
                            />
                        </div>
                    </label>
                    <label className="text-xs font-medium">
                        Status
                        <select
                            className="mt-2 w-full rounded-xl border border-sidebar-border bg-background px-3 py-2.5 text-sm"
                            value={form.data.status}
                            onChange={(e) =>
                                form.setData('status', e.target.value)
                            }
                        >
                            <option value="">All statuses</option>
                            {statuses.map((status) => (
                                <option key={status} value={status}>
                                    {status.replace('_', ' ')}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label className="text-xs font-medium">
                        Service
                        <select
                            className="mt-2 w-full rounded-xl border border-sidebar-border bg-background px-3 py-2.5 text-sm"
                            value={form.data.service_id}
                            onChange={(e) =>
                                form.setData('service_id', e.target.value)
                            }
                        >
                            <option value="">All services</option>
                            {services.map((service) => (
                                <option key={service.id} value={service.id}>
                                    {service.name}
                                </option>
                            ))}
                        </select>
                    </label>
                    <button className="rounded-xl border border-sidebar-border px-4 py-2.5 text-sm font-medium hover:bg-muted">
                        Apply filters
                    </button>
                </form>
                <section className="overflow-hidden rounded-2xl border border-sidebar-border bg-card">
                    <div className="flex items-center justify-between border-b border-sidebar-border px-5 py-4">
                        <div className="flex items-center gap-3">
                            <Inbox size={17} className="text-cyan-200" />
                            <h2 className="font-semibold">Enquiry inbox</h2>
                        </div>
                        <span className="text-xs text-muted-foreground">
                            {enquiries.data.length} on this page
                        </span>
                    </div>
                    {enquiries.data.length ? (
                        <div className="divide-y divide-sidebar-border">
                            {enquiries.data.map((enquiry) => (
                                <Link
                                    key={enquiry.id}
                                    href={`/admin/enquiries/${enquiry.id}`}
                                    className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 hover:bg-muted/40"
                                >
                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h3 className="text-sm font-semibold">
                                                {enquiry.name}
                                            </h3>
                                            <span
                                                className={`rounded-full px-2.5 py-1 text-[10px] font-medium capitalize ${enquiry.status === 'new' ? 'bg-cyan-300/10 text-cyan-200' : enquiry.status === 'converted' ? 'bg-emerald-400/10 text-emerald-300' : enquiry.status === 'archived' || enquiry.status === 'rejected' ? 'bg-muted text-muted-foreground' : 'bg-amber-300/10 text-amber-200'}`}
                                            >
                                                {enquiry.status.replace(
                                                    '_',
                                                    ' ',
                                                )}
                                            </span>
                                        </div>
                                        <p className="mt-1 truncate text-xs text-muted-foreground">
                                            {enquiry.email}
                                            {enquiry.company_name
                                                ? ` · ${enquiry.company_name}`
                                                : ''}
                                        </p>
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            {enquiry.service_requested ??
                                                enquiry.service?.name ??
                                                'General enquiry'}
                                            {enquiry.project_budget
                                                ? ` · ${enquiry.project_budget}`
                                                : ''}
                                            {enquiry.assignee
                                                ? ` · Assigned to ${enquiry.assignee.full_name}`
                                                : ''}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-3 text-right">
                                        <span className="text-xs text-muted-foreground">
                                            {new Date(
                                                enquiry.created_at,
                                            ).toLocaleDateString()}
                                        </span>
                                        <ArrowUpRight
                                            size={15}
                                            className="text-muted-foreground"
                                        />
                                    </div>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <div className="px-5 py-14 text-center">
                            <Inbox
                                size={22}
                                className="mx-auto text-muted-foreground"
                            />
                            <p className="mt-4 font-medium">
                                No enquiries found
                            </p>
                            <p className="mt-1 text-sm text-muted-foreground">
                                New client messages will appear here.
                            </p>
                        </div>
                    )}
                    {enquiries.links.length > 3 && (
                        <nav className="flex gap-2 border-t border-sidebar-border p-4">
                            {enquiries.links.map((link, index) =>
                                link.url ? (
                                    <Link
                                        key={index}
                                        href={link.url}
                                        preserveScroll
                                        className={`rounded-lg px-3 py-1.5 text-xs ${link.active ? 'bg-primary text-primary-foreground' : 'border border-sidebar-border'}`}
                                        dangerouslySetInnerHTML={{
                                            __html: link.label,
                                        }}
                                    />
                                ) : null,
                            )}
                        </nav>
                    )}
                </section>
            </div>
        </>
    );
}
