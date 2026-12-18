<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\Attendance;
use App\Models\Employee;
use App\Models\LeaveApplication;
use App\Models\Payroll;
use App\Models\PayrollItem;
use App\Models\User;
use App\Models\WebsiteEnquiry;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user instanceof User, 403);
        $employee = $user->employee;
        $canManageEmployees = $user->hasPermissionTo('manage-employees');
        $canManageAttendance = $user->hasPermissionTo('manage-attendance');
        $canManageLeaves = $user->hasPermissionTo('manage-leaves');
        $canManageEnquiries = $user->hasPermissionTo('manage-enquiries');
        $canViewReports = $user->hasPermissionTo('view-reports');
        $canViewPayroll = $user->hasPermissionTo('view-payroll') || $user->hasPermissionTo('manage-payroll');

        if (! ($canManageEmployees || $canManageAttendance || $canManageLeaves || $canManageEnquiries || $canViewReports || $canViewPayroll)) {
            return Inertia::render('dashboard', [
                'mode' => 'employee',
                'employee' => $employee ? [
                    'name' => $employee->full_name,
                    'employeeCode' => $employee->employee_code,
                    'designation' => $employee->designation?->name,
                    'department' => $employee->department?->name,
                ] : null,
                'todayAttendance' => $employee?->attendances()->whereDate('work_date', today())->first(),
                'attendanceThisMonth' => $employee ? [
                    'presentDays' => $employee->attendances()->whereBetween('work_date', [now()->startOfMonth(), now()->endOfMonth()])->whereIn('status', ['present', 'late', 'half-day'])->count(),
                    'leaveDays' => $employee->leaveApplications()->where('status', 'approved')->whereBetween('starts_on', [now()->startOfMonth(), now()->endOfMonth()])->sum('requested_days'),
                ] : null,
                'leaveBalances' => $employee?->leaveBalances()->with('leaveType:id,name')->where('year', now()->year)->get(),
                'recentLeaves' => $employee?->leaveApplications()->with('leaveType:id,name')->latest()->limit(5)->get([
                    'id', 'leave_type_id', 'starts_on', 'ends_on', 'requested_days', 'status',
                ]),
                'latestPayrollItem' => $employee ? PayrollItem::query()
                    ->with('payroll:id,period_start,period_end,status')
                    ->where('employee_id', $employee->id)
                    ->whereHas('payroll', fn ($query) => $query->where('status', 'approved'))
                    ->latest('created_at')
                    ->first(['id', 'payroll_id', 'employee_id', 'final_payable', 'currency']) : null,
            ]);
        }

        $today = CarbonImmutable::today();
        $monthStart = $today->startOfMonth();

        $activeEmployeeQuery = Employee::query()->where('employment_status', 'active');
        $attendanceToday = Attendance::query()->whereDate('work_date', $today);
        $approvedLeaveToday = LeaveApplication::query()
            ->where('status', 'approved')
            ->whereDate('starts_on', '<=', $today)
            ->whereDate('ends_on', '>=', $today);

        $stats = [
            'employees' => $canManageEmployees || $canViewReports ? (clone $activeEmployeeQuery)->count() : null,
            'presentToday' => $canManageAttendance || $canViewReports
                ? (clone $attendanceToday)->whereIn('status', ['present', 'late', 'half-day'])->count()
                : null,
            'absentToday' => $canManageAttendance || $canViewReports
                ? (clone $attendanceToday)->where('status', 'absent')->count()
                : null,
            'onLeaveToday' => $canManageLeaves || $canViewReports
                ? (clone $approvedLeaveToday)->distinct('employee_id')->count('employee_id')
                : null,
            'pendingLeaves' => $canManageLeaves || $canViewReports
                ? LeaveApplication::query()->where('status', 'pending')->count()
                : null,
            'enquiries' => $canManageEnquiries || $canViewReports
                ? WebsiteEnquiry::query()->where('status', 'new')->count()
                : null,
            'payrollThisMonth' => $canViewPayroll
                ? (float) PayrollItem::query()->whereHas('payroll', fn ($query) => $query->where('status', 'approved')->whereDate('period_start', '>=', $monthStart)->whereDate('period_start', '<=', $today))->sum('final_payable')
                : null,
        ];

        $attendanceOverview = [];
        if ($canManageAttendance || $canViewReports) {
            $from = $today->subDays(6);
            $counts = Attendance::query()
                ->whereBetween('work_date', [$from, $today])
                ->selectRaw('work_date, status, COUNT(*) as total')
                ->groupBy('work_date', 'status')
                ->get()
                ->groupBy(fn ($row) => CarbonImmutable::parse($row->work_date)->toDateString());

            for ($date = $from; $date <= $today; $date = $date->addDay()) {
                $rows = $counts->get($date->toDateString(), collect());
                $attendanceOverview[] = [
                    'label' => $date->format('D'),
                    'date' => $date->toDateString(),
                    'present' => (int) $rows->whereIn('status', ['present', 'late', 'half-day'])->sum('total'),
                    'absent' => (int) $rows->where('status', 'absent')->sum('total'),
                    'onLeave' => (int) $rows->where('status', 'on-leave')->sum('total'),
                ];
            }
        }

        $payrollOverview = [];
        if ($canViewPayroll) {
            $months = collect(range(5, 0))->map(fn (int $offset) => $monthStart->subMonthsNoOverflow($offset));
            $payrolls = Payroll::query()
                ->where('status', 'approved')
                ->whereBetween('period_start', [$months->last()->startOfMonth(), $monthStart->endOfMonth()])
                ->withSum('items', 'final_payable')
                ->get(['id', 'period_start'])
                ->mapWithKeys(fn (Payroll $payroll): array => [
                    $payroll->period_start->format('Y-m') => (float) $payroll->items_sum_final_payable,
                ])
                ->all();

            $payrollOverview = $months->map(fn (CarbonImmutable $month) => [
                'label' => $month->format('M'),
                'total' => $payrolls[$month->format('Y-m')] ?? 0,
            ])->values()->all();
        }

        $recentActivity = ($canManageEmployees || $canManageAttendance || $canManageLeaves || $canManageEnquiries || $canViewReports)
            ? ActivityLog::query()->with('actor:id,name')->latest()->limit(8)->get(['id', 'actor_id', 'action', 'created_at'])
            : collect();

        return Inertia::render('dashboard', [
            'mode' => 'company',
            'canManageEmployees' => $canManageEmployees,
            'canManageAttendance' => $canManageAttendance,
            'canManageLeaves' => $canManageLeaves,
            'canManageEnquiries' => $canManageEnquiries,
            'canViewPayroll' => $canViewPayroll,
            'stats' => $stats,
            'attendanceOverview' => $attendanceOverview,
            'payrollOverview' => $payrollOverview,
            'recentActivity' => $recentActivity,
            'todayLabel' => $today->format('l, F j, Y'),
            'greetingName' => $user->name,
        ]);
    }
}
