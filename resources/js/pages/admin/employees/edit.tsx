import { Head, Link } from '@inertiajs/react';
import EmployeeForm from '@/components/admin/employee-form';

type Employee = {
    id: number;
    employee_code: string;
    full_name: string;
    email: string;
    phone: string | null;
    address: string | null;
    department_id: number | null;
    designation_id: number | null;
    joining_date: string;
    employment_status: 'active' | 'inactive' | 'leave' | 'terminated';
    emergency_contact_name: string | null;
    emergency_contact_phone: string | null;
    profile_photo_path: string | null;
};

type Props = {
    departments: { id: number; name: string }[];
    designations: { id: number; department_id: number | null; name: string }[];
    employee: Employee;
};

export default function EditEmployee({
    departments,
    designations,
    employee,
}: Props) {
    return (
        <>
            <Head title={`Edit ${employee.full_name}`} />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-8">
                <div>
                    <div className="mb-3 flex items-center gap-2 text-xs text-muted-foreground">
                        <Link href="/admin/employees">Employees</Link>
                        <span>/</span>
                        <Link href={`/admin/employees/${employee.id}`}>
                            {employee.employee_code}
                        </Link>
                        <span>/</span>
                        <span className="text-foreground">Edit</span>
                    </div>
                    <h1 className="text-3xl font-semibold tracking-tight">
                        Edit employee
                    </h1>
                    <p className="mt-2 text-sm text-muted-foreground">
                        Update {employee.full_name}’s work profile.
                    </p>
                </div>
                <EmployeeForm
                    departments={departments}
                    designations={designations}
                    employee={{
                        ...employee,
                        phone: employee.phone ?? '',
                        address: employee.address ?? '',
                    }}
                />
            </div>
        </>
    );
}
