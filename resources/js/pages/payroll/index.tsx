import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Banknote, CalendarPlus, Save } from 'lucide-react';
import type { FormEvent } from 'react';

type Salary = {
    id: number;
    monthly_basic: string;
    currency: string;
    effective_from: string;
    recurring_allowances: { label?: string; amount?: number | string }[] | null;
    recurring_deductions: { label?: string; amount?: number | string }[] | null;
};
type Employee = {
    id: number;
    employee_code: string;
    full_name: string;
    salary_structures: Salary[];
};
type PayrollRow = {
    id: number;
    period_start: string;
    period_end: string;
    status: string;
    items_sum_final_payable: number | string | null;
    generator: { name: string } | null;
    approver: { name: string } | null;
};
type Props = {
    payrolls: {
        data: PayrollRow[];
        links: { url: string | null; label: string; active: boolean }[];
    };
    employees: Employee[];
    canManagePayroll: boolean;
};

const input =
    'mt-2 w-full rounded-xl border border-sidebar-border bg-background px-3 py-2.5 text-sm outline-none focus:border-ring';
const button =
    'inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-50';

export default function PayrollIndex({
    payrolls,
    employees,
    canManagePayroll,
}: Props) {
    const { flash } = usePage().props;
    const generation = useForm({
        month: new Date().toISOString().slice(0, 7),
        absence_deduction_fraction: '1',
        unpaid_leave_deduction_fraction: '1',
        half_day_deduction_fraction: '0.5',
        overtime_rate_per_hour: '0',
        standard_daily_minutes: '540',
        working_days_per_week: '5',
        working_days_override: '',
        missing_attendance_as_absent: true,
    });
    function generate(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        generation.transform((data) => ({
            ...data,
            working_days_override: data.working_days_override || null,
        }));
        generation.post('/admin/payroll');
    }
    return (
        <>
            <Head title="Payroll" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-8">
                <header>
                    <p className="text-sm text-muted-foreground">
                        Compensation operations
                    </p>
                    <h1 className="mt-1 text-3xl font-semibold tracking-tight">
                        Payroll
                    </h1>
                    <p className="mt-2 text-sm text-muted-foreground">
                        Set effective salary structures, generate a reviewable
                        draft, then approve monthly payroll.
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

                {canManagePayroll && (
                    <>
                        <section className="rounded-2xl border border-sidebar-border bg-card p-5 sm:p-6">
                            <div className="flex items-center gap-3">
                                <span className="grid size-10 place-items-center rounded-xl bg-emerald-300/10 text-emerald-200">
                                    <CalendarPlus size={17} />
                                </span>
                                <div>
                                    <h2 className="font-semibold">
                                        Generate monthly draft
                                    </h2>
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        Each deduction fraction is configurable
                                        from 0 (no deduction) to 1 (full daily
                                        rate).
                                    </p>
                                </div>
                            </div>
                            <form
                                onSubmit={generate}
                                className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
                            >
                                <label className="text-xs font-medium">
                                    Payroll month
                                    <input
                                        className={input}
                                        type="month"
                                        value={generation.data.month}
                                        onChange={(e) =>
                                            generation.setData(
                                                'month',
                                                e.target.value,
                                            )
                                        }
                                        required
                                    />
                                    {generation.errors.month && (
                                        <span className="mt-1 block text-destructive">
                                            {generation.errors.month}
                                        </span>
                                    )}
                                </label>
                                <label className="text-xs font-medium">
                                    Absence deduction fraction
                                    <input
                                        className={input}
                                        type="number"
                                        min="0"
                                        max="1"
                                        step="0.1"
                                        value={
                                            generation.data
                                                .absence_deduction_fraction
                                        }
                                        onChange={(e) =>
                                            generation.setData(
                                                'absence_deduction_fraction',
                                                e.target.value,
                                            )
                                        }
                                    />
                                </label>
                                <label className="text-xs font-medium">
                                    Unpaid leave fraction
                                    <input
                                        className={input}
                                        type="number"
                                        min="0"
                                        max="1"
                                        step="0.1"
                                        value={
                                            generation.data
                                                .unpaid_leave_deduction_fraction
                                        }
                                        onChange={(e) =>
                                            generation.setData(
                                                'unpaid_leave_deduction_fraction',
                                                e.target.value,
                                            )
                                        }
                                    />
                                </label>
                                <label className="text-xs font-medium">
                                    Half-day fraction
                                    <input
                                        className={input}
                                        type="number"
                                        min="0"
                                        max="1"
                                        step="0.1"
                                        value={
                                            generation.data
                                                .half_day_deduction_fraction
                                        }
                                        onChange={(e) =>
                                            generation.setData(
                                                'half_day_deduction_fraction',
                                                e.target.value,
                                            )
                                        }
                                    />
                                </label>
                                <label className="text-xs font-medium">
                                    Overtime rate per hour
                                    <input
                                        className={input}
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={
                                            generation.data
                                                .overtime_rate_per_hour
                                        }
                                        onChange={(e) =>
                                            generation.setData(
                                                'overtime_rate_per_hour',
                                                e.target.value,
                                            )
                                        }
                                    />
                                </label>
                                <label className="text-xs font-medium">
                                    Standard day (minutes)
                                    <input
                                        className={input}
                                        type="number"
                                        min="1"
                                        max="1440"
                                        value={
                                            generation.data
                                                .standard_daily_minutes
                                        }
                                        onChange={(e) =>
                                            generation.setData(
                                                'standard_daily_minutes',
                                                e.target.value,
                                            )
                                        }
                                    />
                                </label>
                                <label className="text-xs font-medium">
                                    Working days each week
                                    <select
                                        className={input}
                                        value={
                                            generation.data
                                                .working_days_per_week
                                        }
                                        onChange={(e) =>
                                            generation.setData(
                                                'working_days_per_week',
                                                e.target.value,
                                            )
                                        }
                                    >
                                        <option value="5">
                                            5 · Monday to Friday
                                        </option>
                                        <option value="6">
                                            6 · Monday to Saturday
                                        </option>
                                        <option value="7">7 · Every day</option>
                                    </select>
                                </label>
                                <label className="text-xs font-medium">
                                    Working-day override{' '}
                                    <span className="font-normal text-muted-foreground">
                                        (optional)
                                    </span>
                                    <input
                                        className={input}
                                        type="number"
                                        min="1"
                                        max="31"
                                        placeholder="Count from schedule"
                                        value={
                                            generation.data
                                                .working_days_override
                                        }
                                        onChange={(e) =>
                                            generation.setData(
                                                'working_days_override',
                                                e.target.value,
                                            )
                                        }
                                    />
                                </label>
                                <label className="flex items-center gap-2 text-xs">
                                    <input
                                        type="checkbox"
                                        checked={
                                            generation.data
                                                .missing_attendance_as_absent
                                        }
                                        onChange={(e) =>
                                            generation.setData(
                                                'missing_attendance_as_absent',
                                                e.target.checked,
                                            )
                                        }
                                    />{' '}
                                    Count missing attendance as absent
                                </label>
                                <button
                                    disabled={generation.processing}
                                    className={button}
                                >
                                    Generate draft
                                </button>
                            </form>
                        </section>

                        <section className="overflow-hidden rounded-2xl border border-sidebar-border bg-card">
                            <div className="border-b border-sidebar-border px-5 py-4">
                                <h2 className="font-semibold">
                                    Salary structures
                                </h2>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    Private compensation data · changes take
                                    effect from the selected date.
                                </p>
                            </div>
                            {employees.length ? (
                                <div className="divide-y divide-sidebar-border">
                                    {employees.map((employee) => (
                                        <SalaryRow
                                            key={employee.id}
                                            employee={employee}
                                        />
                                    ))}
                                </div>
                            ) : (
                                <p className="px-5 py-10 text-center text-sm text-muted-foreground">
                                    No active employees are available.
                                </p>
                            )}
                        </section>
                    </>
                )}

                <section className="overflow-hidden rounded-2xl border border-sidebar-border bg-card">
                    <div className="flex items-center gap-3 border-b border-sidebar-border px-5 py-4">
                        <Banknote size={17} className="text-emerald-200" />
                        <div>
                            <h2 className="font-semibold">Payroll history</h2>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Only users with payroll access can view company
                                payroll totals.
                            </p>
                        </div>
                    </div>
                    {payrolls.data.length ? (
                        <div className="divide-y divide-sidebar-border">
                            {payrolls.data.map((payroll) => (
                                <Link
                                    key={payroll.id}
                                    href={`/admin/payroll/${payroll.id}`}
                                    className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 hover:bg-muted/40"
                                >
                                    <div>
                                        <p className="text-sm font-medium">
                                            {new Date(
                                                `${payroll.period_start}T00:00:00`,
                                            ).toLocaleDateString(undefined, {
                                                month: 'long',
                                                year: 'numeric',
                                            })}
                                        </p>
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            Generated by{' '}
                                            {payroll.generator?.name ??
                                                'System'}
                                            {payroll.approver
                                                ? ` · approved by ${payroll.approver.name}`
                                                : ''}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="text-sm font-semibold">
                                            {new Intl.NumberFormat('en-IN', {
                                                style: 'currency',
                                                currency: 'INR',
                                                maximumFractionDigits: 0,
                                            }).format(
                                                Number(
                                                    payroll.items_sum_final_payable ??
                                                        0,
                                                ),
                                            )}
                                        </span>
                                        <span
                                            className={`rounded-full px-2.5 py-1 text-[10px] font-medium capitalize ${payroll.status === 'approved' ? 'bg-emerald-400/10 text-emerald-300' : 'bg-amber-300/10 text-amber-200'}`}
                                        >
                                            {payroll.status}
                                        </span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <div className="px-5 py-14 text-center">
                            <Banknote
                                size={22}
                                className="mx-auto text-muted-foreground"
                            />
                            <p className="mt-4 font-medium">
                                No payroll periods yet
                            </p>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Add effective salary structures, then generate a
                                monthly draft.
                            </p>
                        </div>
                    )}
                </section>
                {payrolls.links.length > 3 && (
                    <nav className="flex gap-2">
                        {payrolls.links.map((link, index) =>
                            link.url ? (
                                <Link
                                    key={index}
                                    href={link.url}
                                    className={`rounded-lg px-3 py-1.5 text-xs ${link.active ? 'bg-primary text-primary-foreground' : 'border border-sidebar-border'}`}
                                    dangerouslySetInnerHTML={{
                                        __html: link.label,
                                    }}
                                />
                            ) : null,
                        )}
                    </nav>
                )}
            </div>
        </>
    );
}

function SalaryRow({ employee }: { employee: Employee }) {
    const current = employee.salary_structures[0];
    const form = useForm({
        monthly_basic: current?.monthly_basic ?? '',
        currency: 'INR',
        effective_from: new Date().toISOString().slice(0, 10),
        allowances: String(
            current?.recurring_allowances?.reduce(
                (sum, item) => sum + Number(item.amount ?? 0),
                0,
            ) ?? 0,
        ),
        recurring_deductions: String(
            current?.recurring_deductions?.reduce(
                (sum, item) => sum + Number(item.amount ?? 0),
                0,
            ) ?? 0,
        ),
    });
    function save(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.put(`/admin/payroll/salaries/${employee.id}`, {
            preserveScroll: true,
        });
    }
    return (
        <form
            onSubmit={save}
            className="grid gap-3 px-5 py-4 sm:grid-cols-2 lg:grid-cols-[1.3fr_repeat(5,1fr)_auto] lg:items-end"
        >
            <div className="sm:col-span-2 lg:col-span-1">
                <p className="text-sm font-medium">{employee.full_name}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                    {employee.employee_code}
                    {current
                        ? ` · Current from ${current.effective_from}`
                        : ' · No salary structure'}
                </p>
            </div>
            <label className="text-xs font-medium">
                Monthly basic
                <input
                    className={input}
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.data.monthly_basic}
                    onChange={(e) =>
                        form.setData('monthly_basic', e.target.value)
                    }
                    required
                />
            </label>
            <label className="text-xs font-medium">
                Currency
                <input
                    className={input}
                    value="INR"
                    readOnly
                    aria-readonly="true"
                />
            </label>
            <label className="text-xs font-medium">
                Allowances
                <input
                    className={input}
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.data.allowances}
                    onChange={(e) => form.setData('allowances', e.target.value)}
                />
            </label>
            <label className="text-xs font-medium">
                Recurring deductions
                <input
                    className={input}
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.data.recurring_deductions}
                    onChange={(e) =>
                        form.setData('recurring_deductions', e.target.value)
                    }
                />
            </label>
            <label className="text-xs font-medium">
                Effective date
                <input
                    className={input}
                    type="date"
                    value={form.data.effective_from}
                    onChange={(e) =>
                        form.setData('effective_from', e.target.value)
                    }
                    required
                />
            </label>
            <button className="inline-flex items-center justify-center gap-2 rounded-xl border border-sidebar-border px-4 py-2.5 text-sm font-medium hover:bg-muted">
                <Save size={14} /> Save
            </button>
        </form>
    );
}
