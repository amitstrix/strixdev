import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { KeyRound, UserPlus, UsersRound } from 'lucide-react';
import type { FormEvent } from 'react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

type Role = { id: number; name: string; slug: string };
type ManagedUser = {
    id: number;
    name: string;
    email: string;
    is_active: boolean;
    email_verified_at: string | null;
    created_at: string;
    roles: Role[];
};
type Props = {
    users: {
        data: ManagedUser[];
        links: { url: string | null; label: string; active: boolean }[];
        total: number;
    };
    roles: Role[];
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'User accounts', href: '/admin/users' },
];
const fieldClass =
    'mt-2 w-full rounded-xl border border-sidebar-border bg-background px-3 py-2.5 text-sm outline-none focus:border-ring';

export default function AdminUsers({ users, roles }: Props) {
    const { flash } = usePage().props;
    const initialRole =
        roles.find((role) => role.slug === 'employee')?.id ??
        roles[0]?.id ??
        '';
    const form = useForm({
        name: '',
        email: '',
        role_id: initialRole ? String(initialRole) : '',
        password: '',
        password_confirmation: '',
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.post('/admin/users', {
            preserveScroll: true,
            onSuccess: () =>
                form.reset(
                    'name',
                    'email',
                    'password',
                    'password_confirmation',
                ),
        });
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="User accounts" />
            <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 md:p-8">
                <header>
                    <p className="text-sm text-muted-foreground">
                        Access and accounts
                    </p>
                    <h1 className="mt-1 text-3xl font-semibold tracking-tight">
                        User accounts
                    </h1>
                    <p className="mt-2 text-sm text-muted-foreground">
                        Create a sign-in account, choose its access role, and
                        share the initial password with that user.
                    </p>
                </header>

                {flash.success && (
                    <div
                        role="status"
                        className="rounded-xl border border-emerald-300/30 bg-emerald-300/[0.08] px-4 py-3 text-sm"
                    >
                        {flash.success}
                    </div>
                )}

                <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
                    <form
                        onSubmit={submit}
                        className="space-y-5 rounded-2xl border border-sidebar-border bg-card p-5"
                    >
                        <div className="flex items-center gap-3">
                            <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
                                <UserPlus size={18} />
                            </span>
                            <div>
                                <h2 className="font-semibold">Create a user</h2>
                                <p className="text-xs text-muted-foreground">
                                    The user can change their password after
                                    signing in.
                                </p>
                            </div>
                        </div>
                        <label className="block text-sm font-medium">
                            Full name
                            <input
                                className={fieldClass}
                                autoComplete="name"
                                value={form.data.name}
                                onChange={(event) =>
                                    form.setData('name', event.target.value)
                                }
                                required
                            />
                            {form.errors.name && (
                                <span className="mt-1 block text-xs text-destructive">
                                    {form.errors.name}
                                </span>
                            )}
                        </label>
                        <label className="block text-sm font-medium">
                            Email address
                            <input
                                className={fieldClass}
                                type="email"
                                autoComplete="email"
                                value={form.data.email}
                                onChange={(event) =>
                                    form.setData('email', event.target.value)
                                }
                                required
                            />
                            {form.errors.email && (
                                <span className="mt-1 block text-xs text-destructive">
                                    {form.errors.email}
                                </span>
                            )}
                        </label>
                        <label className="block text-sm font-medium">
                            Access role
                            <select
                                className={fieldClass}
                                value={form.data.role_id}
                                onChange={(event) =>
                                    form.setData('role_id', event.target.value)
                                }
                                required
                            >
                                <option value="">Choose a role</option>
                                {roles.map((role) => (
                                    <option key={role.id} value={role.id}>
                                        {role.name}
                                    </option>
                                ))}
                            </select>
                            {form.errors.role_id && (
                                <span className="mt-1 block text-xs text-destructive">
                                    {form.errors.role_id}
                                </span>
                            )}
                        </label>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <label className="block text-sm font-medium">
                                Initial password
                                <input
                                    className={fieldClass}
                                    type="password"
                                    autoComplete="new-password"
                                    value={form.data.password}
                                    onChange={(event) =>
                                        form.setData(
                                            'password',
                                            event.target.value,
                                        )
                                    }
                                    required
                                />
                                {form.errors.password && (
                                    <span className="mt-1 block text-xs text-destructive">
                                        {form.errors.password}
                                    </span>
                                )}
                            </label>
                            <label className="block text-sm font-medium">
                                Confirm password
                                <input
                                    className={fieldClass}
                                    type="password"
                                    autoComplete="new-password"
                                    value={form.data.password_confirmation}
                                    onChange={(event) =>
                                        form.setData(
                                            'password_confirmation',
                                            event.target.value,
                                        )
                                    }
                                    required
                                />
                            </label>
                        </div>
                        <p className="flex items-start gap-2 text-xs leading-5 text-muted-foreground">
                            <KeyRound size={14} className="mt-0.5 shrink-0" />
                            Use at least 12 characters. Share the password
                            privately and ask the user to change it after
                            sign-in.
                        </p>
                        <button
                            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-50"
                            disabled={form.processing || roles.length === 0}
                        >
                            <UserPlus size={15} />
                            {form.processing ? 'Creating…' : 'Create account'}
                        </button>
                        {roles.length === 0 && (
                            <p className="text-sm text-destructive">
                                No assignable roles were found. Run the database
                                seeder first.
                            </p>
                        )}
                    </form>

                    <section className="overflow-hidden rounded-2xl border border-sidebar-border bg-card">
                        <div className="flex items-center justify-between border-b border-sidebar-border px-5 py-4">
                            <div className="flex items-center gap-3">
                                <UsersRound
                                    size={17}
                                    className="text-cyan-200"
                                />
                                <h2 className="font-semibold">Accounts</h2>
                            </div>
                            <span className="text-xs text-muted-foreground">
                                {users.total} total
                            </span>
                        </div>
                        {users.data.length ? (
                            <div className="divide-y divide-sidebar-border">
                                {users.data.map((user) => (
                                    <div
                                        key={user.id}
                                        className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
                                    >
                                        <div>
                                            <h3 className="text-sm font-semibold">
                                                {user.name}
                                            </h3>
                                            <p className="mt-1 text-xs text-muted-foreground">
                                                {user.email}
                                            </p>
                                            <div className="mt-2 flex flex-wrap gap-1.5">
                                                {user.roles.map((role) => (
                                                    <span
                                                        key={role.id}
                                                        className="rounded-full bg-muted px-2.5 py-1 text-[10px] capitalize"
                                                    >
                                                        {role.name}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <span
                                                className={`rounded-full px-2.5 py-1 text-[10px] ${user.is_active ? 'bg-emerald-300/10 text-emerald-300' : 'bg-rose-300/10 text-rose-300'}`}
                                            >
                                                {user.is_active
                                                    ? 'Active'
                                                    : 'Inactive'}
                                            </span>
                                            <p className="mt-2 text-[11px] text-muted-foreground">
                                                {user.email_verified_at
                                                    ? 'Email verified'
                                                    : 'Email pending'}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="px-5 py-12 text-center text-sm text-muted-foreground">
                                No user accounts found.
                            </div>
                        )}
                        {users.links.length > 3 && (
                            <nav className="flex flex-wrap gap-2 border-t border-sidebar-border p-4">
                                {users.links.map((link, index) =>
                                    link.url ? (
                                        <Link
                                            key={index}
                                            href={link.url}
                                            preserveScroll
                                            className={`rounded-lg px-3 py-1.5 text-xs ${link.active ? 'bg-primary text-primary-foreground' : 'border border-sidebar-border'}`}
                                            dangerouslySetInnerHTML={{
                                                __html: link.label,
                                            }}
                                        />
                                    ) : null,
                                )}
                            </nav>
                        )}
                    </section>
                </div>
            </div>
        </AppLayout>
    );
}
