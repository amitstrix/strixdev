import { useEffect } from 'react';
import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Save, Upload } from 'lucide-react';
import type { FormEvent } from 'react';

type Department = { id: number; name: string };
type Designation = { id: number; department_id: number | null; name: string };
type EmployeeValues = {
    full_name: string;
    email: string;
    phone: string;
    address: string;
    department_id: string;
    designation_id: string;
    joining_date: string;
    employment_status: 'active' | 'inactive' | 'leave' | 'terminated';
    emergency_contact_name: string;
    emergency_contact_phone: string;
    profile_photo: File | null;
    create_account: boolean;
};
type EmployeeSeed = {
    id?: number;
    employee_code?: string;
    full_name?: string;
    email?: string;
    phone?: string | null;
    address?: string | null;
    department_id?: string | number | null;
    designation_id?: string | number | null;
    joining_date?: string;
    employment_status?: EmployeeValues['employment_status'];
    emergency_contact_name?: string | null;
    emergency_contact_phone?: string | null;
};

const input =
    'mt-2 block w-full rounded-xl border border-sidebar-border bg-background px-3.5 py-2.5 text-sm shadow-sm outline-none transition placeholder:text-muted-foreground/70 focus:border-ring focus:ring-2 focus:ring-ring/20';
const label = 'text-sm font-medium';

function ErrorText({ message }: { message?: string }) {
    return message ? (
        <span className="mt-1.5 block text-xs text-destructive">{message}</span>
    ) : null;
}

