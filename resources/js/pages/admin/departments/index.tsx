import { Head, router, useForm, usePage } from '@inertiajs/react';
import { Building2, BriefcaseBusiness, Plus, Save, Trash2 } from 'lucide-react';
import type { FormEvent } from 'react';

type Designation = {
    id: number;
    department_id: number | null;
    name: string;
    description: string | null;
    is_active: boolean;
};
type Department = {
    id: number;
    name: string;
    description: string | null;
    is_active: boolean;
    employees_count: number;
    designations: Designation[];
};
type Props = { departments: Department[] };

const input =
    'mt-2 w-full rounded-xl border border-sidebar-border bg-background px-3 py-2.5 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/20';

export default function Departments({ departments }: Props) {
    const { flash } = usePage().props;
    const createDepartment = useForm({ name: '', description: '' });
    const createDesignation = useForm({
        department_id: '',
        name: '',
        description: '',
    });

    function addDepartment(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        createDepartment.post('/admin/departments', {
            onSuccess: () => createDepartment.reset(),
        });
    }

    function addDesignation(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        createDesignation.post('/admin/designations', {
            onSuccess: () => createDesignation.reset(),
        });
    }

    return (
        <>
            <Head title="Departments & designations" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-8">
                <div>
                    <p className="text-sm text-muted-foreground">
                        People operations
                    </p>
                    <h1 className="mt-1 text-3xl font-semibold tracking-tight">
                        Departments & designations
                    </h1>
                    <p className="mt-2 text-sm text-muted-foreground">
                        Organize teams and the roles employees hold in them.
                    </p>
                </div>
                {flash.success && (
                    <div
                        role="status"
                        className="rounded-xl border border-emerald-300/30 bg-emerald-300/[0.08] px-4 py-3 text-sm text-emerald-800 dark:text-emerald-200"
                    >
                        {flash.success}
                    </div>
                )}

                <div className="grid gap-5 xl:grid-cols-[.8fr_1.2fr]">
                    <section className="h-fit rounded-2xl border border-sidebar-border bg-card p-5 sm:p-6">
                        <div className="flex items-center gap-3">
                            <span className="grid size-10 place-items-center rounded-xl border border-violet-200/15 bg-violet-200/[0.07] text-violet-200">
                                <Building2 size={17} />
                            </span>
                            <div>
                                <h2 className="font-semibold">
                                    Add department
                                </h2>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    Create a team group for your directory.
                                </p>
                            </div>
                        </div>
                        <form
                            onSubmit={addDepartment}
                            className="mt-5 space-y-4"
                        >
                            <label className="block text-sm font-medium">
                                Department name
                                <input
                                    className={input}
                                    value={createDepartment.data.name}
                                    onChange={(event) =>
                                        createDepartment.setData(
                                            'name',
                                            event.target.value,
                                        )
                                    }
                                    required
                                />
                                {createDepartment.errors.name && (
                                    <span className="mt-1 block text-xs text-destructive">
                                        {createDepartment.errors.name}
                                    </span>
                                )}
                            </label>
                            <label className="block text-sm font-medium">
                                Description{' '}
                                <span className="text-xs font-normal text-muted-foreground">
                                    (optional)
                                </span>
                                <textarea
                                    className={`${input} min-h-24 resize-y`}
                                    value={createDepartment.data.description}
                                    onChange={(event) =>
                                        createDepartment.setData(
                                            'description',
                                            event.target.value,
                                        )
                                    }
                                />
                                {createDepartment.errors.description && (
                                    <span className="mt-1 block text-xs text-destructive">
                                        {createDepartment.errors.description}
                                    </span>
                                )}
                            </label>
                            <button
                                disabled={createDepartment.processing}
                                className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"
                            >
                                <Plus size={15} /> Create department
                            </button>
                        </form>
                    </section>

                    <section className="rounded-2xl border border-sidebar-border bg-card p-5 sm:p-6">
                        <div className="flex items-start gap-3">
                            <span className="grid size-10 place-items-center rounded-xl border border-cyan-200/15 bg-cyan-200/[0.07] text-cyan-100">
                                <BriefcaseBusiness size={17} />
                            </span>
                            <div>
                                <h2 className="font-semibold">
                                    Add designation
                                </h2>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    Designations are grouped under a department.
                                </p>
                            </div>
                        </div>
                        <form
                            onSubmit={addDesignation}
                            className="mt-5 grid gap-4 sm:grid-cols-2"
                        >
                            <label className="text-sm font-medium">
                                Department
                                <select
                                    className={input}
                                    value={createDesignation.data.department_id}
                                    onChange={(event) =>
                                        createDesignation.setData(
                                            'department_id',
                                            event.target.value,
                                        )
                                    }
                                    required
                                >
                                    <option value="">
                                        Choose a department
                                    </option>
                                    {departments
                                        .filter(
                                            (department) =>
                                                department.is_active,
                                        )
                                        .map((department) => (
                                            <option
                                                key={department.id}
                                                value={department.id}
                                            >
                                                {department.name}
                                            </option>
                                        ))}
                                </select>
                                {createDesignation.errors.department_id && (
                                    <span className="mt-1 block text-xs text-destructive">
                                        {createDesignation.errors.department_id}
                                    </span>
                                )}
                            </label>
                            <label className="text-sm font-medium">
                                Designation name
                                <input
                                    className={input}
                                    value={createDesignation.data.name}
                                    onChange={(event) =>
                                        createDesignation.setData(
                                            'name',
                                            event.target.value,
                                        )
                                    }
                                    required
                                />
                                {createDesignation.errors.name && (
                                    <span className="mt-1 block text-xs text-destructive">
                                        {createDesignation.errors.name}
                                    </span>
                                )}
                            </label>
                            <label className="text-sm font-medium sm:col-span-2">
                                Description{' '}
                                <span className="text-xs font-normal text-muted-foreground">
                                    (optional)
                                </span>
                                <textarea
                                    className={`${input} min-h-20 resize-y`}
                                    value={createDesignation.data.description}
                                    onChange={(event) =>
                                        createDesignation.setData(
                                            'description',
                                            event.target.value,
                                        )
                                    }
                                />
                            </label>
                            <div className="sm:col-span-2">
                                <button
                                    disabled={
                                        createDesignation.processing ||
                                        departments.length === 0
                                    }
                                    className="inline-flex items-center gap-2 rounded-xl border border-sidebar-border px-4 py-2.5 text-sm font-medium hover:bg-muted disabled:opacity-50"
                                >
                                    <Plus size={15} /> Create designation
                                </button>
                            </div>
                        </form>
                    </section>
                </div>

                <section className="space-y-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="font-semibold">
                                Department directory
                            </h2>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Deactivated groups remain attached to employee
                                history.
                            </p>
                        </div>
                        <span className="text-xs text-muted-foreground">
                            {departments.length} departments
                        </span>
                    </div>
                    {departments.length ? (
                        departments.map((department) => (
                            <DepartmentCard
                                key={department.id}
                                department={department}
                            />
                        ))
                    ) : (
                        <div className="rounded-2xl border border-dashed border-sidebar-border bg-card px-5 py-14 text-center">
                            <Building2
                                size={22}
                                className="mx-auto text-muted-foreground"
                            />
                            <p className="mt-4 font-medium">
                                No departments yet
                            </p>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Create your first department to organize
                                employees.
                            </p>
                        </div>
                    )}
                </section>
            </div>
        </>
    );
}

