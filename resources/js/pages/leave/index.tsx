import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { CalendarDays, Check, FileText, ShieldCheck, X } from 'lucide-react';
import type { FormEvent } from 'react';

type LeaveType = {
    id: number;
    name: string;
    is_paid: boolean;
    requires_document: boolean;
};
type Balance = {
    id: number;
    year: number;
    entitled_days: string;
    used_days: string;
    employee?: { id: number; full_name: string; employee_code: string };
    leave_type: LeaveType;
};
type Application = {
    id: number;
    starts_on: string;
    ends_on: string;
    requested_days: string;
    reason: string;
    status: string;
    review_note: string | null;
    supporting_document_path: string | null;
    leave_type: LeaveType;
    employee: { id: number; full_name: string; employee_code: string };
    reviewer: { name: string } | null;
};
type Employee = { id: number; full_name: string; employee_code: string };
type Props = {
    applications: {
        data: Application[];
        links: { url: string | null; label: string; active: boolean }[];
    };
    leaveTypes: LeaveType[];
    balances: Balance[] | null;
    employees: Employee[];
    filters: { status?: string | null };
    managed: boolean;
    employeeId: number | null;
};

const input =
    'mt-2 w-full rounded-xl border border-sidebar-border bg-background px-3 py-2.5 text-sm outline-none focus:border-ring';
const button =
    'inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-50';

