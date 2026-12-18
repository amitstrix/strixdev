<?php

namespace App\Http\Controllers;

use App\Models\Attendance;
use App\Models\AttendanceAudit;
use App\Models\Employee;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Database\QueryException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AttendanceController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user instanceof User, 403);
        $managed = $user->hasPermissionTo('manage-attendance');
        $employee = $user->employee;
        abort_unless($managed || $employee, 403);

        $date = $request->query('date', today()->toDateString());
        $from = $request->query('from', $date);
        $to = $request->query('to', $date);
        validator(['from' => $from, 'to' => $to], ['from' => ['required', 'date'], 'to' => ['required', 'date', 'after_or_equal:from']])->validate();
        $query = Attendance::query()->with('employee:id,employee_code,full_name,department_id')->with('employee.department:id,name')
            ->when(! $managed, fn ($q) => $q->where('employee_id', $employee?->id))
            ->when($managed && $request->integer('employee_id'), fn ($q) => $q->where('employee_id', $request->integer('employee_id')))
            ->whereBetween('work_date', [$from, $to])
            ->orderByDesc('work_date')->orderBy('employee_id');

        return Inertia::render('attendance/index', [
            'records' => $query->paginate(25)->withQueryString(),
            'employees' => $managed ? Employee::query()->where('employment_status', 'active')->orderBy('full_name')->get(['id', 'full_name', 'employee_code']) : [],
            'filters' => ['date' => $date, 'from' => $from, 'to' => $to, 'employee_id' => $request->query('employee_id')],
            'managed' => $managed,
            'employee' => $employee ? ['id' => $employee->id, 'name' => $employee->full_name] : null,
            'todayAttendance' => $employee?->attendances()->whereDate('work_date', today())->first(),
        ]);
    }

    public function checkIn(Request $request): RedirectResponse
    {
        $employee = $request->user()?->employee;
        abort_unless($employee instanceof Employee, 403, 'Your account is not linked to an employee profile.');
        $this->authorize('checkIn', [Attendance::class, $employee]);

        try {
            $at = CarbonImmutable::now();
            $expected = CarbonImmutable::parse(today()->toDateString().' '.config('attendance.start_time'));
            Attendance::create([
                'employee_id' => $employee->id,
                'work_date' => today(),
                'check_in_at' => $at,
                'status' => $at->gt($expected) ? 'late' : 'present',
                'is_late' => $at->gt($expected),
                'source' => 'self',
            ]);
        } catch (QueryException $exception) {
            if ($employee->attendances()->whereDate('work_date', today())->exists()) {
                return back()->withErrors(['attendance' => 'You already checked in today.']);
            }
            throw $exception;
        }

        return back()->with('success', 'Check-in recorded at '.$at->format('H:i').'.');
    }

    public function checkOut(Request $request): RedirectResponse
    {
        $employee = $request->user()?->employee;
        abort_unless($employee instanceof Employee, 403, 'Your account is not linked to an employee profile.');
        $attendance = $employee->attendances()->whereDate('work_date', today())->firstOrFail();
        $this->authorize('checkOut', $attendance);
        if (! $attendance->check_in_at || $attendance->check_out_at) {
            return back()->withErrors(['attendance' => 'Check-out requires an open check-in record.']);
        }

        $at = CarbonImmutable::now();
        $minutes = (int) $attendance->check_in_at->diffInMinutes($at);
        $expectedEnd = CarbonImmutable::parse(today()->toDateString().' '.config('attendance.end_time'));
        $attendance->update([
            'check_out_at' => $at,
            'working_minutes' => min($minutes, 65535),
            'is_early_departure' => $at->lt($expectedEnd),
        ]);

        return back()->with('success', 'Check-out recorded. Working time: '.intdiv($minutes, 60).'h '.($minutes % 60).'m.');
    }

    public function manualStore(Request $request): RedirectResponse
    {
        abort_unless($request->user()?->hasPermissionTo('manage-attendance'), 403);
        $data = $request->validate([
            'employee_id' => ['required', 'integer', 'exists:employees,id'],
            'work_date' => ['required', 'date'],
            'status' => ['required', Rule::in(['present', 'absent', 'half-day', 'late', 'on-leave'])],
            'check_in_at' => ['nullable', 'date'],
            'check_out_at' => ['nullable', 'date', 'after_or_equal:check_in_at'],
            'notes' => ['nullable', 'string', 'max:2000'],
            'reason' => ['required', 'string', 'min:5', 'max:1000'],
        ]);
        if (Attendance::query()->where('employee_id', $data['employee_id'])->whereDate('work_date', $data['work_date'])->exists()) {
            return back()->withErrors(['manual' => 'An attendance record already exists for this employee and date.']);
        }
        $in = isset($data['check_in_at']) ? CarbonImmutable::parse($data['check_in_at']) : null;
        $out = isset($data['check_out_at']) ? CarbonImmutable::parse($data['check_out_at']) : null;

        DB::transaction(function () use ($data, $in, $out, $request): void {
            $attendance = Attendance::create([
                'employee_id' => $data['employee_id'], 'work_date' => $data['work_date'],
                'status' => $data['status'], 'check_in_at' => $in, 'check_out_at' => $out,
                'working_minutes' => $in && $out ? min((int) $in->diffInMinutes($out), 65535) : null,
                'is_late' => $data['status'] === 'late', 'source' => 'manual', 'notes' => $data['notes'] ?? null,
            ]);
            AttendanceAudit::create([
                'attendance_id' => $attendance->id, 'actor_id' => $request->user()->id,
                'before_changes' => null, 'after_changes' => $attendance->only(['status', 'check_in_at', 'check_out_at', 'working_minutes', 'notes']),
                'reason' => $data['reason'],
            ]);
        });

        return back()->with('success', 'Attendance record added to the audit history.');
    }

    public function correct(Request $request, Attendance $attendance): RedirectResponse
    {
        $this->authorize('correct', $attendance);
        $data = $request->validate([
            'status' => ['required', Rule::in(['present', 'absent', 'half-day', 'late', 'on-leave'])],
            'check_in_at' => ['nullable', 'date'],
            'check_out_at' => ['nullable', 'date', 'after_or_equal:check_in_at'],
            'notes' => ['nullable', 'string', 'max:2000'],
            'reason' => ['required', 'string', 'min:5', 'max:1000'],
        ]);
        $before = $attendance->only(['status', 'check_in_at', 'check_out_at', 'working_minutes', 'is_late', 'is_early_departure', 'notes']);
        $in = isset($data['check_in_at']) ? CarbonImmutable::parse($data['check_in_at']) : null;
        $out = isset($data['check_out_at']) ? CarbonImmutable::parse($data['check_out_at']) : null;
        DB::transaction(function () use ($attendance, $data, $in, $out, $before, $request): void {
            $attendance->update([
                'status' => $data['status'],
                'check_in_at' => $in,
                'check_out_at' => $out,
                'working_minutes' => $in && $out ? min((int) $in->diffInMinutes($out), 65535) : null,
                'is_late' => $data['status'] === 'late',
                'is_early_departure' => false,
                'source' => 'manual',
                'notes' => $data['notes'] ?? null,
            ]);
            AttendanceAudit::create([
                'attendance_id' => $attendance->id,
                'actor_id' => $request->user()->id,
                'before_changes' => $before,
                'after_changes' => $attendance->only(['status', 'check_in_at', 'check_out_at', 'working_minutes', 'notes']),
                'reason' => $data['reason'],
            ]);
        });

        return back()->with('success', 'Attendance corrected and added to the audit history.');
    }

    public function export(Request $request): StreamedResponse
    {
        abort_unless($request->user()?->hasPermissionTo('manage-attendance'), 403);
        $from = $request->query('from', $request->query('date', today()->toDateString()));
        $to = $request->query('to', $from);
        validator(['from' => $from, 'to' => $to], ['from' => ['required', 'date'], 'to' => ['required', 'date', 'after_or_equal:from']])->validate();
        $records = Attendance::query()->with('employee:id,employee_code,full_name')->whereBetween('work_date', [$from, $to])->orderBy('work_date')->orderBy('employee_id')->get();

        return response()->streamDownload(function () use ($records): void {
            $stream = fopen('php://output', 'w');
            if ($stream === false) {
                throw new \RuntimeException('Unable to open the attendance export stream.');
            }
            fputcsv($stream, ['Employee ID', 'Employee', 'Date', 'Check in', 'Check out', 'Hours', 'Status', 'Source']);
            foreach ($records as $record) {
                fputcsv($stream, [$record->employee->employee_code, $record->employee->full_name, $record->work_date->toDateString(), $record->check_in_at?->format('H:i'), $record->check_out_at?->format('H:i'), $record->working_minutes === null ? '' : round($record->working_minutes / 60, 2), $record->status, $record->source]);
            }
            fclose($stream);
        }, 'attendance-'.$from.'-to-'.$to.'.csv', ['Content-Type' => 'text/csv']);
    }
}
