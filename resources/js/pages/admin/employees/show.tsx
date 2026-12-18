import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    Download,
    FileText,
    LockKeyhole,
    Pencil,
    ShieldCheck,
    Trash2,
    Upload,
    UserRound,
} from 'lucide-react';
import type { FormEvent } from 'react';

type Employee = {
    id: number;
    employee_code: string;
    full_name: string;
    email: string;
    phone: string | null;
    address: string | null;
    profile_photo_path: string | null;
    joining_date: string;
    employment_status: string;
    emergency_contact_name: string | null;
    emergency_contact_phone: string | null;
    department: string | null;
    designation: string | null;
    user: { email: string; is_active: boolean } | null;
};
type Document = {
    id: number;
    document_type: string;
    original_name: string;
    mime_type: string | null;
    size_bytes: number | null;
    created_at: string;
    uploader: { name: string } | null;
};
type Props = {
    employee: Employee;
    documents: Document[];
    canEdit: boolean;
    canViewBankDetails: boolean;
    bankDetails: Record<string, string> | null;
};

const input =
    'mt-2 w-full rounded-xl border border-sidebar-border bg-background px-3 py-2.5 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/20';

export default function EmployeeProfile({
    employee,
    documents,
    canEdit,
    canViewBankDetails,
    bankDetails,
}: Props) {
    const { flash } = usePage().props;
    const documentForm = useForm({
        document_type: '',
        document: null as File | null,
    });
    const bankForm = useForm({
        account_holder: bankDetails?.account_holder ?? '',
        bank_name: bankDetails?.bank_name ?? '',
        account_number: bankDetails?.account_number ?? '',
        ifsc_code: bankDetails?.ifsc_code ?? '',
        branch_name: bankDetails?.branch_name ?? '',
    });

    function uploadDocument(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        documentForm.post(`/admin/employees/${employee.id}/documents`, {
            forceFormData: true,
            onSuccess: () => documentForm.reset(),
        });
    }

    function updateBank(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        bankForm.put(`/admin/employees/${employee.id}/bank-details`);
    }

    function deleteDocument(document: Document) {
        if (window.confirm(`Delete ${document.original_name}?`)) {
            router.delete(
                `/admin/employees/${employee.id}/documents/${document.id}`,
            );
        }
    }

    return (
        <>
            <Head title={employee.full_name} />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-8">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <Link
                            href="/admin/employees"
                            className="mb-3 inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground"
                        >
                            <ArrowLeft size={14} /> Employee directory
                        </Link>
                        <div className="flex items-center gap-3">
                            <h1 className="text-3xl font-semibold tracking-tight">
                                {employee.full_name}
                            </h1>
                            <span
                                className={`rounded-full px-2.5 py-1 text-[10px] font-medium capitalize ${employee.employment_status === 'active' ? 'bg-emerald-400/10 text-emerald-700 dark:text-emerald-300' : 'bg-muted text-muted-foreground'}`}
                            >
                                {employee.employment_status}
                            </span>
                        </div>
                        <p className="mt-2 text-sm text-muted-foreground">
                            {employee.employee_code} ·{' '}
                            {employee.designation ?? 'No designation'}
                            {employee.department
                                ? ` · ${employee.department}`
                                : ''}
                        </p>
                    </div>
                    {canEdit && (
                        <Link
                            href={`/admin/employees/${employee.id}/edit`}
                            className="inline-flex w-fit items-center gap-2 rounded-xl border border-sidebar-border bg-card px-4 py-2.5 text-sm font-medium hover:bg-muted"
                        >
                            <Pencil size={15} /> Edit profile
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

                <div className="grid gap-5 xl:grid-cols-[.9fr_1.1fr]">
                    <section className="rounded-2xl border border-sidebar-border bg-card p-6">
                        <div className="flex items-center gap-4">
                            {employee.profile_photo_path ? (
                                <img
                                    src={`/storage/${employee.profile_photo_path}`}
                                    alt=""
                                    className="size-16 rounded-2xl object-cover"
                                />
                            ) : (
                                <span className="grid size-16 place-items-center rounded-2xl border border-sidebar-border bg-muted text-muted-foreground">
                                    <UserRound size={23} />
                                </span>
                            )}
                            <div>
                                <p className="font-semibold">
                                    Personal profile
                                </p>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    Employee ID {employee.employee_code}
                                </p>
                            </div>
                        </div>
                        <dl className="mt-7 grid gap-x-5 gap-y-5 sm:grid-cols-2">
                            <Info label="Work email" value={employee.email} />
                            <Info label="Phone" value={employee.phone} />
                            <Info
                                label="Joining date"
                                value={new Date(
                                    employee.joining_date,
                                ).toLocaleDateString()}
                            />
                            <Info
                                label="Department"
                                value={employee.department}
                            />
                            <Info
                                label="Designation"
                                value={employee.designation}
                            />
                            <Info
                                label="Address"
                                value={employee.address}
                                wide
                            />
                            <Info
                                label="Emergency contact"
                                value={employee.emergency_contact_name}
                            />
                            <Info
                                label="Emergency phone"
                                value={employee.emergency_contact_phone}
                            />
                        </dl>
                        <div className="mt-7 flex items-center gap-3 rounded-xl border border-sidebar-border bg-muted/30 p-4">
                            <ShieldCheck
                                size={17}
                                className="text-muted-foreground"
                            />
                            <div>
                                <p className="text-sm font-medium">
                                    Account access
                                </p>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    {employee.user
                                        ? `${employee.user.email} · ${employee.user.is_active ? 'Active' : 'Disabled'}`
                                        : 'No employee login linked'}
                                </p>
                            </div>
                        </div>
                    </section>

                    <section className="rounded-2xl border border-sidebar-border bg-card p-6">
                        <div className="flex items-center justify-between gap-3">
                            <div>
                                <h2 className="font-semibold">
                                    Private documents
                                </h2>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    Files stay in private storage and download
                                    only after authorization.
                                </p>
                            </div>
                            <span className="grid size-9 place-items-center rounded-xl border border-sidebar-border text-muted-foreground">
                                <FileText size={16} />
                            </span>
                        </div>
                        {documents.length ? (
                            <div className="mt-5 divide-y divide-sidebar-border">
                                {documents.map((document) => (
                                    <div
                                        key={document.id}
                                        className="flex items-center justify-between gap-3 py-3"
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-medium">
                                                {document.original_name}
                                            </p>
                                            <p className="mt-1 text-xs text-muted-foreground">
                                                {document.document_type} ·{' '}
                                                {document.uploader?.name ??
                                                    'Unknown uploader'}
                                            </p>
                                        </div>
                                        <div className="flex shrink-0 gap-2">
                                            <a
                                                href={`/admin/employees/${employee.id}/documents/${document.id}`}
                                                className="grid size-8 place-items-center rounded-lg border border-sidebar-border hover:bg-muted"
                                                aria-label={`Download ${document.original_name}`}
                                            >
                                                <Download size={14} />
                                            </a>
                                            {canEdit && (
                                                <button
                                                    onClick={() =>
                                                        deleteDocument(document)
                                                    }
                                                    className="grid size-8 place-items-center rounded-lg border border-sidebar-border text-muted-foreground hover:text-destructive"
                                                    aria-label={`Delete ${document.original_name}`}
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="mt-5 rounded-xl border border-dashed border-sidebar-border px-4 py-8 text-center text-sm text-muted-foreground">
                                No documents have been added.
                            </div>
                        )}
                        {canEdit && (
                            <form
                                onSubmit={uploadDocument}
                                className="mt-6 grid gap-3 border-t border-sidebar-border pt-5 sm:grid-cols-[.7fr_1.3fr_auto] sm:items-end"
                            >
                                <label className="text-xs font-medium">
                                    Document type
                                    <input
                                        className={input}
                                        value={documentForm.data.document_type}
                                        onChange={(event) =>
                                            documentForm.setData(
                                                'document_type',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="Employment agreement"
                                        required
                                    />
                                </label>
                                <label className="text-xs font-medium">
                                    Choose a file
                                    <input
                                        className={input}
                                        type="file"
                                        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                                        onChange={(event) =>
                                            documentForm.setData(
                                                'document',
                                                event.target.files?.[0] ?? null,
                                            )
                                        }
                                        required
                                    />
                                </label>
                                <button
                                    disabled={documentForm.processing}
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-60"
                                >
                                    <Upload size={15} /> Upload
                                </button>
                                <div className="text-xs text-destructive sm:col-span-3">
                                    {documentForm.errors.document ??
                                        documentForm.errors.document_type}
                                </div>
                            </form>
                        )}
                    </section>
                </div>

                {canViewBankDetails && (
                    <section className="rounded-2xl border border-amber-300/20 bg-amber-300/[0.035] p-6">
                        <div className="flex items-start gap-3">
                            <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-amber-200/15 bg-amber-200/[0.08] text-amber-100">
                                <LockKeyhole size={16} />
                            </span>
                            <div>
                                <h2 className="font-semibold">
                                    Restricted bank details
                                </h2>
                                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                                    Encrypted before storage. Access is limited
                                    to authorized payroll staff and super
                                    administrators.
                                </p>
                            </div>
                        </div>
                        <form
                            onSubmit={updateBank}
                            className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
                        >
                            <BankField
                                label="Account holder"
                                value={bankForm.data.account_holder}
                                onChange={(value) =>
                                    bankForm.setData('account_holder', value)
                                }
                                error={bankForm.errors.account_holder}
                            />
                            <BankField
                                label="Bank name"
                                value={bankForm.data.bank_name}
                                onChange={(value) =>
                                    bankForm.setData('bank_name', value)
                                }
                                error={bankForm.errors.bank_name}
                            />
                            <BankField
                                label="Account number"
                                value={bankForm.data.account_number}
                                onChange={(value) =>
                                    bankForm.setData('account_number', value)
                                }
                                error={bankForm.errors.account_number}
                            />
                            <BankField
                                label="IFSC code"
                                value={bankForm.data.ifsc_code}
                                onChange={(value) =>
                                    bankForm.setData(
                                        'ifsc_code',
                                        value.toUpperCase(),
                                    )
                                }
                                error={bankForm.errors.ifsc_code}
                            />
                            <BankField
                                label="Branch"
                                value={bankForm.data.branch_name}
                                onChange={(value) =>
                                    bankForm.setData('branch_name', value)
                                }
                                error={bankForm.errors.branch_name}
                            />
                            <div className="flex items-end">
                                <button
                                    disabled={bankForm.processing}
                                    className="rounded-xl border border-sidebar-border bg-card px-4 py-2.5 text-sm font-medium hover:bg-muted disabled:opacity-60"
                                >
                                    Save bank details
                                </button>
                            </div>
                        </form>
                    </section>
                )}
            </div>
        </>
    );
}

function Info({
    label,
    value,
    wide = false,
}: {
    label: string;
    value: string | null;
    wide?: boolean;
}) {
    return (
        <div className={wide ? 'sm:col-span-2' : ''}>
            <dt className="text-[10px] font-medium tracking-[.14em] text-muted-foreground uppercase">
                {label}
            </dt>
            <dd className="mt-1.5 text-sm">{value || '—'}</dd>
        </div>
    );
}

function BankField({
    label,
    value,
    onChange,
    error,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    error?: string;
}) {
    return (
        <label className="text-xs font-medium">
            {label}
            <input
                className={input}
                value={value}
                onChange={(event) => onChange(event.target.value)}
            />
            {error && (
                <span className="mt-1 block text-xs text-destructive">
                    {error}
                </span>
            )}
        </label>
    );
}
