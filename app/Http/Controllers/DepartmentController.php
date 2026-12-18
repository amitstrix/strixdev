<?php

namespace App\Http\Controllers;

use App\Models\Department;
use App\Models\Designation;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class DepartmentController extends Controller
{
    public function index(Request $request): Response
    {
        $this->authorizeManagement($request);

        return Inertia::render('admin/departments/index', [
            'departments' => Department::query()->withCount('employees')->with('designations')->orderBy('name')->get(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $this->authorizeManagement($request);
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120', 'unique:departments,name'],
            'description' => ['nullable', 'string', 'max:1000'],
        ]);
        Department::create($data);

        return back()->with('success', 'Department created.');
    }

    public function update(Request $request, Department $department): RedirectResponse
    {
        $this->authorizeManagement($request);
        $department->update($request->validate([
            'name' => ['required', 'string', 'max:120', Rule::unique('departments', 'name')->ignore($department->id)],
            'description' => ['nullable', 'string', 'max:1000'],
            'is_active' => ['required', 'boolean'],
        ]));

        return back()->with('success', 'Department updated.');
    }

    public function destroy(Request $request, Department $department): RedirectResponse
    {
        $this->authorizeManagement($request);
        $department->update(['is_active' => false]);

        return back()->with('success', 'Department deactivated.');
    }

    public function storeDesignation(Request $request): RedirectResponse
    {
        $this->authorizeManagement($request);
        $data = $request->validate([
            'department_id' => ['required', 'integer', 'exists:departments,id'],
            'name' => [
                'required', 'string', 'max:120',
                Rule::unique('designations', 'name')->where('department_id', $request->input('department_id')),
            ],
            'description' => ['nullable', 'string', 'max:1000'],
        ]);
        Designation::create($data);

        return back()->with('success', 'Designation created.');
    }

    public function updateDesignation(Request $request, Designation $designation): RedirectResponse
    {
        $this->authorizeManagement($request);
        $data = $request->validate([
            'department_id' => ['required', 'integer', 'exists:departments,id'],
            'name' => [
                'required', 'string', 'max:120',
                Rule::unique('designations', 'name')->where('department_id', $request->input('department_id'))->ignore($designation->id),
            ],
            'description' => ['nullable', 'string', 'max:1000'],
            'is_active' => ['required', 'boolean'],
        ]);
        $designation->update($data);

        return back()->with('success', 'Designation updated.');
    }

    public function destroyDesignation(Request $request, Designation $designation): RedirectResponse
    {
        $this->authorizeManagement($request);
        $designation->update(['is_active' => false]);

        return back()->with('success', 'Designation deactivated.');
    }

    private function authorizeManagement(Request $request): void
    {
        abort_unless($request->user() instanceof User && $request->user()->hasPermissionTo('manage-employees'), 403);
    }
}
