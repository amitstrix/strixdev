<?php

namespace App\Http\Requests;

use App\Models\Employee;
use Illuminate\Foundation\Http\FormRequest;

class UpdateEmployeeBankDetailsRequest extends FormRequest
{
    public function authorize(): bool
    {
        $employee = $this->route('employee');

        return $employee instanceof Employee && ($this->user()?->can('updateBankDetails', $employee) ?? false);
    }

    /** @return array<string, array<int, mixed>> */
    public function rules(): array
    {
        return [
            'account_holder' => ['required', 'string', 'max:160'],
            'bank_name' => ['required', 'string', 'max:160'],
            'account_number' => ['required', 'string', 'max:64'],
            'ifsc_code' => ['required', 'string', 'regex:/^[A-Z]{4}0[A-Z0-9]{6}$/i'],
            'branch_name' => ['nullable', 'string', 'max:160'],
        ];
    }
}
