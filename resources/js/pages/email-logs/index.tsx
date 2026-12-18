import { Head, Link, router, usePage } from '@inertiajs/react';
import { MailCheck, Search } from 'lucide-react';
import type { FormEvent } from 'react';

type EmailLog = {
    id: number;
    recipient: string;
    subject: string;
    notification_type: string | null;
    status: string;
    error_message: string | null;
    sent_at: string | null;
    created_at: string;
};
type Props = {
    logs: {
        data: EmailLog[];
        links: { url: string | null; label: string; active: boolean }[];
    };
    filters: { search: string; status?: string | null };
};

export default function EmailLogsPage({ logs, filters }: Props) {
    const { flash } = usePage().props;
    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        router.get(
            '/admin/email-logs',
            { search: data.get('search'), status: data.get('status') },
            { preserveState: true, replace: true },
        );
    }
    return (
        <>
            <Head title="Email logs" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-8">
                <header>
                    <p className="text-sm text-muted-foreground">
                        System activity
                    </p>
                    <h1 className="mt-1 text-3xl font-semibold tracking-tight">
                        Email logs
                    </h1>
                    <p className="mt-2 text-sm text-muted-foreground">
                        Delivery attempts, sent time, and errors for queued
                        notifications.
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
                    onSubmit={submit}
                    className="grid gap-3 rounded-2xl border border-sidebar-border bg-card p-4 sm:grid-cols-[1fr_14rem_auto] sm:items-end"
                >
                    <label className="text-xs font-medium">
                        Search recipient or subject
                        <div className="relative mt-2">
                            <Search
                                size={15}
                                className="absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground"
                            />
                            <input
                                name="search"
                                defaultValue={filters.search}
                                className="w-full rounded-xl border border-sidebar-border bg-background py-2.5 pr-3 pl-9 text-sm"
                            />
                        </div>
                    </label>
                    <label className="text-xs font-medium">
                        Status
                        <select
                            name="status"
                            defaultValue={filters.status ?? ''}
                            className="mt-2 w-full rounded-xl border border-sidebar-border bg-background px-3 py-2.5 text-sm"
                        >
                            <option value="">All delivery statuses</option>
                            {['sending', 'sent', 'failed'].map((status) => (
                                <option key={status}>{status}</option>
                            ))}
                        </select>
                    </label>
                    <button className="rounded-xl border border-sidebar-border px-4 py-2.5 text-sm font-medium hover:bg-muted">
                        Apply filters
                    </button>
                </form>
                <section className="overflow-hidden rounded-2xl border border-sidebar-border bg-card">
                    <div className="divide-y divide-sidebar-border">
                        {logs.data.length ? (
                            logs.data.map((log) => (
                                <article
                                    key={log.id}
                                    className="grid gap-3 px-5 py-4 xl:grid-cols-[1fr_auto]"
                                >
                                    <div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h2 className="text-sm font-medium">
                                                {log.subject}
                                            </h2>
                                            <span
                                                className={`rounded-full px-2.5 py-1 text-[10px] font-medium capitalize ${log.status === 'sent' ? 'bg-emerald-400/10 text-emerald-300' : log.status === 'failed' ? 'bg-rose-400/10 text-rose-300' : 'bg-amber-300/10 text-amber-200'}`}
                                            >
                                                {log.status}
                                            </span>
                                        </div>
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            To {log.recipient}
                                            {log.notification_type
                                                ? ` · ${log.notification_type}`
                                                : ''}
                                        </p>
                                        {log.error_message && (
                                            <p className="mt-2 rounded-lg bg-rose-500/5 px-3 py-2 text-xs text-rose-300">
                                                {log.error_message}
                                            </p>
                                        )}
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        {log.sent_at
                                            ? `Sent ${new Date(log.sent_at).toLocaleString()}`
                                            : `Attempted ${new Date(log.created_at).toLocaleString()}`}
                                    </p>
                                </article>
                            ))
                        ) : (
                            <div className="px-5 py-14 text-center">
                                <MailCheck
                                    size={22}
                                    className="mx-auto text-muted-foreground"
                                />
                                <p className="mt-4 font-medium">
                                    No email logs found
                                </p>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Queued notification results will appear as
                                    the worker processes them.
                                </p>
                            </div>
                        )}
                    </div>
                    {logs.links.length > 3 && (
                        <nav className="flex gap-2 border-t border-sidebar-border p-4">
                            {logs.links.map((link, index) =>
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
