import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    Archive,
    Building2,
    Mail,
    MessageSquareText,
    Phone,
    Send,
    Trash2,
} from 'lucide-react';
import type { FormEvent } from 'react';

type Note = {
    id: number;
    body: string;
    created_at: string;
    author: { name: string } | null;
};
type Enquiry = {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    company_name: string | null;
    service_requested: string | null;
    project_budget: string | null;
    message: string;
    status: string;
    source: string | null;
    created_at: string;
    service: { id: number; name: string } | null;
    assignee: { id: number; full_name: string } | null;
    notes: Note[];
};
type Employee = { id: number; full_name: string; employee_code: string };
type Props = { enquiry: Enquiry; employees: Employee[] };
const input =
    'mt-2 w-full rounded-xl border border-sidebar-border bg-background px-3 py-2.5 text-sm outline-none focus:border-ring';
const statuses = [
    'new',
    'contacted',
    'in_progress',
    'converted',
    'rejected',
    'archived',
];

export default function EnquiryShow({ enquiry, employees }: Props) {
    const { flash } = usePage().props;
    const update = useForm({
        status: enquiry.status,
        assigned_to: enquiry.assignee ? String(enquiry.assignee.id) : '',
    });
    const note = useForm({ body: '' });
    function save(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        update.put(`/admin/enquiries/${enquiry.id}`, { preserveScroll: true });
    }
    function addNote(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        note.post(`/admin/enquiries/${enquiry.id}/notes`, {
            preserveScroll: true,
            onSuccess: () => note.reset(),
        });
    }
    function remove() {
        if (
            window.confirm(
                `Permanently delete the enquiry from ${enquiry.name} and all its internal notes?`,
            )
        )
            router.delete(`/admin/enquiries/${enquiry.id}`);
    }
    return (
        <>
            <Head title={`Enquiry · ${enquiry.name}`} />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-8">
                <Link
                    href="/admin/enquiries"
                    className="inline-flex w-fit items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
                >
                    <ArrowLeft size={15} /> Enquiries
                </Link>
                {flash.success && (
                    <div
                        role="status"
                        className="rounded-xl border border-emerald-300/30 bg-emerald-300/[0.08] px-4 py-3 text-sm"
                    >
                        {flash.success}
                    </div>
                )}
                <div className="grid gap-5 xl:grid-cols-[1fr_20rem]">
                    <main className="space-y-5">
                        <section className="rounded-2xl border border-sidebar-border bg-card p-5 sm:p-6">
                            <div className="flex flex-wrap items-start justify-between gap-4">
                                <div>
                                    <p className="text-xs text-muted-foreground">
                                        Received{' '}
                                        {new Date(
                                            enquiry.created_at,
                                        ).toLocaleString()}{' '}
                                        · {enquiry.source ?? 'Website'}
                                    </p>
                                    <h1 className="mt-2 text-3xl font-semibold tracking-tight">
                                        {enquiry.name}
                                    </h1>
                                    <div className="mt-3 flex flex-wrap gap-4 text-sm">
                                        <a
                                            href={`mailto:${enquiry.email}`}
                                            className="inline-flex items-center gap-1.5 text-cyan-200"
                                        >
                                            <Mail size={14} /> {enquiry.email}
                                        </a>
                                        {enquiry.phone && (
                                            <a
                                                href={`tel:${enquiry.phone}`}
                                                className="inline-flex items-center gap-1.5 text-cyan-200"
                                            >
                                                <Phone size={14} />{' '}
                                                {enquiry.phone}
                                            </a>
                                        )}
                                    </div>
                                </div>
                                <span className="rounded-full bg-muted px-3 py-1.5 text-xs capitalize">
                                    {enquiry.status.replace('_', ' ')}
                                </span>
                            </div>
                            <div className="mt-6 grid gap-4 border-t border-sidebar-border pt-5 sm:grid-cols-3">
                                <div>
                                    <p className="text-[10px] tracking-wider text-muted-foreground uppercase">
                                        Company
                                    </p>
                                    <p className="mt-1 text-sm">
                                        {enquiry.company_name || 'Not provided'}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-[10px] tracking-wider text-muted-foreground uppercase">
                                        Service
                                    </p>
                                    <p className="mt-1 text-sm">
                                        {enquiry.service_requested ??
                                            enquiry.service?.name ??
                                            'General enquiry'}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-[10px] tracking-wider text-muted-foreground uppercase">
                                        Budget
                                    </p>
                                    <p className="mt-1 text-sm">
                                        {enquiry.project_budget ||
                                            'Not provided'}
                                    </p>
                                </div>
                            </div>
                            <div className="mt-6 rounded-xl bg-muted/40 p-4">
                                <p className="text-[10px] tracking-wider text-muted-foreground uppercase">
                                    Project message
                                </p>
                                <p className="mt-3 text-sm leading-6 whitespace-pre-wrap">
                                    {enquiry.message}
                                </p>
                            </div>
                        </section>
                        <section className="rounded-2xl border border-sidebar-border bg-card p-5 sm:p-6">
                            <div className="flex items-center gap-2">
                                <MessageSquareText
                                    size={17}
                                    className="text-violet-200"
                                />
                                <h2 className="font-semibold">
                                    Internal notes
                                </h2>
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">
                                These notes are only visible to authorized
                                enquiry managers.
                            </p>
                            <form onSubmit={addNote} className="mt-4">
                                <textarea
                                    className={`${input} min-h-24 resize-y`}
                                    value={note.data.body}
                                    onChange={(e) =>
                                        note.setData('body', e.target.value)
                                    }
                                    placeholder="Record a follow-up, call summary, or internal context…"
                                    required
                                    minLength={2}
                                    maxLength={5000}
                                />
                                {note.errors.body && (
                                    <p className="mt-1 text-xs text-destructive">
                                        {note.errors.body}
                                    </p>
                                )}
                                <button
                                    disabled={note.processing}
                                    className="mt-3 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"
                                >
                                    <Send size={14} /> Add note
                                </button>
                            </form>
                            <div className="mt-5 divide-y divide-sidebar-border">
                                {enquiry.notes.map((item) => (
                                    <article
                                        key={item.id}
                                        className="py-4 first:pt-0 last:pb-0"
                                    >
                                        <div className="flex items-center justify-between gap-3">
                                            <p className="text-xs font-medium">
                                                {item.author?.name ??
                                                    'Former user'}
                                            </p>
                                            <time className="text-[10px] text-muted-foreground">
                                                {new Date(
                                                    item.created_at,
                                                ).toLocaleString()}
                                            </time>
                                        </div>
                                        <p className="mt-2 text-sm whitespace-pre-wrap text-muted-foreground">
                                            {item.body}
                                        </p>
                                    </article>
                                ))}
                                {enquiry.notes.length === 0 && (
                                    <p className="py-5 text-sm text-muted-foreground">
                                        No internal notes yet.
                                    </p>
                                )}
                            </div>
                        </section>
                    </main>
                    <aside className="h-fit space-y-4">
                        <section className="rounded-2xl border border-sidebar-border bg-card p-5">
                            <div className="flex items-center gap-2">
                                <Building2
                                    size={16}
                                    className="text-cyan-200"
                                />
                                <h2 className="font-semibold">Follow-up</h2>
                            </div>
                            <form onSubmit={save} className="mt-4 space-y-4">
                                <label className="block text-xs font-medium">
                                    Status
                                    <select
                                        className={input}
                                        value={update.data.status}
                                        onChange={(e) =>
                                            update.setData(
                                                'status',
                                                e.target.value,
                                            )
                                        }
                                    >
                                        {statuses.map((status) => (
                                            <option key={status} value={status}>
                                                {status.replace('_', ' ')}
                                            </option>
                                        ))}
                                    </select>
                                    {update.errors.status && (
                                        <p className="mt-1 text-destructive">
                                            {update.errors.status}
                                        </p>
                                    )}
                                </label>
                                <label className="block text-xs font-medium">
                                    Assigned employee
                                    <select
                                        className={input}
                                        value={update.data.assigned_to}
                                        onChange={(e) =>
                                            update.setData(
                                                'assigned_to',
                                                e.target.value,
                                            )
                                        }
                                    >
                                        <option value="">Unassigned</option>
                                        {employees.map((employee) => (
                                            <option
                                                key={employee.id}
                                                value={employee.id}
                                            >
                                                {employee.full_name} ·{' '}
                                                {employee.employee_code}
                                            </option>
                                        ))}
                                    </select>
                                    {update.errors.assigned_to && (
                                        <p className="mt-1 text-destructive">
                                            {update.errors.assigned_to}
                                        </p>
                                    )}
                                </label>
                                <button className="w-full rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground">
                                    Save follow-up
                                </button>
                            </form>
                        </section>
                        <button
                            onClick={() =>
                                router.put(
                                    `/admin/enquiries/${enquiry.id}`,
                                    {
                                        status: 'archived',
                                        assigned_to:
                                            update.data.assigned_to || null,
                                    },
                                    { preserveScroll: true },
                                )
                            }
                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-sidebar-border px-4 py-2.5 text-sm font-medium hover:bg-muted"
                        >
                            <Archive size={14} /> Set status to archived
                        </button>
                        <button
                            onClick={remove}
                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-rose-400/20 px-4 py-2.5 text-sm text-rose-300 hover:bg-rose-400/5"
                        >
                            <Trash2 size={14} /> Delete enquiry
                        </button>
                    </aside>
                </div>
            </div>
        </>
    );
}