export default function LeavePage({
    applications,
    leaveTypes,
    balances,
    employees,
    filters,
    managed,
    employeeId,
}: Props) {
    const { flash, errors } = usePage().props;
    const apply = useForm({
        leave_type_id: '',
        starts_on: '',
        ends_on: '',
        reason: '',
        supporting_document: null as File | null,
    });
    const policy = useForm({
        employee_id: '',
        leave_type_id: '',
        year: new Date().getFullYear(),
        entitled_days: '0',
        is_paid: false,
        requires_document: false,
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        apply.post('/leave', {
            forceFormData: true,
            onSuccess: () => apply.reset(),
        });
    }
    function savePolicy(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (policy.data.employee_id && policy.data.leave_type_id)
            router.put(
                `/admin/employees/${policy.data.employee_id}/leave-balances/${policy.data.leave_type_id}`,
                policy.data,
                { preserveScroll: true },
            );
    }

    return (
        <>
            <Head title="Leave management" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-8">
                <header>
                    <p className="text-sm text-muted-foreground">
                        Time away from work
                    </p>
                    <h1 className="mt-1 text-3xl font-semibold tracking-tight">
                        Leave management
                    </h1>
                    <p className="mt-2 text-sm text-muted-foreground">
                        {managed
                            ? 'Review team requests and maintain leave policies.'
                            : 'Request time off and track your remaining balances.'}
                    </p>
                </header>
                {flash.success && (
                    <div
                        role="status"
                        className="rounded-xl border border-emerald-300/30 bg-emerald-300/[0.08] px-4 py-3 text-sm text-emerald-800 dark:text-emerald-200"
                    >
                        {flash.success}
                    </div>
                )}

                {managed && (
                    <details className="rounded-2xl border border-sidebar-border bg-card">
                        <summary className="cursor-pointer px-5 py-4 text-sm font-semibold">
                            Adjust leave balance and policy
                        </summary>
                        <form
                            onSubmit={savePolicy}
                            className="grid gap-3 border-t border-sidebar-border p-5 sm:grid-cols-2 lg:grid-cols-4"
                        >
                            <label className="text-xs font-medium">
                                Employee
                                <select
                                    className={input}
                                    value={policy.data.employee_id}
                                    onChange={(e) =>
                                        policy.setData(
                                            'employee_id',
                                            e.target.value,
                                        )
                                    }
                                    required
                                >
                                    <option value="">Choose employee</option>
                                    {employees.map((person) => (
                                        <option
                                            key={person.id}
                                            value={person.id}
                                        >
                                            {person.full_name} ·{' '}
                                            {person.employee_code}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label className="text-xs font-medium">
                                Leave type
                                <select
                                    className={input}
                                    value={policy.data.leave_type_id}
                                    onChange={(e) => {
                                        const type = leaveTypes.find(
                                            (item) =>
                                                String(item.id) ===
                                                e.target.value,
                                        );
                                        policy.setData((data) => ({
                                            ...data,
                                            leave_type_id: e.target.value,
                                            is_paid: type?.is_paid ?? false,
                                            requires_document:
                                                type?.requires_document ??
                                                false,
                                        }));
                                    }}
                                    required
                                >
                                    <option value="">Choose leave type</option>
                                    {leaveTypes.map((type) => (
                                        <option key={type.id} value={type.id}>
                                            {type.name}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label className="text-xs font-medium">
                                Year
                                <input
                                    type="number"
                                    className={input}
                                    min="2000"
                                    max="2200"
                                    value={policy.data.year}
                                    onChange={(e) =>
                                        policy.setData(
                                            'year',
                                            Number(e.target.value),
                                        )
                                    }
                                />
                            </label>
                            <label className="text-xs font-medium">
                                Entitled weekdays
                                <input
                                    type="number"
                                    className={input}
                                    min="0"
                                    max="366"
                                    step="0.5"
                                    value={policy.data.entitled_days}
                                    onChange={(e) =>
                                        policy.setData(
                                            'entitled_days',
                                            e.target.value,
                                        )
                                    }
                                />
                            </label>
                            <label className="flex items-center gap-2 text-xs">
                                <input
                                    type="checkbox"
                                    checked={policy.data.is_paid}
                                    onChange={(e) =>
                                        policy.setData(
                                            'is_paid',
                                            e.target.checked,
                                        )
                                    }
                                />{' '}
                                Paid leave
                            </label>
                            <label className="flex items-center gap-2 text-xs">
                                <input
                                    type="checkbox"
                                    checked={policy.data.requires_document}
                                    onChange={(e) =>
                                        policy.setData(
                                            'requires_document',
                                            e.target.checked,
                                        )
                                    }
                                />{' '}
                                Supporting document required
                            </label>
                            <button className={button}>
                                Save policy and balance
                            </button>
                            <p className="text-xs text-muted-foreground sm:col-span-2">
                                Paid status is configurable per leave type.
                                Entitlements are assigned per employee and year;
                                used days cannot be reduced below the amount
                                already taken.
                            </p>
                        </form>
                    </details>
                )}

                {employeeId && (
                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                        {(balances ?? []).map((balance) => (
                            <article
                                key={balance.id}
                                className="rounded-2xl border border-sidebar-border bg-card p-4"
                            >
                                <p className="text-sm font-medium">
                                    {balance.leave_type.name}
                                </p>
                                <p className="mt-2 text-2xl font-semibold">
                                    {Math.max(
                                        0,
                                        Number(balance.entitled_days) -
                                            Number(balance.used_days),
                                    )}
                                    <span className="ml-1 text-sm font-normal text-muted-foreground">
                                        days remaining
                                    </span>
                                </p>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    {balance.used_days} used of{' '}
                                    {balance.entitled_days} entitled ·{' '}
                                    {balance.leave_type.is_paid
                                        ? 'Paid'
                                        : 'Unpaid'}
                                </p>
                            </article>
                        ))}
                    </div>
                )}

                {employeeId && (
                    <section className="rounded-2xl border border-sidebar-border bg-card p-5 sm:p-6">
                        <div className="flex items-center gap-3">
                            <span className="grid size-10 place-items-center rounded-xl bg-violet-300/10 text-violet-200">
                                <CalendarDays size={17} />
                            </span>
                            <div>
                                <h2 className="font-semibold">
                                    Apply for leave
                                </h2>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    Weekdays are counted; requests are sent to
                                    HR for review.
                                </p>
                            </div>
                        </div>
                        <form
                            onSubmit={submit}
                            className="mt-5 grid gap-4 sm:grid-cols-2"
                        >
                            <label className="text-sm font-medium">
                                Leave type
                                <select
                                    className={input}
                                    value={apply.data.leave_type_id}
                                    onChange={(e) =>
                                        apply.setData(
                                            'leave_type_id',
                                            e.target.value,
                                        )
                                    }
                                    required
                                >
                                    <option value="">Choose leave type</option>
                                    {leaveTypes.map((type) => (
                                        <option key={type.id} value={type.id}>
                                            {type.name}
                                            {type.is_paid
                                                ? ' · Paid'
                                                : ' · Unpaid'}
                                            {type.requires_document
                                                ? ' · Document required'
                                                : ''}
                                        </option>
                                    ))}
                                </select>
                                {apply.errors.leave_type_id && (
                                    <span className="mt-1 block text-xs text-destructive">
                                        {apply.errors.leave_type_id}
                                    </span>
                                )}
                            </label>
                            <label className="text-sm font-medium">
                                Supporting document
                                <input
                                    className={input}
                                    type="file"
                                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                                    onChange={(e) =>
                                        apply.setData(
                                            'supporting_document',
                                            e.target.files?.[0] ?? null,
                                        )
                                    }
                                />
                                {apply.errors.supporting_document && (
                                    <span className="mt-1 block text-xs text-destructive">
                                        {apply.errors.supporting_document}
                                    </span>
                                )}
                            </label>
                            <label className="text-sm font-medium">
                                Start date
                                <input
                                    className={input}
                                    type="date"
                                    value={apply.data.starts_on}
                                    onChange={(e) =>
                                        apply.setData(
                                            'starts_on',
                                            e.target.value,
                                        )
                                    }
                                    required
                                />
                                {apply.errors.starts_on && (
                                    <span className="mt-1 block text-xs text-destructive">
                                        {apply.errors.starts_on}
                                    </span>
                                )}
                            </label>
                            <label className="text-sm font-medium">
                                End date
                                <input
                                    className={input}
                                    type="date"
                                    value={apply.data.ends_on}
                                    onChange={(e) =>
                                        apply.setData('ends_on', e.target.value)
                                    }
                                    required
                                />
                                {apply.errors.ends_on && (
                                    <span className="mt-1 block text-xs text-destructive">
                                        {apply.errors.ends_on}
                                    </span>
                                )}
                            </label>
                            <label className="text-sm font-medium sm:col-span-2">
                                Reason
                                <textarea
                                    className={`${input} min-h-24`}
                                    value={apply.data.reason}
                                    onChange={(e) =>
                                        apply.setData('reason', e.target.value)
                                    }
                                    minLength={10}
                                    required
                                />
                                {apply.errors.reason && (
                                    <span className="mt-1 block text-xs text-destructive">
                                        {apply.errors.reason}
                                    </span>
                                )}
                            </label>
                            <button
                                disabled={apply.processing}
                                className={button}
                            >
                                Submit request
                            </button>
                        </form>
                    </section>
                )}

                <section className="overflow-hidden rounded-2xl border border-sidebar-border bg-card">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sidebar-border px-5 py-4">
                        <div>
                            <h2 className="font-semibold">
                                {managed
                                    ? 'Leave requests'
                                    : 'Your leave history'}
                            </h2>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Supporting documents are kept private.
                            </p>
                        </div>
                        {managed && (
                            <select
                                aria-label="Filter by status"
                                className="rounded-xl border border-sidebar-border bg-background px-3 py-2 text-xs"
                                value={filters.status ?? ''}
                                onChange={(e) =>
                                    router.get(
                                        '/leave',
                                        { status: e.target.value },
                                        { preserveState: true, replace: true },
                                    )
                                }
                            >
                                <option value="">All statuses</option>
                                {['pending', 'approved', 'rejected'].map(
                                    (status) => (
                                        <option key={status}>{status}</option>
                                    ),
                                )}
                            </select>
                        )}
                    </div>
                    {applications.data.length ? (
                        <div className="divide-y divide-sidebar-border">
                            {applications.data.map((application) => (
                                <LeaveRow
                                    key={application.id}
                                    application={application}
                                    managed={managed}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="px-5 py-14 text-center">
                            <CalendarDays
                                size={22}
                                className="mx-auto text-muted-foreground"
                            />
                            <p className="mt-4 font-medium">
                                No leave requests yet
                            </p>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Applications and their review history will
                                appear here.
                            </p>
                        </div>
                    )}
                    {applications.links.length > 3 && (
                        <nav className="flex gap-2 border-t border-sidebar-border p-4">
                            {applications.links.map((link, index) =>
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
                                ) : (
                                    <span
                                        key={index}
                                        className="px-3 py-1.5 text-xs text-muted-foreground"
                                        dangerouslySetInnerHTML={{
                                            __html: link.label,
                                        }}
                                    />
                                ),
                            )}
                        </nav>
                    )}
                </section>

                {employeeId && (balances ?? []).length === 0 && (
                    <p className="rounded-xl border border-dashed border-sidebar-border p-4 text-sm text-muted-foreground">
                        No leave balances have been assigned for this year yet.
                        HR can configure your policy and entitlement.
                    </p>
                )}
                {managed && (
                    <p className="flex items-center gap-2 text-xs text-muted-foreground">
                        <ShieldCheck size={14} /> Balance checks apply when a
                        paid leave balance has been configured. Leave policy is
                        managed by HR.
                    </p>
                )}
                {Object.keys(errors).length > 0 && !managed && (
                    <span className="sr-only" role="alert">
                        Please correct the highlighted fields.
                    </span>
                )}
            </div>
        </>
    );
}

function LeaveRow({
    application,
    managed,
}: {
    application: Application;
    managed: boolean;
}) {
    const review = useForm({ status: 'approved', review_note: '' });
    const reject = useForm({ status: 'rejected', review_note: '' });
    function submit(form: typeof review) {
        form.put(`/admin/leave-applications/${application.id}`, {
            preserveScroll: true,
        });
    }
    return (
        <article className="grid gap-4 px-5 py-4 lg:grid-cols-[1fr_auto]">
            <div>
                <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold">
                        {application.leave_type.name}
                    </h3>
                    <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-medium capitalize ${application.status === 'approved' ? 'bg-emerald-400/10 text-emerald-300' : application.status === 'rejected' ? 'bg-rose-400/10 text-rose-300' : 'bg-amber-300/10 text-amber-200'}`}
                    >
                        {application.status}
                    </span>
                    <span className="text-xs text-muted-foreground">
                        {application.requested_days} weekdays
                    </span>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                    {application.employee.full_name} ·{' '}
                    {application.employee.employee_code} ·{' '}
                    {application.starts_on} – {application.ends_on}
                </p>
                <p className="mt-2 text-sm whitespace-pre-line">
                    {application.reason}
                </p>
                {application.review_note && (
                    <p className="mt-2 text-xs text-muted-foreground">
                        HR note: {application.review_note}
                    </p>
                )}
                {application.reviewer && (
                    <p className="mt-1 text-[10px] text-muted-foreground">
                        Reviewed by {application.reviewer.name}
                    </p>
                )}
                {application.supporting_document_path && (
                    <Link
                        href={`/leave/${application.id}/document`}
                        className="mt-3 inline-flex items-center gap-1.5 text-xs text-cyan-200"
                    >
                        <FileText size={13} /> Private supporting document
                    </Link>
                )}
            </div>
            {managed && application.status === 'pending' && (
                <div className="flex flex-wrap items-start gap-2">
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            submit(review);
                        }}
                        className="flex items-center gap-2"
                    >
                        <input
                            aria-label="Approval note"
                            className="w-36 rounded-lg border border-sidebar-border bg-background px-2.5 py-2 text-xs"
                            placeholder="Optional note"
                            value={review.data.review_note}
                            onChange={(e) =>
                                review.setData('review_note', e.target.value)
                            }
                        />
                        <button className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-3 py-2 text-xs text-emerald-200">
                            <Check size={13} /> Approve
                        </button>
                    </form>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            submit(reject);
                        }}
                        className="flex items-center gap-2"
                    >
                        <input
                            aria-label="Rejection reason"
                            className="w-36 rounded-lg border border-sidebar-border bg-background px-2.5 py-2 text-xs"
                            placeholder="Reason required"
                            value={reject.data.review_note}
                            onChange={(e) =>
                                reject.setData('review_note', e.target.value)
                            }
                            required
                        />
                        <button className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 px-3 py-2 text-xs text-rose-200">
                            <X size={13} /> Reject
                        </button>
                    </form>
                </div>
            )}
        </article>
    );
}
