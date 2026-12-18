import { lazy, Suspense } from 'react';
import { Head, Link } from '@inertiajs/react';
import { motion, useReducedMotion } from 'motion/react';
import {
    ArrowDown,
    ArrowRight,
    ArrowUpRight,
    Braces,
    Code2,
    Database,
    Globe2,
    Layers3,
    ShieldCheck,
    Sparkles,
    Workflow,
    Wrench,
} from 'lucide-react';
import type {
    PublicProject,
    PublicService,
    PublicTeamMember,
    PublicTestimonial,
} from '@/types/public';

const HeroScene = lazy(() => import('@/components/public/hero-scene'));

const serviceIcons = [
    Globe2,
    Layers3,
    Braces,
    Code2,
    Workflow,
    Database,
    Code2,
    Wrench,
];

type Props = {
    services: PublicService[];
    projects: PublicProject[];
    teamMembers: PublicTeamMember[];
    testimonials: PublicTestimonial[];
    content?: { headline?: string; subheadline?: string; intro?: string };
    seo?: { title?: string | null; description?: string | null };
};

export default function Home({
    services,
    projects,
    teamMembers,
    testimonials,
    content = {},
    seo = {},
}: Props) {
    const reduceMotion = useReducedMotion();

    return (
        <>
            <Head title={seo.title || 'Software built for what’s next'}>
                <meta
                    name="description"
                    content={
                        seo.description ||
                        'Strix Dev designs and builds thoughtful software, web platforms, and digital products for ambitious teams.'
                    }
                />
            </Head>
            <section className="relative isolate min-h-[690px] overflow-hidden border-b border-white/[0.06] lg:min-h-[760px]">
                <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_76%_43%,rgba(80,64,173,.23),transparent_43%),radial-gradient(ellipse_at_83%_18%,rgba(34,211,238,.08),transparent_28%)]" />
                <div className="pointer-events-none absolute inset-0 -z-10 [background-image:linear-gradient(rgba(148,163,184,.16)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,.16)_1px,transparent_1px)] [mask-image:linear-gradient(to_bottom,black,transparent_80%)] [background-size:72px_72px] opacity-[0.16]" />
                <div className="mx-auto grid min-h-[690px] max-w-[1320px] items-center gap-10 px-5 py-16 sm:px-8 lg:min-h-[760px] lg:grid-cols-[1.02fr_.98fr] lg:py-20">
                    <motion.div
                        initial={reduceMotion ? false : { opacity: 0, y: 22 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, ease: 'easeOut' }}
                        className="relative z-10 max-w-[690px]"
                    >
                        <div className="inline-flex items-center gap-2 rounded-full border border-cyan-200/20 bg-cyan-200/[0.06] px-3.5 py-2 text-[10px] font-medium tracking-[0.18em] text-cyan-100/90 uppercase">
                            <span className="size-1.5 rounded-full bg-cyan-300 shadow-[0_0_12px_#67e8f9]" />
                            {content.subheadline ||
                                'Software, shaped around your next move'}
                        </div>
                        <h1 className="mt-7 max-w-[720px] text-[clamp(3.2rem,7.2vw,6.4rem)] leading-[.98] font-medium tracking-[-.065em] text-white">
                            <span className="bg-gradient-to-r from-cyan-200 via-white to-violet-300 bg-clip-text whitespace-pre-line text-transparent">
                                {content.headline ||
                                    'Build beyond\nthe expected.'}
                            </span>
                        </h1>
                        <p className="mt-7 max-w-[530px] text-base leading-8 text-slate-300 sm:text-lg">
                            {content.intro ||
                                'We turn complex ideas into considered digital products: clear to use, confident under pressure, and ready to grow with your business.'}
                        </p>
                        <div className="mt-9 flex flex-wrap items-center gap-3">
                            <Link
                                href="/contact"
                                className="group inline-flex items-center gap-3 rounded-full bg-cyan-200 px-6 py-3.5 text-sm font-semibold text-slate-950 transition hover:bg-white"
                            >
                                Tell us what you’re building{' '}
                                <ArrowUpRight
                                    size={16}
                                    className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                />
                            </Link>
                            <Link
                                href="/services"
                                className="inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-3.5 text-sm font-medium text-white transition hover:border-white/40 hover:bg-white/[0.04]"
                            >
                                Explore our services <ArrowRight size={15} />
                            </Link>
                        </div>
                        <div className="mt-12 flex items-center gap-4 text-xs text-slate-400">
                            <span
                                className="flex -space-x-2"
                                aria-hidden="true"
                            >
                                <span className="grid size-8 place-items-center rounded-full border border-[#070914] bg-violet-300/20 text-violet-100">
                                    <Code2 size={14} />
                                </span>
                                <span className="grid size-8 place-items-center rounded-full border border-[#070914] bg-cyan-200/15 text-cyan-100">
                                    <Layers3 size={14} />
                                </span>
                                <span className="grid size-8 place-items-center rounded-full border border-[#070914] bg-indigo-300/20 text-indigo-100">
                                    <Workflow size={14} />
                                </span>
                            </span>
                            <span>
                                Strategy, design, engineering — working as one.
                            </span>
                        </div>
                    </motion.div>

                    <div className="relative mx-auto h-[370px] w-full max-w-[610px] sm:h-[480px] lg:h-[590px]">
                        <div className="absolute inset-[8%] rounded-full bg-violet-500/[0.12] blur-[75px]" />
                        <div className="absolute inset-0">
                            <Suspense
                                fallback={
                                    <div className="absolute inset-0 animate-pulse rounded-full bg-violet-400/[0.04]" />
                                }
                            >
                                <HeroScene />
                            </Suspense>
                        </div>
                        <div className="absolute top-[23%] left-[5%] rounded-2xl border border-white/10 bg-[#101426]/75 px-4 py-3 shadow-2xl shadow-violet-950/40 backdrop-blur-xl">
                            <div className="flex items-center gap-2 text-[10px] tracking-[.16em] text-slate-400 uppercase">
                                <span className="size-1.5 rounded-full bg-emerald-300" />{' '}
                                Product systems
                            </div>
                            <div className="mt-2 text-sm font-medium text-white">
                                Designed to scale
                            </div>
                        </div>
                        <div className="absolute right-[2%] bottom-[17%] rounded-2xl border border-cyan-200/15 bg-[#101426]/80 px-4 py-3 shadow-2xl shadow-cyan-950/30 backdrop-blur-xl">
                            <div className="flex items-center gap-2 text-[10px] tracking-[.16em] text-slate-400 uppercase">
                                <Sparkles size={12} className="text-cyan-200" />{' '}
                                Purposeful detail
                            </div>
                            <div className="mt-2 text-sm font-medium text-white">
                                Every interaction counts
                            </div>
                        </div>
                        <div className="absolute bottom-[4%] left-1/2 hidden -translate-x-1/2 items-center gap-2 text-[10px] tracking-[.2em] text-slate-500 uppercase lg:flex">
                            <ArrowDown size={13} /> Scroll to explore
                        </div>
                    </div>
                </div>
            </section>

            <section className="border-b border-white/[0.07] bg-[#0a0c17]">
                <div className="mx-auto flex max-w-[1320px] flex-col gap-6 px-5 py-7 sm:px-8 md:flex-row md:items-center md:justify-between">
                    <p className="text-[10px] tracking-[.2em] text-slate-500 uppercase">
                        Built with the tools teams trust
                    </p>
                    <div className="flex flex-wrap gap-x-8 gap-y-3 text-sm font-medium tracking-wide text-slate-300/75">
                        <span>Laravel</span>
                        <span>React</span>
                        <span>Node.js</span>
                        <span>WordPress</span>
                        <span>Webflow</span>
                        <span>AngularJS</span>
                    </div>
                </div>
            </section>

            <section className="mx-auto max-w-[1320px] px-5 py-24 sm:px-8 lg:py-32">
                <div className="grid gap-8 md:grid-cols-[.9fr_1.1fr] md:items-end">
                    <div>
                        <p className="text-[10px] font-semibold tracking-[.22em] text-cyan-200 uppercase">
                            What we do
                        </p>
                        <h2 className="mt-5 max-w-xl text-4xl leading-tight font-medium tracking-[-.045em] text-white sm:text-5xl">
                            Technology should make the next step feel possible.
                        </h2>
                    </div>
                    <p className="max-w-xl pb-1 text-sm leading-7 text-slate-400 md:justify-self-end">
                        From a first idea to a platform that already has
                        momentum, we bring product thinking and engineering
                        craft together to solve the right problem.
                    </p>
                </div>
                <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {services.map((service, index) => {
                        const Icon = serviceIcons[index % serviceIcons.length];

                        return (
                            <Link
                                key={service.id}
                                href={`/services#${service.slug}`}
                                className="group relative min-h-[215px] overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-br from-white/[0.055] to-white/[0.015] p-6 transition hover:-translate-y-1 hover:border-cyan-200/30 hover:bg-white/[0.06]"
                            >
                                <div className="absolute -top-12 -right-10 size-36 rounded-full bg-violet-400/[0.06] blur-3xl transition group-hover:bg-cyan-300/[0.12]" />
                                <div className="relative grid size-11 place-items-center rounded-xl border border-cyan-100/15 bg-cyan-100/[0.06] text-cyan-100">
                                    <Icon size={20} strokeWidth={1.6} />
                                </div>
                                <h3 className="relative mt-7 text-lg font-medium text-white">
                                    {service.name}
                                </h3>
                                <p className="relative mt-2 line-clamp-2 text-sm leading-6 text-slate-400">
                                    {service.summary}
                                </p>
                                <ArrowUpRight
                                    size={17}
                                    className="absolute right-6 bottom-6 text-slate-500 transition group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-cyan-100"
                                />
                            </Link>
                        );
                    })}
                </div>
                <Link
                    href="/services"
                    className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-cyan-200 transition hover:text-white"
                >
                    See everything we do <ArrowRight size={15} />
                </Link>
            </section>

            <section className="relative overflow-hidden border-y border-white/[0.07] bg-[#0a0c18]">
                <div className="pointer-events-none absolute top-0 -right-20 size-[420px] rounded-full bg-violet-500/[0.08] blur-[110px]" />
                <div className="mx-auto grid max-w-[1320px] gap-12 px-5 py-24 sm:px-8 lg:grid-cols-[.8fr_1.2fr] lg:py-28">
                    <div>
                        <p className="text-[10px] font-semibold tracking-[.22em] text-cyan-200 uppercase">
                            How we work
                        </p>
                        <h2 className="mt-5 max-w-lg text-4xl font-medium tracking-[-.045em] text-white sm:text-5xl">
                            A clear path from challenge to change.
                        </h2>
                        <p className="mt-5 max-w-md text-sm leading-7 text-slate-400">
                            Good software starts with a shared understanding. We
                            keep the work transparent, the decisions grounded,
                            and the outcome connected to your goals.
                        </p>
                        <Link
                            href="/about"
                            className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-cyan-200 transition hover:text-white"
                        >
                            Get to know Strix Dev <ArrowRight size={15} />
                        </Link>
                    </div>
                    <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
                        {[
                            [
                                '01',
                                'Understand',
                                'We listen, map the moving parts, and agree on what progress should look like.',
                            ],
                            [
                                '02',
                                'Shape',
                                'We define the experience and architecture before complexity gets expensive.',
                            ],
                            [
                                '03',
                                'Build',
                                'We deliver in focused increments, sharing working software and decisions as we go.',
                            ],
                            [
                                '04',
                                'Evolve',
                                'We support what ships and help your product grow with the people who use it.',
                            ],
                        ].map(([number, title, description]) => (
                            <div
                                key={number}
                                className="grid grid-cols-[44px_1fr] gap-4 py-6 sm:grid-cols-[58px_1fr] sm:gap-6"
                            >
                                <span className="pt-1 text-xs tracking-[.16em] text-cyan-200/70">
                                    {number}
                                </span>
                                <div>
                                    <h3 className="text-lg font-medium text-white">
                                        {title}
                                    </h3>
                                    <p className="mt-2 max-w-lg text-sm leading-6 text-slate-400">
                                        {description}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {projects.length > 0 && (
                <section className="mx-auto max-w-[1320px] px-5 py-24 sm:px-8 lg:py-28">
                    <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <p className="text-[10px] font-semibold tracking-[.22em] text-cyan-200 uppercase">
                                Selected work
                            </p>
                            <h2 className="mt-5 text-4xl font-medium tracking-[-.045em] text-white sm:text-5xl">
                                Made for real momentum.
                            </h2>
                        </div>
                        <p className="max-w-md text-sm leading-7 text-slate-400">
                            A few of the challenges we’ve had the opportunity to
                            help move forward.
                        </p>
                    </div>
                    <div className="mt-12 grid gap-5 md:grid-cols-2">
                        {projects.map((project, index) => (
                            <article
                                key={project.id}
                                className="group overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0b0e1a]"
                            >
                                <div
                                    className={`relative aspect-[1.7] overflow-hidden bg-gradient-to-br ${index % 2 === 0 ? 'from-cyan-300/15 via-blue-900/30 to-violet-900/50' : 'from-violet-300/15 via-indigo-900/35 to-slate-950'}`}
                                >
                                    {project.cover_image_path && (
                                        <img
                                            src={`/storage/${project.cover_image_path}`}
                                            alt=""
                                            className="size-full object-cover transition duration-700 group-hover:scale-[1.035]"
                                        />
                                    )}
                                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_55%_48%,rgba(255,255,255,.12),transparent_42%)]" />
                                    <div className="absolute bottom-5 left-5 flex flex-wrap gap-2">
                                        {(project.technologies ?? [])
                                            .slice(0, 4)
                                            .map((technology) => (
                                                <span
                                                    key={technology}
                                                    className="rounded-full border border-white/15 bg-[#080b17]/55 px-3 py-1.5 text-[10px] text-white/80 backdrop-blur"
                                                >
                                                    {technology}
                                                </span>
                                            ))}
                                    </div>
                                </div>
                                <div className="flex items-start justify-between gap-6 p-6">
                                    <div>
                                        <h3 className="text-xl font-medium text-white">
                                            {project.name}
                                        </h3>
                                        <p className="mt-2 max-w-lg text-sm leading-6 text-slate-400">
                                            {project.summary}
                                        </p>
                                    </div>
                                    <span className="grid size-10 shrink-0 place-items-center rounded-full border border-white/10 text-slate-300">
                                        <ArrowUpRight size={16} />
                                    </span>
                                </div>
                            </article>
                        ))}
                    </div>
                </section>
            )}

            {teamMembers.length > 0 && (
                <section className="border-y border-white/[0.07] bg-[#0a0c18]">
                    <div className="mx-auto max-w-[1320px] px-5 py-24 sm:px-8 lg:py-28">
                        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                            <div>
                                <p className="text-[10px] font-semibold tracking-[.22em] text-cyan-200 uppercase">
                                    The people behind the work
                                </p>
                                <h2 className="mt-5 text-4xl font-medium tracking-[-.045em] text-white sm:text-5xl">
                                    Thoughtful people. Shared ownership.
                                </h2>
                            </div>
                            <Link
                                href="/team"
                                className="inline-flex items-center gap-2 text-sm font-medium text-cyan-200 hover:text-white"
                            >
                                Meet the team <ArrowRight size={15} />
                            </Link>
                        </div>
                        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {teamMembers.map((member) => (
                                <article
                                    key={member.id}
                                    className="overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.025]"
                                >
                                    {member.photo_path ? (
                                        <img
                                            src={`/storage/${member.photo_path}`}
                                            alt={member.name}
                                            className="aspect-[1.35] w-full object-cover grayscale-[20%]"
                                        />
                                    ) : (
                                        <div className="grid aspect-[1.35] place-items-center bg-gradient-to-br from-violet-500/15 to-cyan-400/10">
                                            <span className="text-5xl font-light tracking-[-.08em] text-white/40">
                                                {member.name
                                                    .split(' ')
                                                    .map((word) => word[0])
                                                    .slice(0, 2)
                                                    .join('')}
                                            </span>
                                        </div>
                                    )}
                                    <div className="p-5">
                                        <h3 className="font-medium text-white">
                                            {member.name}
                                        </h3>
                                        <p className="mt-1 text-sm text-slate-400">
                                            {member.designation}
                                        </p>
                                    </div>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {testimonials.length > 0 && (
                <section className="mx-auto max-w-[1320px] px-5 py-24 sm:px-8 lg:py-28">
                    <div className="mb-12 max-w-xl">
                        <p className="text-[10px] font-semibold tracking-[.22em] text-cyan-200 uppercase">
                            In good company
                        </p>
                        <h2 className="mt-5 text-4xl font-medium tracking-[-.045em] text-white sm:text-5xl">
                            Partnership that feels like progress.
                        </h2>
                    </div>
                    <div className="grid gap-4 lg:grid-cols-3">
                        {testimonials.map((item) => (
                            <figure
                                key={item.id}
                                className="flex min-h-[250px] flex-col rounded-2xl border border-white/[0.08] bg-white/[0.025] p-6 sm:p-7"
                            >
                                <div
                                    className="flex gap-1 text-cyan-200"
                                    aria-label={
                                        item.rating
                                            ? `${item.rating} out of 5 stars`
                                            : undefined
                                    }
                                >
                                    {Array.from({
                                        length: item.rating ?? 0,
                                    }).map((_, index) => (
                                        <Sparkles key={index} size={13} />
                                    ))}
                                </div>
                                <blockquote className="mt-5 flex-1 text-[15px] leading-7 text-slate-200">
                                    “{item.quote}”
                                </blockquote>
                                <figcaption className="mt-6 border-t border-white/[0.08] pt-4">
                                    <span className="block text-sm font-medium text-white">
                                        {item.author_name}
                                    </span>
                                    <span className="mt-1 block text-xs text-slate-500">
                                        {[item.author_title, item.company_name]
                                            .filter(Boolean)
                                            .join(' · ')}
                                    </span>
                                </figcaption>
                            </figure>
                        ))}
                    </div>
                </section>
            )}

            <section className="px-5 pb-24 sm:px-8 lg:pb-32">
                <div className="relative mx-auto max-w-[1320px] overflow-hidden rounded-[28px] border border-cyan-100/15 bg-gradient-to-br from-[#10172a] via-[#121129] to-[#15112a] px-7 py-14 sm:px-12 sm:py-16 lg:px-16">
                    <div className="pointer-events-none absolute -top-32 -right-10 size-[420px] rounded-full border border-cyan-100/[0.08]" />
                    <div className="pointer-events-none absolute -top-24 -right-2 size-[340px] rounded-full border border-violet-200/[0.09]" />
                    <div className="pointer-events-none absolute -top-12 -right-24 size-[280px] rounded-full bg-violet-400/[0.1] blur-[90px]" />
                    <div className="relative max-w-3xl">
                        <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[10px] tracking-[.18em] text-cyan-100 uppercase">
                            <ShieldCheck size={13} /> Built around your goals
                        </div>
                        <h2 className="mt-6 text-4xl leading-tight font-medium tracking-[-.05em] text-white sm:text-6xl">
                            Have something important to build?
                        </h2>
                        <p className="mt-5 max-w-xl text-sm leading-7 text-slate-300">
                            Bring us the rough idea, the stubborn problem, or
                            the platform that needs a new direction. We’ll start
                            with a conversation.
                        </p>
                        <Link
                            href="/contact"
                            className="mt-8 inline-flex items-center gap-3 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-100"
                        >
                            Start a conversation <ArrowUpRight size={16} />
                        </Link>
                    </div>
                </div>
            </section>
        </>
    );
}
