<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\Employee;
use App\Models\Service;
use App\Models\WebsiteEnquiry;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class WebsiteEnquiryAdminController extends Controller
{
    public function index(Request $request): Response
    {
        $this->authorize('viewAny', WebsiteEnquiry::class);
        $search = trim((string) $request->query('search', ''));
        $status = $request->query('status');
        $serviceId = $request->query('service_id');
        $enquiries = WebsiteEnquiry::query()->with(['service:id,name', 'assignee:id,full_name'])
            ->when($search !== '', fn ($query) => $query->where(fn ($query) => $query->where('name', 'like', "%{$search}%")->orWhere('email', 'like', "%{$search}%")->orWhere('company_name', 'like', "%{$search}%")))
            ->when(in_array($status, ['new', 'contacted', 'in_progress', 'converted', 'rejected', 'archived'], true), fn ($query) => $query->where('status', $status))
            ->when($serviceId && ctype_digit((string) $serviceId), fn ($query) => $query->where('service_id', $serviceId))
            ->latest()->paginate(20)->withQueryString();

        return Inertia::render('admin/enquiries/index', [
            'enquiries' => $enquiries,
            'services' => Service::query()->orderBy('name')->get(['id', 'name']),
            'filters' => ['search' => $search, 'status' => $status, 'service_id' => $serviceId],
        ]);
    }

    public function show(WebsiteEnquiry $enquiry): Response
    {
        $this->authorize('view', $enquiry);
        $enquiry->load(['service:id,name', 'assignee:id,full_name', 'notes' => fn ($query) => $query->with('author:id,name')->latest()]);

        return Inertia::render('admin/enquiries/show', [
            'enquiry' => $enquiry,
            'employees' => Employee::query()->where('employment_status', 'active')->orderBy('full_name')->get(['id', 'full_name', 'employee_code']),
        ]);
    }

    public function update(Request $request, WebsiteEnquiry $enquiry): RedirectResponse
    {
        $this->authorize('update', $enquiry);
        $before = $enquiry->only(['status', 'assigned_to']);
        $data = $request->validate([
            'status' => ['required', Rule::in(['new', 'contacted', 'in_progress', 'converted', 'rejected', 'archived'])],
            'assigned_to' => ['nullable', 'integer', 'exists:employees,id'],
        ]);
        $enquiry->update($data);
        $this->logActivity($request, 'enquiry.updated', $enquiry, $before, $enquiry->only(['status', 'assigned_to']));

        return back()->with('success', 'Enquiry updated.');
    }

    public function storeNote(Request $request, WebsiteEnquiry $enquiry): RedirectResponse
    {
        $this->authorize('update', $enquiry);
        $data = $request->validate(['body' => ['required', 'string', 'min:2', 'max:5000']]);
        $note = $enquiry->notes()->create(['author_id' => $request->user()->id, 'body' => $data['body']]);
        $this->logActivity($request, 'enquiry.note_added', $enquiry, null, ['note_id' => $note->id]);

        return back()->with('success', 'Internal note added.');
    }

    public function destroy(Request $request, WebsiteEnquiry $enquiry): RedirectResponse
    {
        $this->authorize('delete', $enquiry);
        $before = $enquiry->only(['name', 'email', 'status']);
        $this->logActivity($request, 'enquiry.deleted', $enquiry, $before, null);
        $enquiry->delete();

        return to_route('admin.enquiries.index')->with('success', 'Enquiry and its internal notes deleted.');
    }

    /** @param array<string, mixed>|null $before
     * @param  array<string, mixed>|null  $after
     */
    private function logActivity(Request $request, string $action, WebsiteEnquiry $enquiry, ?array $before, ?array $after): void
    {
        $log = ActivityLog::create([
            'actor_id' => $request->user()->id,
            'action' => $action,
            'before_changes' => $before,
            'after_changes' => $after,
            'ip_address' => $request->ip(),
        ]);
        $log->subject()->associate($enquiry);
        $log->save();
    }
}
