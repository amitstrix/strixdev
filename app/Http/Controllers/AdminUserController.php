<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\Role;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;

class AdminUserController extends Controller
{
    public function index(Request $request): Response
    {
        $this->authorizeManager($request);

        return Inertia::render('admin/users/index', [
            'users' => User::query()->with('roles:id,name,slug')->orderBy('name')->paginate(20),
            'roles' => Role::query()->where('slug', '!=', 'super-admin')->orderBy('name')->get(['id', 'name', 'slug']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $this->authorizeManager($request);
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'role_id' => ['required', 'integer', Rule::exists('roles', 'id')->where(fn ($query) => $query->where('slug', '<>', 'super-admin'))],
            'password' => ['required', 'confirmed', Password::min(12)],
        ]);

        $user = DB::transaction(function () use ($data, $request): User {
            $user = User::create([
                'name' => $data['name'],
                'email' => $data['email'],
                'password' => $data['password'],
                'email_verified_at' => now(),
                'is_active' => true,
            ]);
            $user->roles()->sync([(int) $data['role_id']]);
            ActivityLog::create([
                'actor_id' => $request->user()->id,
                'action' => 'user.created',
                'subject_type' => User::class,
                'subject_id' => $user->id,
                'after_changes' => ['name' => $user->name, 'email' => $user->email, 'role_id' => (int) $data['role_id']],
                'ip_address' => $request->ip(),
            ]);

            return $user;
        });

        return to_route('admin.users.index')->with('success', "User account for {$user->name} created.");
    }

    private function authorizeManager(Request $request): void
    {
        abort_unless($request->user()?->hasPermissionTo('manage-users'), 403);
    }
}
