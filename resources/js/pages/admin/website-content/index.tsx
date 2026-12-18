import { Head, router, useForm } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

type Row = Record<string, any>;
type Props = {
    services: Row[];
    projects: Row[];
    teamMembers: Row[];
    testimonials: Row[];
    employees: { id: number; full_name: string; employee_code: string }[];
    settings: Record<string, Row>;
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Website content', href: '/admin/website-content' },
];

const inputClass =
    'mt-1 w-full rounded-lg border border-sidebar-border bg-background px-3 py-2 text-sm';
const buttonClass =
    'rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50';

function Field({
    label,
    name: _name,
    value,
    onChange,
    type = 'text',
    error,
}: {
    label: string;
    name: string;
    value: any;
    onChange: (value: any) => void;
    type?: string;
    error?: string;
}) {
    return (
        <label className="block text-sm">
            {label}
            {type === 'textarea' ? (
                <textarea
                    className={`${inputClass} min-h-24`}
                    value={value ?? ''}
                    onChange={(e) => onChange(e.target.value)}
                />
            ) : (
                <input
                    className={inputClass}
                    type={type}
                    checked={type === 'checkbox' ? !!value : undefined}
                    value={
                        type === 'checkbox' || type === 'file'
                            ? undefined
                            : (value ?? '')
                    }
                    onChange={(e) =>
                        onChange(
                            type === 'checkbox'
                                ? e.target.checked
                                : type === 'file'
                                  ? (e.target.files?.[0] ?? null)
                                  : type === 'number'
                                    ? Number(e.target.value)
                                    : e.target.value,
                        )
                    }
                />
            )}
            {error && (
                <span className="mt-1 block text-xs text-destructive">
                    {error}
                </span>
            )}
        </label>
    );
}

function SettingsEditor({ settings }: { settings: Props['settings'] }) {
    const form = useForm({
        home: {
            headline: 'Build beyond the expected.',
            subheadline: 'Software, shaped around your next move',
            intro: 'We turn complex ideas into considered digital products: clear to use, confident under pressure, and ready to grow with your business.',
            ...settings.home_content,
        },
        about: {
            mission:
                'Create dependable digital products that help good ideas become meaningful progress.',
            vision: 'A world where technology makes ambitious work clearer, more human, and more possible.',
            ...settings.about_content,
        },
        contact: {
            email: '',
            phone: '',
            address: '',
            map_embed_url: '',
            ...settings.contact_content,
        },
        seo: { ...settings.seo_content },
    });
    function submit(event: FormEvent) {
        event.preventDefault();
        form.put('/admin/website-content/settings');
    }
    const setNested = (
        group: 'home' | 'about' | 'contact' | 'seo',
        key: string,
        value: string,
    ) => form.setData(group, { ...form.data[group], [key]: value });
    return (
        <form
            onSubmit={submit}
            className="space-y-5 rounded-2xl border bg-card p-5"
        >
            <div>
                <h2 className="text-lg font-semibold">
                    Page copy, contact and SEO
                </h2>
                <p className="text-sm text-muted-foreground">
                    These values appear on the public pages.
                </p>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
                <Field
                    label="Home headline"
                    name="headline"
                    value={form.data.home.headline}
                    onChange={(v) => setNested('home', 'headline', v)}
                    error={form.errors['home.headline']}
                />
                <Field
                    label="Home eyebrow"
                    name="subheadline"
                    value={form.data.home.subheadline}
                    onChange={(v) => setNested('home', 'subheadline', v)}
                    error={form.errors['home.subheadline']}
                />
                <Field
                    label="Home introduction"
                    name="intro"
                    type="textarea"
                    value={form.data.home.intro}
                    onChange={(v) => setNested('home', 'intro', v)}
                    error={form.errors['home.intro']}
                />
                <Field
                    label="Mission"
                    name="mission"
                    type="textarea"
                    value={form.data.about.mission}
                    onChange={(v) => setNested('about', 'mission', v)}
                    error={form.errors['about.mission']}
                />
                <Field
                    label="Vision"
                    name="vision"
                    type="textarea"
                    value={form.data.about.vision}
                    onChange={(v) => setNested('about', 'vision', v)}
                    error={form.errors['about.vision']}
                />
                <Field
                    label="Contact email"
                    name="email"
                    type="email"
                    value={form.data.contact.email}
                    onChange={(v) => setNested('contact', 'email', v)}
                    error={form.errors['contact.email']}
                />
                <Field
                    label="Contact phone"
                    name="phone"
                    value={form.data.contact.phone}
                    onChange={(v) => setNested('contact', 'phone', v)}
                />
                <Field
                    label="Address"
                    name="address"
                    value={form.data.contact.address}
                    onChange={(v) => setNested('contact', 'address', v)}
                />
                <Field
                    label="Google Maps embed URL"
                    name="map_embed_url"
                    value={form.data.contact.map_embed_url}
                    onChange={(v) => setNested('contact', 'map_embed_url', v)}
                    error={form.errors['contact.map_embed_url']}
                />
                {(
                    ['home', 'about', 'services', 'team', 'contact'] as const
                ).map((page) => (
                    <div
                        key={page}
                        className="grid gap-3 rounded-xl border p-3 sm:grid-cols-2"
                    >
                        <Field
                            label={`${page} SEO title`}
                            name={`${page}_title`}
                            value={form.data.seo[`${page}_title`]}
                            onChange={(v) =>
                                setNested('seo', `${page}_title`, v)
                            }
                            error={form.errors[`seo.${page}_title`]}
                        />
                        <Field
                            label={`${page} SEO description`}
                            name={`${page}_description`}
                            value={form.data.seo[`${page}_description`]}
                            onChange={(v) =>
                                setNested('seo', `${page}_description`, v)
                            }
                            error={form.errors[`seo.${page}_description`]}
                        />
                    </div>
                ))}
            </div>
            <button className={buttonClass} disabled={form.processing}>
                Save site settings
            </button>
        </form>
    );
}

