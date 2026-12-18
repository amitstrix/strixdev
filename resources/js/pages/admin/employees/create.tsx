import { Head, Link } from '@inertiajs/react';
import EmployeeForm from '@/components/admin/employee-form';
import { dashboard } from '@/routes';

type Props = {
    departments: { id: number; name: string }[];
    designations: { id: number; department_id: number | null; name: string }[];
};

export default function CreateEmployee({ departments, designations }: Props) {
    return (
        <>
            <Head title="Add employee" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-8">
                <div>
                    <div className="mb-3 flex items-center gap-2 text-xs text-muted-foreground">
                        <Link href={dashboard()}>Dashboard</Link>
                        <span>/</span>
                        <Link href="/admin/employees">Employees</Link>
                        <span>/</span>
                        <span className="text-foreground">Add new</span>
                    </div>
                    <h1 className="text-3xl font-semibold tracking-tight">
                        Add an employee
                    </h1>
                    <p className="mt-2 text-sm text-muted-foreground">
                        Create a staff profile and choose whether to issue a
                        company login.
                    </p>
                </div>
                {departments.length === 0 && (
                    <div className="rounded-xl border border-amber-300/30 bg-amber-300/[0.08] p-4 text-sm text-amber-800 dark:text-amber-200">
                        Create a department and designation first, or leave
                        those fields blank for now.
                    </div>
                )}
                <EmployeeForm
                    departments={departments}
                    designations={designations}
                />
            </div>
        </>
    );
}
