import { Head, Link } from '@inertiajs/react';
import {
    Activity,
    ArrowDownRight,
    ArrowUpRight,
    Banknote,
    CalendarCheck2,
    CalendarClock,
    CalendarDays,
    CircleHelp,
    Clock3,
    FileClock,
    UserRoundCheck,
    Users,
    Wallet,
    XCircle,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { dashboard } from '@/routes';

type AttendanceDay = {
    label: string;
    date: string;
    present: number;
    absent: number;
    onLeave: number;
};
type PayrollMonth = { label: string; total: number };
type ActivityItem = {
    id: number;
    action: string;
    created_at: string;
    actor?: { name: string } | null;
};
type LeaveBalance = {
    id: number;
    entitled_days: string;
    used_days: string;
    leave_type: { id: number; name: string };
};
type LeaveApplication = {
    id: number;
    starts_on: string;
    ends_on: string;
    requested_days: string;
    status: string;
    leave_type: { name: string };
};
type PayrollItem = {
    id: number;
    final_payable: string;
    currency: string;
    payroll: { period_start: string; period_end: string; status: string };
};
type EmployeeProfile = {
    name: string;
    employeeCode: string;
    designation: string | null;
    department: string | null;
};

type Props = {
    mode: 'company' | 'employee';
    stats?: {
        employees: number | null;
        presentToday: number | null;
        absentToday: number | null;
        onLeaveToday: number | null;
        pendingLeaves: number | null;
        enquiries: number | null;
        payrollThisMonth: number | null;
    };
    canManageEmployees?: boolean;
    canManageAttendance?: boolean;
    canManageLeaves?: boolean;
    canManageEnquiries?: boolean;
    canViewPayroll?: boolean;
    attendanceOverview?: AttendanceDay[];
    payrollOverview?: PayrollMonth[];
    recentActivity?: ActivityItem[];
    todayLabel?: string;
    greetingName?: string;
    employee?: EmployeeProfile | null;
    todayAttendance?: {
        status: string;
        check_in_at: string | null;
        check_out_at: string | null;
    } | null;
    attendanceThisMonth?: { presentDays: number; leaveDays: number } | null;
    leaveBalances?: LeaveBalance[] | null;
    recentLeaves?: LeaveApplication[] | null;
    latestPayrollItem?: PayrollItem | null;
};

const inr = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
});

function StatCard({
    label,
    value,
    hint,
    icon: Icon,
    tone,
}: {
    label: string;
    value: string | number;
    hint: string;
    icon: LucideIcon;
    tone: 'cyan' | 'violet' | 'amber' | 'rose' | 'emerald' | 'blue';
}) {
    const tones = {
        cyan: 'border-cyan-200/15 bg-cyan-200/[0.07] text-cyan-100',
        violet: 'border-violet-200/15 bg-violet-200/[0.07] text-violet-100',
        amber: 'border-amber-200/15 bg-amber-200/[0.07] text-amber-100',
        rose: 'border-rose-200/15 bg-rose-200/[0.07] text-rose-100',
        emerald: 'border-emerald-200/15 bg-emerald-200/[0.07] text-emerald-100',
        blue: 'border-blue-200/15 bg-blue-200/[0.07] text-blue-100',
    };

    return (
        <article className="rounded-2xl border border-sidebar-border/70 bg-card p-5 shadow-sm dark:border-sidebar-border">
            <div className="flex items-start justify-between">
                <div
                    className={`grid size-10 place-items-center rounded-xl border ${tones[tone]}`}
                >
                    <Icon size={18} />
                </div>
                <span className="text-[10px] tracking-[.14em] text-muted-foreground uppercase">
                    Today
                </span>
            </div>
            <p className="mt-5 text-3xl font-semibold tracking-tight">
                {value}
            </p>
            <p className="mt-1 text-sm font-medium">{label}</p>
            <p className="mt-2 text-xs text-muted-foreground">{hint}</p>
        </article>
    );
}

