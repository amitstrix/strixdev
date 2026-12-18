import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    ArrowUpRight,
    Braces,
    Code2,
    Database,
    Globe2,
    Layers3,
    Monitor,
    Workflow,
    Wrench,
} from 'lucide-react';
import type { PublicService } from '@/types/public';

const icons = [
    Globe2,
    Layers3,
    Braces,
    Code2,
    Workflow,
    Monitor,
    Database,
    Wrench,
];

export default function Services({
    services,
    seo = {},
}: {
    services: PublicService[];
    seo?: { title?: string | null; description?: string | null };
}) {
    return (
        <>
            <Head title={seo.title || 'Services'}>
                <meta
                    name="description"
                    content={
                        seo.description ||
                        'Explore Strix Dev’s web development, product engineering, integrations, and website care services.'
                    }
                />
            </Head>
            <section className="relative overflow-hidden border-b border-white/[0.07]">
                <div className="absolute top-0 -right-24 size-[500px] rounded-full bg-cyan-300/[0.09] blur-[120px]" />
                <div className="relative mx-auto max-w-[1320px] px-5 py-24 sm:px-8 lg:py-32">
                    <p className="text-[10px] font-semibold tracking-[.22em] text-cyan-200 uppercase">
                        Services
                    </p>
                    <h1 className="mt-6 max-w-4xl text-5xl leading-[1.02] font-medium tracking-[-.06em] text-white sm:text-7xl">
                        The right expertise for the work ahead.
                    </h1>
                    <p className="mt-7 max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
                        A focused set of capabilities to help you launch,
                        improve, connect, and support your digital products.
                    </p>
                </div>
            </section>
            <section className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 lg:py-24">
                <div className="grid gap-4 md:grid-cols-2">
                    {services.map((service, index) => {
                        const Icon = icons[index % icons.length];
                        return (
                            <article
                                id={service.slug}
                                key={service.id}
                                className="group scroll-mt-28 rounded-2xl border border-white/[0.08] bg-gradient-to-br from-white/[0.045] to-transparent p-7 transition hover:border-cyan-200/25 hover:bg-white/[0.04] sm:p-9"
                            >
                                <div className="flex items-start justify-between">
                                    <span className="grid size-12 place-items-center rounded-xl border border-cyan-100/15 bg-cyan-100/[0.06] text-cyan-100">
                                        <Icon size={21} strokeWidth={1.6} />
                                    </span>
                                    <span className="text-[10px] tracking-[.18em] text-slate-600">
                                        0{index + 1}
                                    </span>
                                </div>
                                <h2 className="mt-8 text-2xl font-medium text-white">
                                    {service.name}
                                </h2>
                                <p className="mt-3 max-w-xl text-sm leading-7 text-slate-400">
                                    {service.summary}
                                </p>
                                {service.body && (
                                    <p className="mt-4 max-w-xl text-sm leading-7 text-slate-400">
                                        {service.body}
                                    </p>
                                )}
                                <Link
                                    href={`/contact?service=${encodeURIComponent(service.slug)}`}
                                    className="mt-7 inline-flex items-center gap-2 text-sm font-medium text-cyan-200 hover:text-white"
                                >
                                    Discuss this service{' '}
                                    <ArrowUpRight size={15} />
                                </Link>
                            </article>
                        );
                    })}
                </div>
            </section>
            <section className="border-y border-white/[0.07] bg-[#0a0c18]">
                <div className="mx-auto flex max-w-[1320px] flex-col gap-6 px-5 py-16 sm:px-8 md:flex-row md:items-center md:justify-between lg:py-20">
                    <div>
                        <h2 className="text-3xl font-medium tracking-[-.04em] text-white">
                            Not sure which service fits?
                        </h2>
                        <p className="mt-3 max-w-xl text-sm leading-7 text-slate-400">
                            We’ll listen to the challenge first and help define
                            a sensible next step.
                        </p>
                    </div>
                    <Link
                        href="/contact"
                        className="inline-flex shrink-0 items-center gap-2 rounded-full bg-cyan-200 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-white"
                    >
                        Start with a conversation <ArrowRight size={15} />
                    </Link>
                </div>
            </section>
        </>
    );
}
