<?php

namespace App\Services;

use App\Models\Attendance;
use App\Models\Employee;
use App\Models\LeaveApplication;
use App\Models\PayrollPolicy;
use App\Models\SalaryStructure;
use Carbon\CarbonImmutable;
use Carbon\CarbonPeriod;

class PayrollCalculator
{
    /** @return array<string, int|float|string|array<string, mixed>> */
    public function calculate(Employee $employee, CarbonImmutable $start, CarbonImmutable $end, PayrollPolicy $policy): array
    {
        $structure = SalaryStructure::query()->where('employee_id', $employee->id)
            ->whereDate('effective_from', '<=', $end)
            ->where(fn ($query) => $query->whereNull('effective_to')->orWhereDate('effective_to', '>=', $start))
            ->orderByDesc('effective_from')->first();
        if (! $structure) {
            return [];
        }

        $rules = $policy->rules;
        $attendance = Attendance::query()->where('employee_id', $employee->id)->whereBetween('work_date', [$start, $end])->get()->keyBy(fn (Attendance $row) => $row->work_date->toDateString());
        $leaves = LeaveApplication::query()->with('leaveType:id,is_paid')->where('employee_id', $employee->id)->where('status', 'approved')
            ->whereDate('starts_on', '<=', $end)->whereDate('ends_on', '>=', $start)->get();
        $counts = ['present' => 0.0, 'absent' => 0.0, 'paid_leave' => 0.0, 'unpaid_leave' => 0.0, 'half_day' => 0.0, 'overtime_minutes' => 0];
        $workingDays = 0;
        $workingDaysPerWeek = (int) ($rules['working_days_per_week'] ?? 5);

        foreach (CarbonPeriod::create($start, $end) as $date) {
            if (($workingDaysPerWeek === 5 && $date->isWeekend()) || ($workingDaysPerWeek === 6 && $date->isSunday())) {
                continue;
            }
            $workingDays++;
            $key = $date->toDateString();
            $row = $attendance->get($key);
            $leave = $leaves->first(fn (LeaveApplication $item) => $date->betweenIncluded($item->starts_on, $item->ends_on));
            if ($leave) {
                $counts[$leave->leaveType->is_paid ? 'paid_leave' : 'unpaid_leave']++;
            } elseif ($row?->status === 'on-leave') {
                $counts['unpaid_leave']++;
            } elseif ($row?->status === 'half-day') {
                $counts['half_day']++;
            } elseif (in_array($row?->status, ['present', 'late'], true)) {
                $counts['present']++;
            } elseif ($row?->status === 'absent' || (($rules['missing_attendance_as_absent'] ?? false) && ! $row)) {
                $counts['absent']++;
            }
            if ($row?->working_minutes && ($rules['overtime_rate_per_hour'] ?? 0) > 0) {
                $counts['overtime_minutes'] += max(0, $row->working_minutes - (int) ($rules['standard_daily_minutes'] ?? 540));
            }
        }

        $workingDays = (int) ($rules['working_days_override'] ?? 0) > 0 ? (int) $rules['working_days_override'] : $workingDays;
        $absenceRate = (float) ($rules['absence_deduction_fraction'] ?? 1);
        $unpaidRate = (float) ($rules['unpaid_leave_deduction_fraction'] ?? 1);
        $halfDayRate = (float) ($rules['half_day_deduction_fraction'] ?? 0.5);
        $deductedDays = ($counts['absent'] * $absenceRate) + ($counts['unpaid_leave'] * $unpaidRate) + ($counts['half_day'] * $halfDayRate);
        $basic = (float) $structure->monthly_basic;
        $periodBasic = $workingDays > 0 ? round($basic * max(0, $workingDays - $deductedDays) / $workingDays, 2) : 0.0;
        $allowances = collect($structure->recurring_allowances ?? [])->sum(fn (array $item): float => (float) ($item['amount'] ?? 0));
        $recurringDeductions = collect($structure->recurring_deductions ?? [])->sum(fn (array $item): float => (float) ($item['amount'] ?? 0));
        $absenceDeduction = round($basic * $deductedDays / max(1, $workingDays), 2);
        $overtime = round(($counts['overtime_minutes'] / 60) * (float) ($rules['overtime_rate_per_hour'] ?? 0), 2);

        return [
            'working_days' => $workingDays,
            'present_days' => $counts['present'],
            'absent_days' => $counts['absent'],
            'paid_leave_days' => $counts['paid_leave'],
            'unpaid_leave_days' => $counts['unpaid_leave'],
            'half_days' => $counts['half_day'],
            'basic_amount' => $basic,
            'allowances' => $allowances,
            'overtime_amount' => $overtime,
            'bonuses' => 0.0,
            'deductions' => $recurringDeductions + $absenceDeduction,
            'advance_deduction' => 0.0,
            'final_payable' => max(0, round($basic + $allowances + $overtime - $recurringDeductions - $absenceDeduction, 2)),
            'currency' => $structure->currency,
            'calculation_snapshot' => [
                'monthly_basic' => $basic,
                'period_basic' => $periodBasic,
                'absence_deduction' => $absenceDeduction,
                'recurring_deductions' => $recurringDeductions,
                'overtime_minutes' => $counts['overtime_minutes'],
                'rules' => $rules,
            ],
        ];
    }
}