function CompanyDashboard({ props }: { props: Props }) {
    const statCards: Parameters<typeof StatCard>[0][] = [];
    if (props.stats?.employees != null)
        statCards.push({
            label: 'Active employees',
            value: props.stats.employees,
            hint: 'Current workforce',
            icon: Users,
            tone: 'violet',
        });
    if (props.stats?.presentToday != null)
        statCards.push({
            label: 'Present today',
            value: props.stats.presentToday,
            hint: 'Checked in or recorded',
            icon: UserRoundCheck,
            tone: 'emerald',
        });
    if (props.stats?.absentToday != null)
        statCards.push({
            label: 'Absent today',
            value: props.stats.absentToday,
            hint: 'Marked absent',
            icon: XCircle,
            tone: 'rose',
        });
    if (props.stats?.onLeaveToday != null)
        statCards.push({
            label: 'On approved leave',
            value: props.stats.onLeaveToday,
            hint: 'Away today',
            icon: CalendarCheck2,
            tone: 'amber',
        });
    if (props.stats?.pendingLeaves != null)
        statCards.push({
            label: 'Pending leave requests',
            value: props.stats.pendingLeaves,
            hint: 'Awaiting a decision',
            icon: CalendarClock,
            tone: 'blue',
        });
    if (props.stats?.enquiries != null)
        statCards.push({
            label: 'New enquiries',
            value: props.stats.enquiries,
            hint: 'Needs a first response',
            icon: CircleHelp,
            tone: 'cyan',
        });
    const maxPayroll = Math.max(
        1,
        ...(props.payrollOverview ?? []).map((month) => month.total),
    );

    return (
        <>
            <Head title="Company dashboard" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:gap-8 md:p-8">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="text-sm text-muted-foreground">
                            {props.todayLabel}
                        </p>
                        <h1 className="mt-2 text-3xl font-semibold tracking-tight">
                            Good to see you, {props.greetingName}
                        </h1>
                        <p className="mt-2 text-sm text-muted-foreground">
                            Here’s what is happening across Strix Dev.
                        </p>
                    </div>
                    <Link
                        href="/"
                        className="inline-flex w-fit items-center gap-2 rounded-xl border border-sidebar-border bg-card px-4 py-2.5 text-sm font-medium transition hover:bg-muted"
                    >
                        View company website <ArrowUpRight size={15} />
                    </Link>
                </div>

                {props.stats?.payrollThisMonth != null && (
                    <div className="flex flex-col gap-4 rounded-2xl border border-cyan-200/15 bg-gradient-to-r from-cyan-200/[0.08] to-violet-200/[0.06] p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                        <div className="flex items-center gap-4">
                            <span className="grid size-11 place-items-center rounded-xl border border-cyan-100/15 bg-cyan-100/[0.08] text-cyan-100">
                                <Banknote size={19} />
                            </span>
                            <div>
                                <p className="text-sm font-medium">
                                    Approved payroll this month
                                </p>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    Total payable from approved payroll runs
                                </p>
                            </div>
                        </div>
                        <p className="text-2xl font-semibold tracking-tight">
                            {inr.format(props.stats.payrollThisMonth)}
                        </p>
                    </div>
                )}

                {statCards.length > 0 ? (
                    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                        {statCards.map((card) => (
                            <StatCard key={card.label} {...card} />
                        ))}
                    </section>
                ) : (
                    <div className="rounded-2xl border border-sidebar-border bg-card p-6 text-sm text-muted-foreground">
                        Your account is signed in, but it does not have access
                        to company reporting. Contact an administrator if you
                        need additional access.
                    </div>
                )}

                {props.attendanceOverview?.length || props.canViewPayroll ? (
                    <section className="grid gap-4 xl:grid-cols-2">
                        {props.attendanceOverview && (
                            <article className="rounded-2xl border border-sidebar-border bg-card p-5 sm:p-6">
                                <div className="flex items-start justify-between gap-4">
                                    <div>
                                        <h2 className="font-semibold">
                                            Attendance overview
                                        </h2>
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            Daily records for the last seven
                                            days
                                        </p>
                                    </div>
                                    <span className="grid size-9 place-items-center rounded-xl border border-sidebar-border text-muted-foreground">
                                        <Activity size={16} />
                                    </span>
                                </div>
                                <div className="mt-7 flex flex-wrap gap-x-4 gap-y-2 text-[10px] text-muted-foreground">
                                    <span className="inline-flex items-center gap-1.5">
                                        <i className="size-2 rounded-sm bg-emerald-400" />
                                        Present
                                    </span>
                                    <span className="inline-flex items-center gap-1.5">
                                        <i className="size-2 rounded-sm bg-rose-400" />
                                        Absent
                                    </span>
                                    <span className="inline-flex items-center gap-1.5">
                                        <i className="size-2 rounded-sm bg-amber-300" />
                                        Leave
                                    </span>
                                </div>
                                <div className="mt-5 space-y-4">
                                    {props.attendanceOverview.map((day) => {
                                        const total = Math.max(
                                            1,
                                            day.present +
                                                day.absent +
                                                day.onLeave,
                                        );
                                        return (
                                            <div
                                                key={day.date}
                                                className="grid grid-cols-[42px_1fr_80px] items-center gap-3"
                                            >
                                                <span className="text-xs text-muted-foreground">
                                                    {day.label}
                                                </span>
                                                <div className="flex h-2.5 overflow-hidden rounded-full bg-muted">
                                                    <span
                                                        className="bg-emerald-400"
                                                        style={{
                                                            width: `${(day.present / total) * 100}%`,
                                                        }}
                                                    />
                                                    <span
                                                        className="bg-rose-400"
                                                        style={{
                                                            width: `${(day.absent / total) * 100}%`,
                                                        }}
                                                    />
                                                    <span
                                                        className="bg-amber-300"
                                                        style={{
                                                            width: `${(day.onLeave / total) * 100}%`,
                                                        }}
                                                    />
                                                </div>
                                                <span className="text-right text-[10px] text-muted-foreground">
                                                    {day.present} / {day.absent}{' '}
                                                    / {day.onLeave}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                                <p className="mt-4 text-right text-[10px] text-muted-foreground">
                                    Present / absent / leave
                                </p>
                            </article>
                        )}

                        {props.canViewPayroll && (
                            <article className="rounded-2xl border border-sidebar-border bg-card p-5 sm:p-6">
                                <div className="flex items-start justify-between gap-4">
                                    <div>
                                        <h2 className="font-semibold">
                                            Monthly salary overview
                                        </h2>
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            Approved payroll totals for the last
                                            six months
                                        </p>
                                    </div>
                                    <span className="grid size-9 place-items-center rounded-xl border border-sidebar-border text-muted-foreground">
                                        <Wallet size={16} />
                                    </span>
                                </div>
                                <div className="mt-7 flex h-44 items-end gap-3 border-b border-sidebar-border px-2">
                                    {(props.payrollOverview ?? []).map(
                                        (month) => {
                                            const height =
                                                month.total === 0
                                                    ? 3
                                                    : Math.max(
                                                          9,
                                                          (month.total /
                                                              maxPayroll) *
                                                              100,
                                                      );
                                            return (
                                                <div
                                                    key={month.label}
                                                    className="group flex h-full flex-1 flex-col items-center justify-end gap-2"
                                                >
                                                    <div
                                                        className="relative w-full max-w-12 rounded-t-md bg-gradient-to-t from-violet-500/75 to-cyan-300/80 transition group-hover:brightness-125"
                                                        style={{
                                                            height: `${height}%`,
                                                        }}
                                                        title={`${month.label}: ${inr.format(month.total)}`}
                                                    />
                                                    <span className="pb-2 text-[10px] text-muted-foreground">
                                                        {month.label}
                                                    </span>
                                                </div>
                                            );
                                        },
                                    )}
                                </div>
                                <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                                    <span>Approved payable</span>
                                    <span className="font-medium text-foreground">
                                        {inr.format(
                                            (props.payrollOverview ?? []).at(-1)
                                                ?.total ?? 0,
                                        )}
                                    </span>
                                </div>
                            </article>
                        )}
                    </section>
                ) : null}

                {props.recentActivity && (
                    <section className="rounded-2xl border border-sidebar-border bg-card p-5 sm:p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="font-semibold">
                                    Recent activity
                                </h2>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    Recent administrative actions
                                </p>
                            </div>
                            <FileClock
                                size={17}
                                className="text-muted-foreground"
                            />
                        </div>
                        {props.recentActivity.length ? (
                            <div className="mt-5 divide-y divide-sidebar-border">
                                {props.recentActivity.map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex items-center justify-between gap-4 py-3"
                                    >
                                        <div>
                                            <p className="text-sm">
                                                {item.action.replaceAll(
                                                    '_',
                                                    ' ',
                                                )}
                                            </p>
                                            <p className="mt-1 text-xs text-muted-foreground">
                                                {item.actor?.name ?? 'System'}
                                            </p>
                                        </div>
                                        <time className="shrink-0 text-xs text-muted-foreground">
                                            {new Date(
                                                item.created_at,
                                            ).toLocaleDateString()}
                                        </time>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="mt-5 rounded-xl border border-dashed border-sidebar-border px-4 py-8 text-center text-sm text-muted-foreground">
                                Activity will appear here as the team starts
                                using the system.
                            </div>
                        )}
                    </section>
                )}
            </div>
        </>
    );
}

function EmployeeDashboard({ props }: { props: Props }) {
    const employee = props.employee;
    const balances = props.leaveBalances ?? [];
    const remainingDays = balances.reduce(
        (total, balance) =>
            total + Number(balance.entitled_days) - Number(balance.used_days),
        0,
    );
    const payroll = props.latestPayrollItem;

    return (
        <>
            <Head title="My dashboard" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:gap-8 md:p-8">
                <div className="flex flex-col gap-4 rounded-2xl border border-sidebar-border bg-gradient-to-r from-violet-500/[0.09] via-card to-cyan-300/[0.05] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
                    <div>
                        <p className="text-sm text-muted-foreground">
                            Your employee dashboard
                        </p>
                        <h1 className="mt-2 text-3xl font-semibold tracking-tight">
                            Welcome, {employee?.name ?? 'to Strix Dev'}
                        </h1>
                        <p className="mt-2 text-sm text-muted-foreground">
                            {employee
                                ? [employee.designation, employee.department]
                                      .filter(Boolean)
                                      .join(' · ') ||
                                  `Employee ${employee.employeeCode}`
                                : 'Your account is not linked to an employee profile yet.'}
                        </p>
                    </div>
                    <div className="grid size-14 place-items-center rounded-2xl border border-cyan-200/15 bg-cyan-200/[0.08] text-cyan-100">
                        <Users size={23} />
                    </div>
                </div>

                {employee ? (
                    <>
                        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                            <StatCard
                                label="Today’s attendance"
                                value={
                                    props.todayAttendance?.status?.replaceAll(
                                        '-',
                                        ' ',
                                    ) ?? 'Not recorded'
                                }
                                hint={
                                    props.todayAttendance?.check_in_at
                                        ? `Checked in ${new Date(props.todayAttendance.check_in_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                                        : 'No check-in recorded yet'
                                }
                                icon={Clock3}
                                tone="cyan"
                            />
                            <StatCard
                                label="Present days this month"
                                value={
                                    props.attendanceThisMonth?.presentDays ?? 0
                                }
                                hint="Based on recorded attendance"
                                icon={CalendarCheck2}
                                tone="emerald"
                            />
                            <StatCard
                                label="Leave remaining"
                                value={remainingDays.toFixed(1)}
                                hint="Across your current leave balances"
                                icon={CalendarDays}
                                tone="violet"
                            />
                            <StatCard
                                label="Latest approved pay"
                                value={
                                    payroll
                                        ? inr.format(
                                              Number(payroll.final_payable),
                                          )
                                        : '—'
                                }
                                hint={
                                    payroll
                                        ? new Date(
                                              payroll.payroll.period_start,
                                          ).toLocaleDateString(undefined, {
                                              month: 'long',
                                              year: 'numeric',
                                          })
                                        : 'No approved payroll available'
                                }
                                icon={Wallet}
                                tone="amber"
                            />
                        </section>

                        {payroll && (
                            <a
                                href={`/payroll-items/${payroll.id}/payslip`}
                                className="inline-flex w-fit items-center gap-2 rounded-xl border border-sidebar-border px-4 py-2.5 text-sm font-medium hover:bg-muted"
                            >
                                <Wallet size={15} /> Download latest payslip
                            </a>
                        )}

                        <section className="grid gap-4 xl:grid-cols-2">
                            <article className="rounded-2xl border border-sidebar-border bg-card p-5 sm:p-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h2 className="font-semibold">
                                            Leave balance
                                        </h2>
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            Current year entitlements
                                        </p>
                                    </div>
                                    <CalendarDays
                                        size={17}
                                        className="text-muted-foreground"
                                    />
                                </div>
                                {balances.length ? (
                                    <div className="mt-5 space-y-4">
                                        {balances.map((balance) => {
                                            const entitled = Number(
                                                balance.entitled_days,
                                            );
                                            const used = Number(
                                                balance.used_days,
                                            );
                                            const percentage =
                                                entitled > 0
                                                    ? Math.min(
                                                          100,
                                                          (used / entitled) *
                                                              100,
                                                      )
                                                    : 0;
                                            return (
                                                <div key={balance.id}>
                                                    <div className="mb-2 flex justify-between gap-4 text-sm">
                                                        <span>
                                                            {
                                                                balance
                                                                    .leave_type
                                                                    .name
                                                            }
                                                        </span>
                                                        <span className="text-muted-foreground">
                                                            {(
                                                                entitled - used
                                                            ).toFixed(1)}{' '}
                                                            days left
                                                        </span>
                                                    </div>
                                                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                                                        <div
                                                            className="h-full rounded-full bg-gradient-to-r from-cyan-300 to-violet-400"
                                                            style={{
                                                                width: `${percentage}%`,
                                                            }}
                                                        />
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <div className="mt-5 rounded-xl border border-dashed border-sidebar-border px-4 py-8 text-center text-sm text-muted-foreground">
                                        Your leave balance will appear once HR
                                        sets your annual entitlement.
                                    </div>
                                )}
                            </article>
                            <article className="rounded-2xl border border-sidebar-border bg-card p-5 sm:p-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h2 className="font-semibold">
                                            Recent leave requests
                                        </h2>
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            Your latest applications and their
                                            status
                                        </p>
                                    </div>
                                    <CalendarClock
                                        size={17}
                                        className="text-muted-foreground"
                                    />
                                </div>
                                {(props.recentLeaves ?? []).length ? (
                                    <div className="mt-4 divide-y divide-sidebar-border">
                                        {props.recentLeaves?.map((leave) => (
                                            <div
                                                key={leave.id}
                                                className="flex items-center justify-between gap-4 py-3"
                                            >
                                                <div>
                                                    <p className="text-sm font-medium">
                                                        {leave.leave_type.name}
                                                    </p>
                                                    <p className="mt-1 text-xs text-muted-foreground">
                                                        {new Date(
                                                            leave.starts_on,
                                                        ).toLocaleDateString()}{' '}
                                                        –{' '}
                                                        {new Date(
                                                            leave.ends_on,
                                                        ).toLocaleDateString()}{' '}
                                                        · {leave.requested_days}{' '}
                                                        days
                                                    </p>
                                                </div>
                                                <span
                                                    className={`rounded-full px-2.5 py-1 text-[10px] font-medium capitalize ${leave.status === 'approved' ? 'bg-emerald-400/10 text-emerald-300' : leave.status === 'rejected' ? 'bg-rose-400/10 text-rose-300' : 'bg-amber-300/10 text-amber-200'}`}
                                                >
                                                    {leave.status}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="mt-5 rounded-xl border border-dashed border-sidebar-border px-4 py-8 text-center text-sm text-muted-foreground">
                                        You don’t have any leave requests yet.
                                    </div>
                                )}
                            </article>
                        </section>

                        <section className="rounded-2xl border border-sidebar-border bg-card p-5 sm:p-6">
                            <div className="flex items-center gap-3">
                                <span className="grid size-9 place-items-center rounded-xl bg-violet-300/10 text-violet-200">
                                    <ArrowDownRight size={17} />
                                </span>
                                <div>
                                    <h2 className="font-semibold">
                                        Your information stays private
                                    </h2>
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        This dashboard only loads attendance,
                                        leave, and payroll records linked to
                                        your employee profile.
                                    </p>
                                </div>
                            </div>
                        </section>
                    </>
                ) : (
                    <div className="rounded-2xl border border-sidebar-border bg-card p-6 text-sm text-muted-foreground">
                        Please contact HR to link your account to an employee
                        profile. Your access remains limited until then.
                    </div>
                )}
            </div>
        </>
    );
}

export default function Dashboard(props: Props) {
    return props.mode === 'employee' ? (
        <EmployeeDashboard props={props} />
    ) : (
        <CompanyDashboard props={props} />
    );
}

Dashboard.layout = {
    breadcrumbs: [{ title: 'Dashboard', href: dashboard() }],
};