function DepartmentCard({ department }: { department: Department }) {
    const form = useForm({
        name: department.name,
        description: department.description ?? '',
        is_active: department.is_active,
    });

    function save(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.put(`/admin/departments/${department.id}`, {
            preserveScroll: true,
        });
    }

    function deactivate() {
        if (window.confirm(`Deactivate ${department.name}?`))
            router.delete(`/admin/departments/${department.id}`, {
                preserveScroll: true,
            });
    }

    return (
        <article className="rounded-2xl border border-sidebar-border bg-card p-5 sm:p-6">
            <form
                onSubmit={save}
                className="grid gap-4 lg:grid-cols-[1fr_1.4fr_auto] lg:items-end"
            >
                <label className="text-xs font-medium">
                    Name
                    <input
                        className={input}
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
                <label className="text-xs font-medium">
                    Description
                    <input
                        className={input}
                        value={form.data.description}
                        onChange={(event) =>
                            form.setData('description', event.target.value)
                        }
                    />
                    {form.errors.description && (
                        <span className="mt-1 block text-xs text-destructive">
                            {form.errors.description}
                        </span>
                    )}
                </label>
                <div className="flex items-center gap-2">
                    <button
                        disabled={form.processing}
                        className="inline-flex items-center gap-2 rounded-xl border border-sidebar-border px-4 py-2.5 text-xs font-medium hover:bg-muted"
                    >
                        <Save size={14} /> Save
                    </button>
                    {department.is_active && (
                        <button
                            type="button"
                            onClick={deactivate}
                            className="grid size-10 place-items-center rounded-xl border border-sidebar-border text-muted-foreground hover:text-destructive"
                            aria-label={`Deactivate ${department.name}`}
                        >
                            <Trash2 size={15} />
                        </button>
                    )}
                </div>
            </form>
            <div className="mt-4 flex items-center justify-between border-t border-sidebar-border pt-4 text-xs text-muted-foreground">
                <span>
                    {department.employees_count} employees ·{' '}
                    {department.designations.length} designations
                </span>
                <span className="rounded-full bg-muted px-2.5 py-1 capitalize">
                    {department.is_active ? 'Active' : 'Inactive'}
                </span>
            </div>
            {department.designations.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                    {department.designations.map((designation) => (
                        <DesignationChip
                            key={designation.id}
                            designation={designation}
                        />
                    ))}
                </div>
            )}
        </article>
    );
}

