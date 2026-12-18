import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    Building2,
    ChevronLeft,
    ChevronRight,
    Eye,
    Plus,
    Search,
    UserRound,
} from 'lucide-react';
import type { FormEvent } from 'react';

type Employee = {
    id: number;
    employee_code: string;
    full_name: string;
    email: string;
    phone: string | null;
    profile_photo_path: string | null;
    employment_status: string;
    department: { id: number; name: string } | null;
    designation: { id: number; name: string } | null;
};
type Props = {
    employees: {
        data: Employee[];
        current_page: number;
        last_page: number;
        total: number;
        links: { url: string | null; label: string; active: boolean }[];
    };
    departments: { id: number; name: string }[];
    filters: {
        search: string;
        status: string | null;
        department_id: string | null;
    };
    canCreate: boolean;
};

const input =
    'rounded-xl border border-sidebar-border bg-background px-3 py-2.5 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/20';

export default function EmployeesIndex({
    employees,
    departments,
    filters,
    canCreate,
}: Props) {
    const { flash } = usePage().props;
    const form = useForm({
        search: filters.search,
        status: filters.status ?? '',
        department_id: filters.department_id ?? '',
    });

    function applyFilters(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.get('/admin/employees', { preserveState: true, replace: true });
    }

    function deactivate(employee: Employee) {
        if (
            window.confirm(
                `Deactivate ${employee.full_name}? Their login access will be disabled.`,
            )
        ) {
            router.delete(`/admin/employees/${employee.id}`);
        }
    }

    return (
        <>
            <Head title="Employees" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-8">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="text-sm text-muted-foreground">
                            People operations
                        </p>
                        <h1 className="mt-1 text-3xl font-semibold tracking-tight">
                            Employees
                        </h1>
                        <p className="mt-2 text-sm text-muted-foreground">
                            Manage staff profiles, roles, and private documents.
                        </p>
                    </div>
                    {canCreate && (
                        <Link
                            href="/admin/employees/create"
                            className="inline-flex w-fit items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"
                        >
                            <Plus size={16} /> Add employee
                        </Link>
                    )}
                </div>
                {flash.success && (
                    <div
                        role="status"
                        className="rounded-xl border border-emerald-300/30 bg-emerald-300/[0.08] px-4 py-3 text-sm text-emerald-800 dark:text-emerald-200"
                    >
                        {flash.success}
                    </div>
                )}
                <section className="rounded-2xl border border-sidebar-border bg-card p-4 sm:p-5">
                    <form
                        onSubmit={applyFilters}
                        className="grid gap-3 md:grid-cols-[1.5fr_.8fr_.9fr_auto]"
                    >
                        <label className="relative">
                            <span className="sr-only">Search employees</span>
                            <Search
                                size={16}
                                className="absolute top-3 left-3 text-muted-foreground"
                            />
                            <input
                                className={`${input} w-full pl-9`}
                                placeholder="Search name, ID, or email"
                                value={form.data.search}
                                onChange={(event) =>
                                    form.setData('search', event.target.value)
                                }
                            />
                        </label>
                        <label>
                            <span className="sr-only">Employment status</span>
                            <select
                                className={`${input} w-full`}
                                value={form.data.status}
                                onChange={(event) =>
                                    form.setData('status', event.target.value)
                                }
                            >
                                <option value="">All statuses</option>
                                <option value="active">Active</option>
                                <option value="leave">On leave</option>
                                <option value="inactive">Inactive</option>
                                <option value="terminated">Terminated</option>
                            </select>
                        </label>
                        <label>
                            <span className="sr-only">Department</span>
                            <select
                                className={`${input} w-full`}
                                value={form.data.department_id}
                                onChange={(event) =>
                                    form.setData(
                                        'department_id',
                                        event.target.value,
                                    )
                                }
                            >
                                <option value="">All departments</option>
                                {departments.map((department) => (
                                    <option
                                        key={department.id}
                                        value={department.id}
                                    >
                                        {department.name}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <button
                            type="submit"
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-sidebar-border px-4 py-2.5 text-sm font-medium hover:bg-muted"
                        >
                            Apply filters
                        </button>
                    </form>
                </section>

                <section className="overflow-hidden rounded-2xl border border-sidebar-border bg-card">
                    <div className="flex items-center justify-between border-b border-sidebar-border px-5 py-4">
                        <div className="flex items-center gap-2 text-sm font-medium">
                            <Building2
                                size={16}
                                className="text-muted-foreground"
                            />
                            Staff directory
                        </div>
                        <span className="text-xs text-muted-foreground">
                            {employees.total} records
                        </span>
                    </div>
                    {employees.data.length ? (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[760px] text-left text-sm">
                                <thead className="bg-muted/40 text-xs text-muted-foreground">
                                    <tr>
                                        <th className="px-5 py-3 font-medium">
                                            Employee
                                        </th>
                                        <th className="px-4 py-3 font-medium">
                                            Department
                                        </th>
                                        <th className="px-4 py-3 font-medium">
                                            Designation
                                        </th>
                                        <th className="px-4 py-3 font-medium">
                                            Status
                                        </th>
                                        <th className="px-4 py-3 text-right font-medium">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-sidebar-border">
                                    {employees.data.map((employee) => (
                                        <tr
                                            key={employee.id}
                                            className="hover:bg-muted/20"
                                        >
                                            <td className="px-5 py-4">
                                                <Link
                                                    href={`/admin/employees/${employee.id}`}
                                                    className="flex items-center gap-3"
                                                >
                                                    <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-xl border border-sidebar-border bg-muted text-muted-foreground">
                                                        {employee.profile_photo_path ? (
                                                            <img
                                                                src={`/storage/${employee.profile_photo_path}`}
                                                                alt=""
                                                                className="size-full object-cover"
                                                            />
                                                        ) : (
                                                            <UserRound
                                                                size={17}
                                                            />
                                                        )}
                                                    </span>
                                                    <span>
                                                        <span className="block font-medium hover:underline">
                                                            {employee.full_name}
                                                        </span>
                                                        <span className="mt-1 block text-xs text-muted-foreground">
                                                            {
                                                                employee.employee_code
                                                            }{' '}
                                                            · {employee.email}
                                                        </span>
                                                    </span>
                                                </Link>
                                            </td>
                                            <td className="px-4 py-4 text-muted-foreground">
                                                {employee.department?.name ??
                                                    '—'}
                                            </td>
                                            <td className="px-4 py-4 text-muted-foreground">
                                                {employee.designation?.name ??
                                                    '—'}
                                            </td>
                                            <td className="px-4 py-4">
                                                <span
                                                    className={`rounded-full px-2.5 py-1 text-[10px] font-medium capitalize ${employee.employment_status === 'active' ? 'bg-emerald-400/10 text-emerald-700 dark:text-emerald-300' : 'bg-muted text-muted-foreground'}`}
                                                >
                                                    {employee.employment_status.replaceAll(
                                                        '_',
                                                        ' ',
                                                    )}
                                                </span>
                                            </td>
                                            <td className="px-4 py-4">
                                                <div className="flex justify-end gap-2">
                                                    <Link
                                                        href={`/admin/employees/${employee.id}`}
                                                        aria-label={`View ${employee.full_name}`}
                                                        className="grid size-8 place-items-center rounded-lg border border-sidebar-border text-muted-foreground hover:bg-muted hover:text-foreground"
                                                    >
                                                        <Eye size={15} />
                                                    </Link>
                                                    <Link
                                                        href={`/admin/employees/${employee.id}/edit`}
                                                        aria-label={`Edit ${employee.full_name}`}
                                                        className="rounded-lg border border-sidebar-border px-3 py-1.5 text-xs hover:bg-muted"
                                                    >
                                                        Edit
                                                    </Link>
                                                    <button
                                                        onClick={() =>
                                                            deactivate(employee)
                                                        }
                                                        className="rounded-lg border border-sidebar-border px-3 py-1.5 text-xs text-muted-foreground hover:border-destructive/50 hover:text-destructive"
                                                    >
                                                        Deactivate
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="px-5 py-16 text-center">
                            <span className="mx-auto grid size-11 place-items-center rounded-xl border border-sidebar-border text-muted-foreground">
                                <UserRound size={18} />
                            </span>
                            <h2 className="mt-4 font-medium">
                                No employees found
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Adjust the filters or add an employee to start
                                the directory.
                            </p>
                        </div>
                    )}
                    {employees.last_page > 1 && (
                        <div className="flex items-center justify-between border-t border-sidebar-border px-5 py-4">
                            <p className="text-xs text-muted-foreground">
                                Page {employees.current_page} of{' '}
                                {employees.last_page}
                            </p>
                            <div className="flex gap-2">
                                {employees.links.map((link, index) => {
                                    const content =
                                        index === 0 ? (
                                            <ChevronLeft size={15} />
                                        ) : index ===
                                          employees.links.length - 1 ? (
                                            <ChevronRight size={15} />
                                        ) : (
                                            link.label
                                        );
                                    return link.url ? (
                                        <Link
                                            key={`${link.label}-${index}`}
                                            href={link.url}
                                            aria-label={
                                                index === 0
                                                    ? 'Previous page'
                                                    : index ===
                                                        employees.links.length -
                                                            1
                                                      ? 'Next page'
                                                      : `Page ${link.label}`
                                            }
                                            className={`grid min-h-9 min-w-9 place-items-center rounded-lg border px-2 text-xs ${link.active ? 'border-primary bg-primary text-primary-foreground' : 'border-sidebar-border hover:bg-muted'}`}
                                        >
                                            {content}
                                        </Link>
                                    ) : (
                                        <span
                                            key={`${link.label}-${index}`}
                                            className="grid min-h-9 min-w-9 place-items-center rounded-lg border border-sidebar-border px-2 text-muted-foreground opacity-50"
                                        >
                                            {content}
                                        </span>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </section>
            </div>
        </>
    );
}