type Kind = 'services' | 'projects' | 'team-members' | 'testimonials';
type FieldSpec = { key: string; label: string; type?: string };
const schemas: Record<Kind, { title: string; fields: FieldSpec[] }> = {
    services: {
        title: 'Services',
        fields: [
            { key: 'name', label: 'Name' },
            { key: 'summary', label: 'Summary' },
            { key: 'body', label: 'Full description', type: 'textarea' },
            { key: 'icon', label: 'Icon name (optional)' },
            { key: 'seo_title', label: 'SEO title' },
            { key: 'seo_description', label: 'SEO description' },
            { key: 'sort_order', label: 'Sort order', type: 'number' },
            { key: 'is_published', label: 'Published', type: 'checkbox' },
            { key: 'image', label: 'Image', type: 'file' },
        ],
    },
    projects: {
        title: 'Projects',
        fields: [
            { key: 'name', label: 'Name' },
            { key: 'summary', label: 'Summary' },
            { key: 'body', label: 'Full description', type: 'textarea' },
            { key: 'client_name', label: 'Client' },
            { key: 'project_url', label: 'Project URL', type: 'url' },
            { key: 'technologies', label: 'Technologies (comma separated)' },
            { key: 'seo_title', label: 'SEO title' },
            { key: 'seo_description', label: 'SEO description' },
            { key: 'sort_order', label: 'Sort order', type: 'number' },
            { key: 'is_featured', label: 'Featured', type: 'checkbox' },
            { key: 'is_published', label: 'Published', type: 'checkbox' },
            { key: 'cover_image', label: 'Cover image', type: 'file' },
        ],
    },
    'team-members': {
        title: 'Team members',
        fields: [
            { key: 'name', label: 'Name' },
            { key: 'designation', label: 'Designation' },
            { key: 'bio', label: 'Bio', type: 'textarea' },
            { key: 'skills', label: 'Skills (comma separated)' },
            { key: 'linkedin_url', label: 'LinkedIn URL', type: 'url' },
            { key: 'github_url', label: 'GitHub URL', type: 'url' },
            { key: 'sort_order', label: 'Sort order', type: 'number' },
            { key: 'is_published', label: 'Published', type: 'checkbox' },
            { key: 'photo', label: 'Photo', type: 'file' },
        ],
    },
    testimonials: {
        title: 'Testimonials',
        fields: [
            { key: 'author_name', label: 'Author name' },
            { key: 'author_title', label: 'Author title' },
            { key: 'company_name', label: 'Company' },
            { key: 'quote', label: 'Quote', type: 'textarea' },
            { key: 'rating', label: 'Rating (1–5)', type: 'number' },
            { key: 'sort_order', label: 'Sort order', type: 'number' },
            { key: 'is_published', label: 'Published', type: 'checkbox' },
            { key: 'photo', label: 'Photo', type: 'file' },
        ],
    },
};

