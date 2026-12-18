import { useState } from 'react';
import { Head, useForm, usePage } from '@inertiajs/react';
import {
    ArrowUpRight,
    CheckCircle2,
    Mail,
    MapPin,
    MessageCircle,
} from 'lucide-react';
import type { FormEvent } from 'react';
import type { PublicService } from '@/types/public';

type Props = {
    services: Pick<PublicService, 'id' | 'name'>[];
    mapEmbedUrl: string | null;
    contactDetails?: { email?: string; phone?: string; address?: string };
    seo?: { title?: string | null; description?: string | null };
};

const budgets = [
    'Under ₹50,000',
    '₹50,000–₹2,00,000',
    '₹2,00,000–₹5,00,000',
    '₹5,00,000+',
    'Not sure',
];
const fieldClass =
    'mt-2 w-full rounded-xl border border-white/[0.1] bg-[#0c0f1c] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-200/50 focus:ring-2 focus:ring-cyan-200/10';

export default function Contact({
    services,
    mapEmbedUrl,
    contactDetails = {},
    seo = {},
}: Props) {
    const { url } = usePage();
    const requestedService = new URLSearchParams(url.split('?')[1] ?? '').get(
        'service',
    );
    const initialService = services.find(
        (service) =>
            service.name.toLowerCase().replaceAll(' ', '-') ===
            requestedService,
    );
    const [submitted, setSubmitted] = useState(false);
    const form = useForm({
        name: '',
        email: '',
        phone: '',
        company_name: '',
        service_id: initialService ? String(initialService.id) : '',
        project_budget: '',
        message: '',
        website: '',
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setSubmitted(false);
        form.post('/contact', {
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                setSubmitted(true);
            },
        });
    }

    return (
        <>
            <Head title={seo.title || 'Contact us'}>
                <meta
                    name="description"
                    content={
                        seo.description ||
                        'Tell Strix Dev about your project, software challenge, or digital product idea.'
                    }
                />
            </Head>
            <section className="relative overflow-hidden border-b border-white/[0.07]">
                <div className="absolute -top-16 -right-20 size-[500px] rounded-full bg-cyan-300/[0.08] blur-[120px]" />
                <div className="relative mx-auto max-w-[1320px] px-5 py-20 sm:px-8 lg:py-28">
                    <p className="text-[10px] font-semibold tracking-[.22em] text-cyan-200 uppercase">
                        Contact
                    </p>
                    <h1 className="mt-6 max-w-4xl text-5xl leading-[1.02] font-medium tracking-[-.06em] text-white sm:text-7xl">
                        Let’s talk about what’s next.
                    </h1>
                    <p className="mt-7 max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
                        Share a little about your goals and what you’re working
                        through. We’ll get back to you to continue the
                        conversation.
                    </p>
                </div>
            </section>
            <section className="mx-auto grid max-w-[1320px] gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[.72fr_1.28fr] lg:gap-20 lg:py-24">
                <aside>
                    <p className="text-[10px] font-semibold tracking-[.22em] text-cyan-200 uppercase">
                        Start here
                    </p>
                    <h2 className="mt-5 text-3xl font-medium tracking-[-.04em] text-white">
                        A useful first conversation.
                    </h2>
                    <p className="mt-4 text-sm leading-7 text-slate-400">
                        No lengthy brief needed. Tell us the outcome you want,
                        the challenge behind it, or the system you want to
                        improve.
                    </p>
                    <div className="mt-9 space-y-4">
                        {contactDetails.email && (
                            <p className="flex items-center gap-3 text-sm text-slate-300">
                                <Mail size={16} className="text-cyan-200" />
                                {contactDetails.email}
                            </p>
                        )}
                        {contactDetails.phone && (
                            <p className="flex items-center gap-3 text-sm text-slate-300">
                                <MessageCircle
                                    size={16}
                                    className="text-cyan-200"
                                />
                                {contactDetails.phone}
                            </p>
                        )}
                        {contactDetails.address && (
                            <p className="flex items-center gap-3 text-sm text-slate-300">
                                <MapPin size={16} className="text-cyan-200" />
                                {contactDetails.address}
                            </p>
                        )}
                        <div className="flex gap-4 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5">
                            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-cyan-100/[0.06] text-cyan-100">
                                <MessageCircle size={17} />
                            </span>
                            <div>
                                <h3 className="text-sm font-medium text-white">
                                    A real person will read this
                                </h3>
                                <p className="mt-1 text-xs leading-5 text-slate-400">
                                    Your note goes to the Strix Dev team so we
                                    can understand the context first.
                                </p>
                            </div>
                        </div>
                        <div className="flex gap-4 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5">
                            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-violet-100/[0.07] text-violet-100">
                                <Mail size={17} />
                            </span>
                            <div>
                                <h3 className="text-sm font-medium text-white">
                                    We’ll follow up by email
                                </h3>
                                <p className="mt-1 text-xs leading-5 text-slate-400">
                                    Share the best address to reach you and
                                    we’ll take it from there.
                                </p>
                            </div>
                        </div>
                    </div>
                    {mapEmbedUrl && (
                        <div className="mt-7 overflow-hidden rounded-2xl border border-white/10">
                            <iframe
                                src={mapEmbedUrl}
                                title="Strix Dev office location"
                                className="h-64 w-full border-0"
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                                sandbox="allow-scripts allow-same-origin allow-popups"
                            />
                        </div>
                    )}
                    {!mapEmbedUrl && (
                        <div className="mt-8 flex items-center gap-3 text-xs text-slate-500">
                            <MapPin size={15} className="text-cyan-200/70" />{' '}
                            Company location can be configured by an
                            administrator.
                        </div>
                    )}
                </aside>

                <div className="rounded-3xl border border-white/[0.09] bg-gradient-to-br from-white/[0.045] to-white/[0.015] p-6 sm:p-9">
                    {submitted && (
                        <div
                            role="status"
                            className="mb-7 flex items-start gap-3 rounded-2xl border border-emerald-200/20 bg-emerald-200/[0.06] p-4 text-sm text-emerald-100"
                        >
                            <CheckCircle2
                                size={18}
                                className="mt-0.5 shrink-0"
                            />
                            <span>
                                Thanks for reaching out. Your message has been
                                received, and our team will follow up with you.
                            </span>
                        </div>
                    )}
                    <form onSubmit={submit} noValidate>
                        <div className="grid gap-5 sm:grid-cols-2">
                            <label className="text-xs font-medium text-slate-200">
                                Your name{' '}
                                <span className="text-cyan-200">*</span>
                                <input
                                    className={fieldClass}
                                    name="name"
                                    autoComplete="name"
                                    value={form.data.name}
                                    onChange={(event) =>
                                        form.setData('name', event.target.value)
                                    }
                                    placeholder="Jane Smith"
                                    required
                                />
                                {form.errors.name && (
                                    <span className="mt-1 block text-xs text-rose-300">
                                        {form.errors.name}
                                    </span>
                                )}
                            </label>
                            <label className="text-xs font-medium text-slate-200">
                                Work email{' '}
                                <span className="text-cyan-200">*</span>
                                <input
                                    className={fieldClass}
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    value={form.data.email}
                                    onChange={(event) =>
                                        form.setData(
                                            'email',
                                            event.target.value,
                                        )
                                    }
                                    placeholder="jane@company.com"
                                    required
                                />
                                {form.errors.email && (
                                    <span className="mt-1 block text-xs text-rose-300">
                                        {form.errors.email}
                                    </span>
                                )}
                            </label>
                            <label className="text-xs font-medium text-slate-200">
                                Phone{' '}
                                <span className="text-slate-500">
                                    (optional)
                                </span>
                                <input
                                    className={fieldClass}
                                    name="phone"
                                    type="tel"
                                    autoComplete="tel"
                                    value={form.data.phone}
                                    onChange={(event) =>
                                        form.setData(
                                            'phone',
                                            event.target.value,
                                        )
                                    }
                                    placeholder="+91 98765 43210"
                                />
                                {form.errors.phone && (
                                    <span className="mt-1 block text-xs text-rose-300">
                                        {form.errors.phone}
                                    </span>
                                )}
                            </label>
                            <label className="text-xs font-medium text-slate-200">
                                Company{' '}
                                <span className="text-slate-500">
                                    (optional)
                                </span>
                                <input
                                    className={fieldClass}
                                    name="company_name"
                                    autoComplete="organization"
                                    value={form.data.company_name}
                                    onChange={(event) =>
                                        form.setData(
                                            'company_name',
                                            event.target.value,
                                        )
                                    }
                                    placeholder="Your organization"
                                />
                                {form.errors.company_name && (
                                    <span className="mt-1 block text-xs text-rose-300">
                                        {form.errors.company_name}
                                    </span>
                                )}
                            </label>
                            <label className="text-xs font-medium text-slate-200">
                                Service you’re interested in
                                <select
                                    className={fieldClass}
                                    name="service_id"
                                    value={form.data.service_id}
                                    onChange={(event) =>
                                        form.setData(
                                            'service_id',
                                            event.target.value,
                                        )
                                    }
                                >
                                    <option value="">Choose a service</option>
                                    {services.map((service) => (
                                        <option
                                            key={service.id}
                                            value={service.id}
                                        >
                                            {service.name}
                                        </option>
                                    ))}
                                </select>
                                {form.errors.service_id && (
                                    <span className="mt-1 block text-xs text-rose-300">
                                        {form.errors.service_id}
                                    </span>
                                )}
                            </label>
                            <label className="text-xs font-medium text-slate-200">
                                Project budget{' '}
                                <span className="text-slate-500">
                                    (optional)
                                </span>
                                <select
                                    className={fieldClass}
                                    name="project_budget"
                                    value={form.data.project_budget}
                                    onChange={(event) =>
                                        form.setData(
                                            'project_budget',
                                            event.target.value,
                                        )
                                    }
                                >
                                    <option value="">Choose a range</option>
                                    {budgets.map((budget) => (
                                        <option key={budget} value={budget}>
                                            {budget}
                                        </option>
                                    ))}
                                </select>
                                {form.errors.project_budget && (
                                    <span className="mt-1 block text-xs text-rose-300">
                                        {form.errors.project_budget}
                                    </span>
                                )}
                            </label>
                            <label className="text-xs font-medium text-slate-200 sm:col-span-2">
                                Tell us about your project{' '}
                                <span className="text-cyan-200">*</span>
                                <textarea
                                    className={`${fieldClass} min-h-36 resize-y`}
                                    name="message"
                                    value={form.data.message}
                                    onChange={(event) =>
                                        form.setData(
                                            'message',
                                            event.target.value,
                                        )
                                    }
                                    placeholder="What are you hoping to build or improve? What would a good outcome look like?"
                                    required
                                />
                                {form.errors.message && (
                                    <span className="mt-1 block text-xs text-rose-300">
                                        {form.errors.message}
                                    </span>
                                )}
                            </label>
                            <label
                                aria-hidden="true"
                                className="absolute top-auto -left-[10000px] size-px overflow-hidden"
                            >
                                <span>Leave this field empty</span>
                                <input
                                    name="website"
                                    tabIndex={-1}
                                    autoComplete="off"
                                    value={form.data.website}
                                    onChange={(event) =>
                                        form.setData(
                                            'website',
                                            event.target.value,
                                        )
                                    }
                                />
                            </label>
                        </div>
                        <div className="mt-7 flex flex-col gap-4 border-t border-white/[0.08] pt-6 sm:flex-row sm:items-center sm:justify-between">
                            <p className="max-w-xs text-[11px] leading-5 text-slate-500">
                                By sending this form, you agree that Strix Dev
                                may use these details to respond to your
                                enquiry.
                            </p>
                            <button
                                type="submit"
                                disabled={form.processing}
                                className="inline-flex shrink-0 items-center justify-center gap-3 rounded-full bg-cyan-200 px-6 py-3.5 text-sm font-semibold text-slate-950 transition hover:bg-white disabled:cursor-wait disabled:opacity-60"
                            >
                                {form.processing ? 'Sending…' : 'Send enquiry'}{' '}
                                <ArrowUpRight size={16} />
                            </button>
                        </div>
                    </form>
                </div>
            </section>
        </>
    );
}