export default function EmployeeForm({
    departments,
    designations,
    employee,
}: {
    departments: Department[];
    designations: Designation[];
    employee?: EmployeeSeed;
}) {
    const form = useForm<EmployeeValues>({
        full_name: employee?.full_name ?? '',
        email: employee?.email ?? '',
        phone: employee?.phone ?? '',
        address: employee?.address ?? '',
        department_id: employee?.department_id
            ? String(employee.department_id)
            : '',
        designation_id: employee?.designation_id
            ? String(employee.designation_id)
            : '',
        joining_date:
            employee?.joining_date ?? new Date().toISOString().slice(0, 10),
        employment_status: employee?.employment_status ?? 'active',
        emergency_contact_name: employee?.emergency_contact_name ?? '',
        emergency_contact_phone: employee?.emergency_contact_phone ?? '',
        profile_photo: null,
        create_account: false,
    });

    useEffect(() => {
        if (
            form.data.designation_id &&
            !designations.some(
                (item) =>
                    String(item.id) === form.data.designation_id &&
                    String(item.department_id ?? '') ===
                        form.data.department_id,
            )
        ) {
            form.setData('designation_id', '');
        }
    }, [form.data.department_id, designations]);

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (employee?.id) {
            form.put(`/admin/employees/${employee.id}`);
        } else {
            form.post('/admin/employees');
        }
    }

    const eligibleDesignations = designations.filter(
        (item) => String(item.department_id ?? '') === form.data.department_id,
    );

    return (
        <form onSubmit={submit} className="space-y-6">
            <div className="grid gap-5 rounded-2xl border border-sidebar-border bg-card p-5 sm:grid-cols-2 sm:p-6">
                <label className={label}>
                    Full name <span className="text-destructive">*</span>
                    <input
                        className={input}
                        value={form.data.full_name}
                        onChange={(event) =>
                            form.setData('full_name', event.target.value)
                        }
                        autoComplete="name"
                        required
                    />{' '}
                    <ErrorText message={form.errors.full_name} />
                </label>
                <label className={label}>
                    Work email <span className="text-destructive">*</span>
                    <input
                        className={input}
                        type="email"
                        value={form.data.email}
                        onChange={(event) =>
                            form.setData('email', event.target.value)
                        }
                        autoComplete="email"
                        required
                    />
                    <ErrorText message={form.errors.email} />
                </label>
                <label className={label}>
                    Phone
                    <input
                        className={input}
                        type="tel"
                        value={form.data.phone}
                        onChange={(event) =>
                            form.setData('phone', event.target.value)
                        }
                        autoComplete="tel"
                    />
                    <ErrorText message={form.errors.phone} />
                </label>
                <label className={label}>
                    Joining date <span className="text-destructive">*</span>
                    <input
                        className={input}
                        type="date"
                        value={form.data.joining_date}
                        onChange={(event) =>
                            form.setData('joining_date', event.target.value)
                        }
                        required
                    />
                    <ErrorText message={form.errors.joining_date} />
                </label>
                <label className={label}>
                    Department
                    <select
                        className={input}
                        value={form.data.department_id}
                        onChange={(event) =>
                            form.setData('department_id', event.target.value)
                        }
                    >
                        <option value="">Choose a department</option>
                        {departments.map((department) => (
                            <option key={department.id} value={department.id}>
                                {department.name}
                            </option>
                        ))}
                    </select>
                    <ErrorText message={form.errors.department_id} />
                </label>
                <label className={label}>
                    Designation
                    <select
                        className={input}
                        value={form.data.designation_id}
                        onChange={(event) =>
                            form.setData('designation_id', event.target.value)
                        }
                    >
                        <option value="">Choose a designation</option>
                        {eligibleDesignations.map((designation) => (
                            <option key={designation.id} value={designation.id}>
                                {designation.name}
                            </option>
                        ))}
                    </select>
                    <ErrorText message={form.errors.designation_id} />
                </label>
                <label className={label}>
                    Employment status
                    <select
                        className={input}
                        value={form.data.employment_status}
                        onChange={(event) =>
                            form.setData(
                                'employment_status',
                                event.target
                                    .value as EmployeeValues['employment_status'],
                            )
                        }
                    >
                        <option value="active">Active</option>
                        <option value="leave">On leave</option>
                        <option value="inactive">Inactive</option>
                        <option value="terminated">Terminated</option>
                    </select>
                    <ErrorText message={form.errors.employment_status} />
                </label>
                <label className={label}>
                    Profile photo
                    <span className="mt-2 flex items-center gap-3 rounded-xl border border-dashed border-sidebar-border bg-background px-3.5 py-2.5 text-sm text-muted-foreground">
                        <Upload size={16} />
                        <span className="flex-1 truncate">
                            {form.data.profile_photo?.name ??
                                'Choose an image (5 MB max)'}
                        </span>
                        <input
                            className="sr-only"
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={(event) =>
                                form.setData(
                                    'profile_photo',
                                    event.target.files?.[0] ?? null,
                                )
                            }
                        />
                    </span>
                    <ErrorText message={form.errors.profile_photo} />
                </label>
                <label className={`${label} sm:col-span-2`}>
                    Address
                    <textarea
                        className={`${input} min-h-24 resize-y`}
                        value={form.data.address}
                        onChange={(event) =>
                            form.setData('address', event.target.value)
                        }
                    />
                    <ErrorText message={form.errors.address} />
                </label>
            </div>

            <div className="grid gap-5 rounded-2xl border border-sidebar-border bg-card p-5 sm:grid-cols-2 sm:p-6">
                <div className="sm:col-span-2">
                    <h2 className="font-semibold">Emergency contact</h2>
                    <p className="mt-1 text-xs text-muted-foreground">
                        Visible only to authorized staff.
                    </p>
                </div>
                <label className={label}>
                    Contact name
                    <input
                        className={input}
                        value={form.data.emergency_contact_name}
                        onChange={(event) =>
                            form.setData(
                                'emergency_contact_name',
                                event.target.value,
                            )
                        }
                    />
                    <ErrorText message={form.errors.emergency_contact_name} />
                </label>
                <label className={label}>
                    Contact phone
                    <input
                        className={input}
                        type="tel"
                        value={form.data.emergency_contact_phone}
                        onChange={(event) =>
                            form.setData(
                                'emergency_contact_phone',
                                event.target.value,
                            )
                        }
                    />
                    <ErrorText message={form.errors.emergency_contact_phone} />
                </label>
            </div>

            {!employee && (
                <label className="flex cursor-pointer gap-3 rounded-2xl border border-cyan-200/20 bg-cyan-200/[0.04] p-5 text-sm">
                    <input
                        className="mt-0.5 size-4 accent-cyan-600"
                        type="checkbox"
                        checked={form.data.create_account}
                        onChange={(event) =>
                            form.setData('create_account', event.target.checked)
                        }
                    />
                    <span>
                        <span className="block font-medium">
                            Create an employee login
                        </span>
                        <span className="mt-1 block text-xs leading-5 text-muted-foreground">
                            The employee receives password setup and email
                            verification messages. Their account gets the
                            Employee role.
                        </span>
                    </span>
                </label>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
                <Link
                    href={
                        employee?.id
                            ? `/admin/employees/${employee.id}`
                            : '/admin/employees'
                    }
                    className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                    <ArrowLeft size={16} /> Cancel
                </Link>
                <button
                    disabled={form.processing}
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow transition hover:opacity-90 disabled:opacity-60"
                >
                    <Save size={16} />
                    {form.processing
                        ? 'Saving…'
                        : employee
                          ? 'Save changes'
                          : 'Create employee'}
                </button>
            </div>
        </form>
    );
}
