import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    CalendarCheck2,
    Clock3,
    Download,
    LogIn,
    LogOut,
    UserRound,
} from 'lucide-react';
import type { FormEvent } from 'react';

type RecordRow = {
    id: number;
    work_date: string;
    check_in_at: string | null;
    check_out_at: string | null;
    working_minutes: number | null;
    status: string;
    source: string;
    notes: string | null;
    employee: {
        id: number;
        employee_code: string;
        full_name: string;
        department?: { name: string } | null;
    };
};
type Employee = { id: number; full_name: string; employee_code: string };
type Props = {
    records: {
        data: RecordRow[];
        links: { url: string | null; label: string; active: boolean }[];
    };
    employees: Employee[];
    filters: {
        date: string;
        from: string;
        to: string;
        employee_id?: string | null;
    };
    managed: boolean;
    employee: { id: number; name: string } | null;
    todayAttendance: {
        id: number;
        check_in_at: string | null;
        check_out_at: string | null;
        status: string;
    } | null;
};

const input =
    'w-full rounded-xl border border-sidebar-border bg-background px-3 py-2.5 text-sm outline-none focus:border-ring';
const button =
    'inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50';

export default function AttendancePage({
    records,
    employees,
    filters,
    managed,
    employee,
    todayAttendance,
}: Props) {
    const { flash, errors } = usePage().props;
    const manual = useForm({
        employee_id: '',
        work_date: filters.date,
        status: 'absent',
        check_in_at: '',
        check_out_at: '',
        notes: '',
        reason: '',
    });

    function filter(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        router.get(
            '/attendance',
            {
                from: data.get('from'),
                to: data.get('to'),
                employee_id: data.get('employee_id'),
            },
            { preserveState: true, replace: true },
        );
    }

    return (
        <>
            <Head title="Attendance" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-8">
                <header className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <p className="text-sm text-muted-foreground">
                            Time and attendance
                        </p>
                        <h1 className="mt-1 text-3xl font-semibold tracking-tight">
                            Attendance
                        </h1>
                        <p className="mt-2 text-sm text-muted-foreground">
                            {managed
                                ? 'Review daily records, correct entries, and export a report.'
                                : 'Record today’s working hours and review your attendance history.'}
                        </p>
                    </div>
                    {managed && (
                        <a
                            href={`/admin/attendance/export?from=${filters.from}&to=${filters.to}`}
                            className="inline-flex items-center gap-2 rounded-xl border border-sidebar-border px-4 py-2.5 text-sm font-medium hover:bg-muted"
                        >
                            <Download size={15} /> Export CSV
                        </a>
                    )}
                </header>
                {flash.success && (
                    <div
                        role="status"
                        className="rounded-xl border border-emerald-300/30 bg-emerald-300/[0.08] px-4 py-3 text-sm text-emerald-800 dark:text-emerald-200"
                    >
                        {flash.success}
                    </div>
                )}
                {errors.attendance && (
                    <div
                        role="alert"
                        className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
                    >
                        {errors.attendance}
                    </div>
                )}

                {!managed && employee && (
                    <section className="rounded-2xl border border-sidebar-border bg-card p-5 sm:p-6">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                                <span className="grid size-11 place-items-center rounded-xl border border-cyan-200/15 bg-cyan-200/[0.07] text-cyan-100">
                                    <Clock3 size={18} />
                                </span>
                                <div>
                                    <h2 className="font-semibold">
                                        Today’s time
                                    </h2>
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        {todayAttendance?.check_in_at
                                            ? `Checked in at ${new Date(todayAttendance.check_in_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                                            : 'You have not checked in yet'}
                                        {todayAttendance?.check_out_at
                                            ? ` · checked out at ${new Date(todayAttendance.check_out_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                                            : ''}
                                    </p>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                {!todayAttendance ? (
                                    <button
                                        onClick={() =>
                                            router.post('/attendance/check-in')
                                        }
                                        className={button}
                                    >
                                        <LogIn size={15} /> Check in
                                    </button>
                                ) : (
                                    <button
                                        disabled={
                                            !todayAttendance.check_in_at ||
                                            !!todayAttendance.check_out_at
                                        }
                                        onClick={() =>
                                            router.post('/attendance/check-out')
                                        }
                                        className={button}
                                    >
                                        <LogOut size={15} /> Check out
                                    </button>
                                )}
                            </div>
                        </div>
                    </section>
                )}

                <form
                    onSubmit={filter}
                    className="grid gap-3 rounded-2xl border border-sidebar-border bg-card p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
                >
                    <label className="text-xs font-medium">
                        From
                        <input
                            name="from"
                            type="date"
                            defaultValue={filters.from}
                            className={`${input} mt-2`}
                        />
                    </label>
                    <label className="text-xs font-medium">
                        To
                        <input
                            name="to"
                            type="date"
                            defaultValue={filters.to}
                            className={`${input} mt-2`}
                        />
                    </label>
                    {managed ? (
                        <label className="text-xs font-medium">
                            Employee
                            <select
                                name="employee_id"
                                defaultValue={filters.employee_id ?? ''}
                                className={`${input} mt-2`}
                            >
                                <option value="">All employees</option>
                                {employees.map((person) => (
                                    <option key={person.id} value={person.id}>
                                        {person.full_name} ·{' '}
                                        {person.employee_code}
                                    </option>
                                ))}
                            </select>
                        </label>
                    ) : (
                        <span className="hidden sm:block" />
                    )}
                    <button className="rounded-xl border border-sidebar-border px-4 py-2.5 text-sm font-medium hover:bg-muted">
                        Apply filters
                    </button>
                </form>

                {managed && (
                    <details className="rounded-2xl border border-sidebar-border bg-card">
                        <summary className="cursor-pointer px-5 py-4 text-sm font-semibold">
                            Add attendance record
                        </summary>
                        <form
                            onSubmit={(event) => {
                                event.preventDefault();
                                manual.post('/admin/attendance', {
                                    preserveScroll: true,
                                    onSuccess: () =>
                                        manual.reset(
                                            'reason',
                                            'notes',
                                            'check_in_at',
                                            'check_out_at',
                                        ),
                                });
                            }}
                            className="grid gap-3 border-t border-sidebar-border p-5 sm:grid-cols-2 lg:grid-cols-4"
                        >
                            <label className="text-xs font-medium">
                                Employee
                                <select
                                    className={input}
                                    value={manual.data.employee_id}
                                    onChange={(event) =>
                                        manual.setData(
                                            'employee_id',
                                            event.target.value,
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
                                Date
                                <input
                                    className={input}
                                    type="date"
                                    value={manual.data.work_date}
                                    onChange={(event) =>
                                        manual.setData(
                                            'work_date',
                                            event.target.value,
                                        )
                                    }
                                    required
                                />
                            </label>
                            <label className="text-xs font-medium">
                                Status
                                <select
                                    className={input}
                                    value={manual.data.status}
                                    onChange={(event) =>
                                        manual.setData(
                                            'status',
                                            event.target.value,
                                        )
                                    }
                                >
                                    {[
                                        'present',
                                        'absent',
                                        'half-day',
                                        'late',
                                        'on-leave',
                                    ].map((status) => (
                                        <option key={status}>{status}</option>
                                    ))}
                                </select>
                            </label>
                            <label className="text-xs font-medium">
                                Reason
                                <input
                                    className={input}
                                    value={manual.data.reason}
                                    onChange={(event) =>
                                        manual.setData(
                                            'reason',
                                            event.target.value,
                                        )
                                    }
                                    minLength={5}
                                    required
                                />
                            </label>
                            <label className="text-xs font-medium">
                                Check-in
                                <input
                                    className={input}
                                    type="datetime-local"
                                    value={manual.data.check_in_at}
                                    onChange={(event) =>
                                        manual.setData(
                                            'check_in_at',
                                            event.target.value,
                                        )
                                    }
                                />
                            </label>
                            <label className="text-xs font-medium">
                                Check-out
                                <input
                                    className={input}
                                    type="datetime-local"
                                    value={manual.data.check_out_at}
                                    onChange={(event) =>
                                        manual.setData(
                                            'check_out_at',
                                            event.target.value,
                                        )
                                    }
                                />
                            </label>
                            <label className="text-xs font-medium sm:col-span-2">
                                Notes
                                <input
                                    className={input}
                                    value={manual.data.notes}
                                    onChange={(event) =>
                                        manual.setData(
                                            'notes',
                                            event.target.value,
                                        )
                                    }
                                />
                            </label>
                            <button
                                disabled={
                                    manual.processing || employees.length === 0
                                }
                                className={button}
                            >
                                Add record
                            </button>
                            {errors.manual && (
                                <p
                                    role="alert"
                                    className="text-sm text-destructive"
                                >
                                    {errors.manual}
                                </p>
                            )}
                        </form>
                    </details>
                )}

                <section className="overflow-hidden rounded-2xl border border-sidebar-border bg-card">
                    <div className="flex items-center justify-between border-b border-sidebar-border px-5 py-4">
                        <div className="flex items-center gap-3">
                            <CalendarCheck2
                                size={17}
                                className="text-cyan-200"
                            />
                            <h2 className="font-semibold">Daily attendance</h2>
                        </div>
                        <span className="text-xs text-muted-foreground">
                            {records.data.length} records
                        </span>
                    </div>
                    {records.data.length ? (
                        <div className="divide-y divide-sidebar-border">
                            {records.data.map((record) => (
                                <AttendanceRow
                                    key={record.id}
                                    record={record}
                                    managed={managed}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="px-5 py-14 text-center">
                            <UserRound
                                size={22}
                                className="mx-auto text-muted-foreground"
                            />
                            <p className="mt-4 font-medium">
                                No attendance records for this date
                            </p>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Records appear here after an employee checks in
                                or HR adds one.
                            </p>
                        </div>
                    )}
                    {records.links.length > 3 && (
                        <nav className="flex flex-wrap gap-2 border-t border-sidebar-border p-4">
                            {records.links.map((link, index) =>
                                link.url ? (
                                    <Link
                                        key={index}
                                        href={link.url}
                                        preserveScroll
                                        className={`rounded-lg px-3 py-1.5 text-xs ${link.active ? 'bg-primary text-primary-foreground' : 'border border-sidebar-border hover:bg-muted'}`}
                                        dangerouslySetInnerHTML={{
                                            __html: link.label,
                                        }}
                                    />
                                ) : (
                                    <span
                                        key={index}
                                        className="rounded-lg border border-sidebar-border/50 px-3 py-1.5 text-xs text-muted-foreground"
                                        dangerouslySetInnerHTML={{
                                            __html: link.label,
                                        }}
                                    />
                                ),
                            )}
                        </nav>
                    )}
                </section>
            </div>
        </>
    );
}

function AttendanceRow({
    record,
    managed,
}: {
    record: RecordRow;
    managed: boolean;
}) {
    const form = useForm({
        status: record.status,
        check_in_at: record.check_in_at ? record.check_in_at.slice(0, 16) : '',
        check_out_at: record.check_out_at
            ? record.check_out_at.slice(0, 16)
            : '',
        notes: record.notes ?? '',
        reason: '',
    });
    const hours =
        record.working_minutes === null
            ? '—'
            : `${Math.floor(record.working_minutes / 60)}h ${record.working_minutes % 60}m`;
    function save(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.put(`/admin/attendance/${record.id}`, {
            preserveScroll: true,
            onSuccess: () => form.reset('reason'),
        });
    }
    return (
        <article className="px-5 py-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <span className="grid size-10 place-items-center rounded-xl bg-muted">
                        <UserRound
                            size={16}
                            className="text-muted-foreground"
                        />
                    </span>
                    <div>
                        <p className="text-sm font-medium">
                            {record.employee.full_name}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                            {record.employee.employee_code}
                            {record.employee.department
                                ? ` · ${record.employee.department.name}`
                                : ''}
                        </p>
                    </div>
                </div>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
                    <span>
                        In{' '}
                        <b className="ml-1 font-medium">
                            {record.check_in_at
                                ? new Date(
                                      record.check_in_at,
                                  ).toLocaleTimeString([], {
                                      hour: '2-digit',
                                      minute: '2-digit',
                                  })
                                : '—'}
                        </b>
                    </span>
                    <span>
                        Out{' '}
                        <b className="ml-1 font-medium">
                            {record.check_out_at
                                ? new Date(
                                      record.check_out_at,
                                  ).toLocaleTimeString([], {
                                      hour: '2-digit',
                                      minute: '2-digit',
                                  })
                                : '—'}
                        </b>
                    </span>
                    <span>{hours}</span>
                    <span className="rounded-full bg-muted px-2.5 py-1 capitalize">
                        {record.status}
                    </span>
                    {managed && (
                        <details>
                            <summary className="cursor-pointer text-cyan-200">
                                Correct
                            </summary>
                            <form
                                onSubmit={save}
                                className="absolute right-8 z-10 mt-2 grid w-[min(92vw,34rem)] gap-3 rounded-2xl border border-sidebar-border bg-card p-4 shadow-xl sm:grid-cols-2"
                            >
                                <label className="text-xs">
                                    Status
                                    <select
                                        className={input}
                                        value={form.data.status}
                                        onChange={(e) =>
                                            form.setData(
                                                'status',
                                                e.target.value,
                                            )
                                        }
                                    >
                                        {[
                                            'present',
                                            'absent',
                                            'half-day',
                                            'late',
                                            'on-leave',
                                        ].map((status) => (
                                            <option key={status}>
                                                {status}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                                <label className="text-xs">
                                    Reason
                                    <input
                                        className={input}
                                        value={form.data.reason}
                                        onChange={(e) =>
                                            form.setData(
                                                'reason',
                                                e.target.value,
                                            )
                                        }
                                        minLength={5}
                                        required
                                    />
                                </label>
                                <label className="text-xs">
                                    Check-in
                                    <input
                                        className={input}
                                        type="datetime-local"
                                        value={form.data.check_in_at}
                                        onChange={(e) =>
                                            form.setData(
                                                'check_in_at',
                                                e.target.value,
                                            )
                                        }
                                    />
                                </label>
                                <label className="text-xs">
                                    Check-out
                                    <input
                                        className={input}
                                        type="datetime-local"
                                        value={form.data.check_out_at}
                                        onChange={(e) =>
                                            form.setData(
                                                'check_out_at',
                                                e.target.value,
                                            )
                                        }
                                    />
                                </label>
                                <label className="text-xs sm:col-span-2">
                                    Notes
                                    <input
                                        className={input}
                                        value={form.data.notes}
                                        onChange={(e) =>
                                            form.setData(
                                                'notes',
                                                e.target.value,
                                            )
                                        }
                                    />
                                </label>
                                <button
                                    disabled={form.processing}
                                    className={button}
                                >
                                    Save correction
                                </button>
                            </form>
                        </details>
                    )}
                </div>
            </div>
        </article>
    );
}