function ContentForm({
    kind,
    row,
    employees,
}: {
    kind: Kind;
    row?: Row;
    employees: Props['employees'];
}) {
    const schema = schemas[kind];
    const defaults: Row = {
        sort_order: row?.sort_order ?? 0,
        is_published: row?.is_published ?? true,
        is_featured: row?.is_featured ?? false,
        rating: row?.rating ?? 5,
    };
    for (const field of schema.fields) {
        if (field.type === 'file') defaults[field.key] = null;
        else if (field.key === 'technologies' || field.key === 'skills')
            defaults[field.key] = (row?.[field.key] ?? []).join(', ');
        else if (field.key === 'linkedin_url' || field.key === 'github_url')
            defaults[field.key] =
                row?.social_links?.[field.key.replace('_url', '')] ?? '';
        else if (field.key.startsWith('seo_'))
            defaults[field.key] =
                row?.seo?.[field.key.replace('seo_', '')] ?? '';
        else
            defaults[field.key] = row?.[field.key] ?? defaults[field.key] ?? '';
    }
    if (kind === 'team-members') defaults.employee_id = row?.employee_id ?? '';
    const form = useForm<Row>(defaults);
    function submit(event: FormEvent) {
        event.preventDefault();
        form.transform((data) => {
            const converted = { ...data };
            for (const key of ['technologies', 'skills'])
                if (typeof converted[key] === 'string')
                    converted[key] = converted[key]
                        .split(',')
                        .map((value: string) => value.trim())
                        .filter(Boolean);
            return row ? { ...converted, _method: 'put' } : converted;
        });
        const base = `/admin/website-content/${kind}`;
        form.post(row ? `${base}/${row.id}` : base, {
            forceFormData: true,
            preserveScroll: true,
        });
    }
    function remove() {
        if (row && window.confirm(`Delete “${row.name ?? row.author_name}”?`))
            router.delete(`/admin/website-content/${kind}/${row.id}`, {
                preserveScroll: true,
            });
    }
    return (
        <form onSubmit={submit} className="space-y-3 rounded-xl border p-4">
            <div className="flex items-center justify-between gap-3">
                <h3 className="font-medium">
                    {row
                        ? (row.name ?? row.author_name)
                        : `Add ${schema.title.toLowerCase().replace(/s$/, '')}`}
                </h3>
                {row && (
                    <button
                        type="button"
                        onClick={remove}
                        className="text-sm text-destructive"
                    >
                        Delete
                    </button>
                )}
            </div>
            {kind === 'team-members' && (
                <label className="block text-sm">
                    Link employee
                    <select
                        className={inputClass}
                        value={form.data.employee_id ?? ''}
                        onChange={(e) =>
                            form.setData('employee_id', e.target.value || null)
                        }
                    >
                        <option value="">Public profile only</option>
                        {employees.map((employee) => (
                            <option key={employee.id} value={employee.id}>
                                {employee.full_name} ({employee.employee_code})
                            </option>
                        ))}
                    </select>
                </label>
            )}
            <div className="grid gap-3 sm:grid-cols-2">
                {schema.fields.map((field) => (
                    <Field
                        key={field.key}
                        label={field.label}
                        name={field.key}
                        type={field.type}
                        value={form.data[field.key]}
                        onChange={(v) => form.setData(field.key, v)}
                        error={form.errors[field.key]}
                    />
                ))}
            </div>
            {row?.image_path && (
                <p className="text-xs text-muted-foreground">
                    Current image: {row.image_path}
                </p>
            )}
            {row?.cover_image_path && (
                <p className="text-xs text-muted-foreground">
                    Current cover: {row.cover_image_path}
                </p>
            )}
            {row?.photo_path && (
                <p className="text-xs text-muted-foreground">
                    Current photo: {row.photo_path}
                </p>
            )}
            <button className={buttonClass} disabled={form.processing}>
                {form.processing
                    ? 'Saving…'
                    : row
                      ? 'Save changes'
                      : 'Add item'}
            </button>
        </form>
    );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="space-y-4 rounded-2xl border bg-card p-5">
            <h2 className="text-xl font-semibold">{title}</h2>
            <div className="grid gap-4 xl:grid-cols-2">{children}</div>
        </section>
    );
}

export default function WebsiteContent({
    services,
    projects,
    teamMembers,
    testimonials,
    employees,
    settings,
}: Props) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Website content" />
            <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 md:p-6">
                <header>
                    <h1 className="text-2xl font-semibold">Website content</h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Edit the public site copy, portfolio, team profiles and
                        testimonials.
                    </p>
                </header>
                <SettingsEditor settings={settings} />
                <Section title="Services">
                    {services.map((row) => (
                        <ContentForm
                            key={row.id}
                            kind="services"
                            row={row}
                            employees={employees}
                        />
                    ))}
                    <ContentForm kind="services" employees={employees} />
                </Section>
                <Section title="Projects">
                    {projects.map((row) => (
                        <ContentForm
                            key={row.id}
                            kind="projects"
                            row={row}
                            employees={employees}
                        />
                    ))}
                    <ContentForm kind="projects" employees={employees} />
                </Section>
                <Section title="Team members">
                    {teamMembers.map((row) => (
                        <ContentForm
                            key={row.id}
                            kind="team-members"
                            row={row}
                            employees={employees}
                        />
                    ))}
                    <ContentForm kind="team-members" employees={employees} />
                </Section>
                <Section title="Testimonials">
                    {testimonials.map((row) => (
                        <ContentForm
                            key={row.id}
                            kind="testimonials"
                            row={row}
                            employees={employees}
                        />
                    ))}
                    <ContentForm kind="testimonials" employees={employees} />
                </Section>
            </div>
        </AppLayout>
    );
}