function DesignationChip({ designation }: { designation: Designation }) {
    const form = useForm({
        department_id: String(designation.department_id ?? ''),
        name: designation.name,
        description: designation.description ?? '',
        is_active: designation.is_active,
    });

    function update(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.put(`/admin/designations/${designation.id}`, {
            preserveScroll: true,
        });
    }

    return (
        <details className="group rounded-xl border border-sidebar-border bg-background">
            <summary className="cursor-pointer list-none px-3 py-2 text-xs text-foreground">
                {designation.name}
                <span
                    className={`ml-2 text-[9px] ${designation.is_active ? 'text-emerald-600' : 'text-muted-foreground'}`}
                >
                    {designation.is_active ? 'Active' : 'Inactive'}
                </span>
            </summary>
            <form
                onSubmit={update}
                className="grid gap-3 border-t border-sidebar-border p-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
            >
                <label className="text-[10px] font-medium">
                    Name
                    <input
                        className={input}
                        value={form.data.name}
                        onChange={(event) =>
                            form.setData('name', event.target.value)
                        }
                    />
                </label>
                <label className="text-[10px] font-medium">
                    Description
                    <input
                        className={input}
                        value={form.data.description}
                        onChange={(event) =>
                            form.setData('description', event.target.value)
                        }
                    />
                </label>
                <div className="flex gap-2">
                    <button className="rounded-lg border border-sidebar-border px-3 py-2 text-xs hover:bg-muted">
                        Save
                    </button>
                    {designation.is_active && (
                        <button
                            type="button"
                            onClick={() =>
                                router.delete(
                                    `/admin/designations/${designation.id}`,
                                    { preserveScroll: true },
                                )
                            }
                            className="rounded-lg border border-sidebar-border px-3 py-2 text-xs text-muted-foreground hover:text-destructive"
                        >
                            Deactivate
                        </button>
                    )}
                </div>
            </form>
        </details>
    );
}
