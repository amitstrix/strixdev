<?php

namespace App\Http\Controllers;

use App\Models\EmailLog;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class EmailLogController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user instanceof User && ($user->hasPermissionTo('view-reports') || $user->hasPermissionTo('manage-company-settings')), 403);
        $search = trim((string) $request->query('search', ''));
        $status = $request->query('status');
        $logs = EmailLog::query()
            ->when($search !== '', fn ($query) => $query->where(fn ($query) => $query->where('recipient', 'like', "%{$search}%")->orWhere('subject', 'like', "%{$search}%")))
            ->when(in_array($status, ['sending', 'sent', 'failed'], true), fn ($query) => $query->where('status', $status))
            ->latest()->paginate(25)->withQueryString();

        return Inertia::render('email-logs/index', ['logs' => $logs, 'filters' => ['search' => $search, 'status' => $status]]);
    }
}
