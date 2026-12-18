<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreEmployeeDocumentRequest;
use App\Http\Requests\StoreEmployeeRequest;
use App\Http\Requests\UpdateEmployeeBankDetailsRequest;
use App\Http\Requests\UpdateEmployeeRequest;
use App\Models\ActivityLog;
use App\Models\Department;
use App\Models\Designation;
use App\Models\Employee;
use App\Models\EmployeeDocument;
use App\Models\Role;
use App\Models\User;
use App\Notifications\QueuedPasswordReset;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response as InertiaResponse;
use Symfony\Component\HttpFoundation\StreamedResponse;

class EmployeeController extends Controller
{
    public function index(Request $request): InertiaResponse
    {
        $this->authorize('viewAny', Employee::class);
        $search = trim((string) $request->query('search', ''));
        $status = $request->query('status');
        $departmentId = $request->query('department_id');

        $employees = Employee::query()
            ->with(['department:id,name', 'designation:id,name'])
            ->when($search !== '', function ($query) use ($search): void {
                $query->where(function ($query) use ($search): void {
                    $query->where('full_name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%")
                        ->orWhere('employee_code', 'like', "%{$search}%");
                });
            })
            ->when(in_array($status, ['active', 'inactive', 'leave', 'terminated'], true), fn ($query) => $query->where('employment_status', $status))
            ->when($departmentId && ctype_digit((string) $departmentId), fn ($query) => $query->where('department_id', $departmentId))
            ->orderBy('full_name')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('admin/employees/index', [
            'employees' => $employees,
            'departments' => Department::query()->orderBy('name')->get(['id', 'name']),
            'filters' => ['search' => $search, 'status' => $status, 'department_id' => $departmentId],
            'canCreate' => $request->user()->can('create', Employee::class),
        ]);
    }

    public function create(): InertiaResponse
    {
        $this->authorize('create', Employee::class);

        return Inertia::render('admin/employees/create', $this->formOptions());
    }

    public function store(StoreEmployeeRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $createAccount = (bool) ($data['create_account'] ?? false);
        $photo = $data['profile_photo'] ?? null;
        unset($data['create_account'], $data['profile_photo']);

        [$employee, $invitedUser] = DB::transaction(function () use ($data, $createAccount): array {
            $employee = Employee::create([
                ...$data,
                'employee_code' => 'PENDING-'.Str::ulid(),
            ]);
            $employee->update([
                'employee_code' => 'STRX-'.now()->format('Y').'-'.str_pad((string) $employee->id, 6, '0', STR_PAD_LEFT),
            ]);

            $user = null;
            if ($createAccount) {
                $user = User::create([
                    'name' => $employee->full_name,
                    'email' => $employee->email,
                    'password' => Str::password(64),
                    'email_verified_at' => null,
                    'is_active' => $employee->employment_status !== 'inactive' && $employee->employment_status !== 'terminated',
                ]);
                $role = Role::firstOrCreate(['slug' => 'employee'], ['name' => 'Employee']);
                $user->roles()->syncWithoutDetaching([$role->id]);
                $employee->user()->associate($user);
                $employee->save();
            }

            return [$employee, $user];
        });

        if ($photo instanceof UploadedFile) {
            $employee->update(['profile_photo_path' => $photo->storePublicly('employee-profiles', 'public')]);
        }

        if ($invitedUser) {
            $token = Password::broker()->createToken($invitedUser);
            $invitedUser->notify(new QueuedPasswordReset($token));
            $invitedUser->sendEmailVerificationNotification();
        }

        $this->logActivity($request, 'employee.created', $employee, null, $employee->only(['employee_code', 'full_name', 'department_id', 'designation_id', 'employment_status']));

        return to_route('admin.employees.show', $employee)->with('success', 'Employee profile created successfully.');
    }

    public function show(Request $request, Employee $employee): InertiaResponse
    {
        $this->authorize('view', $employee);
        $employee->load([
            'department:id,name',
            'designation:id,name',
            'user:id,name,email,is_active',
            'documents' => fn ($query) => $query->select(['id', 'employee_id', 'uploaded_by', 'document_type', 'original_name', 'mime_type', 'size_bytes', 'created_at'])->with('uploader:id,name')->latest(),
        ]);
        $canViewBankDetails = $request->user()->can('viewBankDetails', $employee);

        return Inertia::render('admin/employees/show', [
            'employee' => [
                'id' => $employee->id,
                'employee_code' => $employee->employee_code,
                'full_name' => $employee->full_name,
                'email' => $employee->email,
                'phone' => $employee->phone,
                'address' => $employee->address,
                'profile_photo_path' => $employee->profile_photo_path,
                'joining_date' => $employee->joining_date->toDateString(),
                'employment_status' => $employee->employment_status,
                'emergency_contact_name' => $employee->emergency_contact_name,
                'emergency_contact_phone' => $employee->emergency_contact_phone,
                'department' => $employee->department?->name,
                'designation' => $employee->designation?->name,
                'user' => $employee->user ? ['email' => $employee->user->email, 'is_active' => $employee->user->is_active] : null,
            ],
            'documents' => $employee->documents,
            'canEdit' => $request->user()->can('update', $employee),
            'canViewBankDetails' => $canViewBankDetails,
            'bankDetails' => $canViewBankDetails ? $employee->bank_details : null,
        ]);
    }

    public function edit(Employee $employee): InertiaResponse
    {
        $this->authorize('update', $employee);

        return Inertia::render('admin/employees/edit', [
            ...$this->formOptions(),
            'employee' => [
                'id' => $employee->id,
                'employee_code' => $employee->employee_code,
                'full_name' => $employee->full_name,
                'email' => $employee->email,
                'phone' => $employee->phone,
                'address' => $employee->address,
                'department_id' => $employee->department_id,
                'designation_id' => $employee->designation_id,
                'joining_date' => $employee->joining_date->toDateString(),
                'employment_status' => $employee->employment_status,
                'emergency_contact_name' => $employee->emergency_contact_name,
                'emergency_contact_phone' => $employee->emergency_contact_phone,
                'profile_photo_path' => $employee->profile_photo_path,
            ],
        ]);
    }

    public function update(UpdateEmployeeRequest $request, Employee $employee): RedirectResponse
    {
        $before = $employee->only(['full_name', 'email', 'phone', 'department_id', 'designation_id', 'employment_status']);
        $data = $request->validated();
        $photo = $data['profile_photo'] ?? null;
        unset($data['profile_photo']);

        DB::transaction(function () use ($data, $employee): void {
            $employee->update($data);

            if ($employee->user) {
                $employee->user->update([
                    'name' => $employee->full_name,
                    'email' => $employee->email,
                    'is_active' => ! in_array($employee->employment_status, ['inactive', 'terminated'], true),
                ]);
            }
        });

        if ($photo instanceof UploadedFile) {
            if ($employee->profile_photo_path) {
                Storage::disk('public')->delete($employee->profile_photo_path);
            }

            $employee->update(['profile_photo_path' => $photo->storePublicly('employee-profiles', 'public')]);
        }

        $this->logActivity($request, 'employee.updated', $employee, $before, $employee->only(['full_name', 'email', 'phone', 'department_id', 'designation_id', 'employment_status']));

        return to_route('admin.employees.show', $employee)->with('success', 'Employee profile updated successfully.');
    }

    public function destroy(Request $request, Employee $employee): RedirectResponse
    {
        $this->authorize('delete', $employee);
        $before = $employee->only(['employee_code', 'full_name', 'employment_status']);

        DB::transaction(function () use ($employee): void {
            $employee->update(['employment_status' => 'terminated']);
            $employee->user?->update(['is_active' => false]);
            $employee->delete();
        });

        $this->logActivity($request, 'employee.deactivated', $employee, $before, ['employment_status' => 'terminated']);

        return to_route('admin.employees.index')->with('success', 'Employee deactivated and login access disabled.');
    }

    public function updateBankDetails(UpdateEmployeeBankDetailsRequest $request, Employee $employee): RedirectResponse
    {
        $employee->update(['bank_details' => $request->validated()]);

        $this->logActivity($request, 'employee.bank_details_updated', $employee, null, ['bank_details' => '[encrypted]']);

        return back()->with('success', 'Bank details updated securely.');
    }

    public function storeDocument(StoreEmployeeDocumentRequest $request, Employee $employee): RedirectResponse
    {
        $file = $request->file('document');
        $path = $file->store('employee-documents/'.$employee->employee_code, 'local');

        $document = $employee->documents()->create([
            'uploaded_by' => $request->user()->id,
            'document_type' => $request->validated('document_type'),
            'original_name' => basename($file->getClientOriginalName()),
            'storage_path' => $path,
            'mime_type' => $file->getMimeType(),
            'size_bytes' => $file->getSize(),
        ]);

        $this->logActivity($request, 'employee.document_uploaded', $document, null, ['document_type' => $document->document_type]);

        return back()->with('success', 'Private employee document uploaded.');
    }

    public function downloadDocument(Employee $employee, EmployeeDocument $document): StreamedResponse
    {
        abort_unless($document->employee_id === $employee->id, 404);
        $this->authorize('viewDocument', $document);

        return Storage::disk('local')->download($document->storage_path, $document->original_name);
    }

    public function destroyDocument(Request $request, Employee $employee, EmployeeDocument $document): RedirectResponse
    {
        abort_unless($document->employee_id === $employee->id, 404);
        $this->authorize('update', $employee);
        Storage::disk('local')->delete($document->storage_path);
        $document->delete();

        $this->logActivity($request, 'employee.document_deleted', $document, ['document_type' => $document->document_type], null);

        return back()->with('success', 'Employee document deleted.');
    }

    /** @return array<string, mixed> */
    private function formOptions(): array
    {
        return [
            'departments' => Department::query()->where('is_active', true)->orderBy('name')->get(['id', 'name']),
            'designations' => Designation::query()->where('is_active', true)->orderBy('name')->get(['id', 'department_id', 'name']),
        ];
    }

    /** @param array<string, mixed>|null $before
     * @param  array<string, mixed>|null  $after
     */
    private function logActivity(Request $request, string $action, Employee|EmployeeDocument $subject, ?array $before, ?array $after): void
    {
        $log = ActivityLog::create([
            'actor_id' => $request->user()->id,
            'action' => $action,
            'before_changes' => $before,
            'after_changes' => $after,
            'ip_address' => $request->ip(),
        ]);
        $log->subject()->associate($subject);
        $log->save();
    }
}
