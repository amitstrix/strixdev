import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    Compass,
    HeartHandshake,
    Lightbulb,
    Target,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';

const values = [
    {
        icon: Compass,
        title: 'Clarity before code',
        body: 'We ask better questions early, make trade-offs visible, and keep every decision connected to the reason behind the work.',
    },
    {
        icon: HeartHandshake,
        title: 'Ownership together',
        body: 'Good outcomes come from close partnership. We share context, invite feedback, and treat your product like a long-term responsibility.',
    },
    {
        icon: Lightbulb,
        title: 'Care in the details',
        body: 'The small choices matter: accessible interfaces, dependable edge cases, readable systems, and a finish that feels considered.',
    },
    {
        icon: Target,
        title: 'Progress with purpose',
        body: 'We focus on what will make the biggest difference for your people, your operations, and the future you are working toward.',
    },
];

export default function About({
    content = {},
    seo = {},
}: {
    content?: { mission?: string; vision?: string };
    seo?: { title?: string | null; description?: string | null };
}) {
    const reduceMotion = useReducedMotion();

    return (
        <>
            <Head title={seo.title || 'About Strix Dev'}>
                <meta
                    name="description"
                    content={
                        seo.description ||
                        'Meet Strix Dev Private Limited and learn how our team approaches product design and software engineering.'
                    }
                />
            </Head>
            <section className="relative overflow-hidden border-b border-white/[0.07]">
                <div className="absolute -top-28 -right-40 size-[540px] rounded-full bg-violet-500/[0.12] blur-[120px]" />
                <div className="relative mx-auto max-w-[1320px] px-5 py-24 sm:px-8 lg:py-32">
                    <motion.div
                        initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        className="max-w-4xl"
                    >
                        <p className="text-[10px] font-semibold tracking-[.22em] text-cyan-200 uppercase">
                            About Strix Dev
                        </p>
                        <h1 className="mt-6 text-5xl leading-[1.02] font-medium tracking-[-.06em] text-white sm:text-7xl">
                            Technology with a human point of view.
                        </h1>
                        <p className="mt-7 max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
                            Strix Dev Private Limited is a software development
                            company focused on turning ambitious ideas and
                            difficult workflows into digital products people can
                            rely on.
                        </p>
                    </motion.div>
                </div>
            </section>

            <section className="mx-auto grid max-w-[1320px] gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[.82fr_1.18fr] lg:py-28">
                <div>
                    <p className="text-[10px] font-semibold tracking-[.22em] text-cyan-200 uppercase">
                        Why we exist
                    </p>
                    <h2 className="mt-5 text-4xl font-medium tracking-[-.045em] text-white sm:text-5xl">
                        Make complex work feel possible.
                    </h2>
                </div>
                <div className="space-y-6 text-sm leading-8 text-slate-400 sm:text-base">
                    <p>
                        Technology should open up better ways to work. We help
                        organizations move from scattered tools and ambitious
                        plans to useful, well-engineered software that fits the
                        way their teams operate.
                    </p>
                    <p>
                        Our work spans strategy, design, web development,
                        integrations, and ongoing improvement. We choose the
                        right shape for the problem, explain the trade-offs, and
                        build with the people who will use what we create.
                    </p>
                    <div className="grid gap-4 border-t border-white/[0.08] pt-7 sm:grid-cols-2">
                        <div>
                            <p className="text-[10px] font-semibold tracking-[.18em] text-violet-200 uppercase">
                                Our mission
                            </p>
                            <p className="mt-3 text-sm leading-7 text-slate-300">
                                {content.mission ||
                                    'Create dependable digital products that help good ideas become meaningful progress.'}
                            </p>
                        </div>
                        <div>
                            <p className="text-[10px] font-semibold tracking-[.18em] text-cyan-200 uppercase">
                                Our vision
                            </p>
                            <p className="mt-3 text-sm leading-7 text-slate-300">
                                {content.vision ||
                                    'A world where technology makes ambitious work clearer, more human, and more possible.'}
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            <section className="border-y border-white/[0.07] bg-[#0a0c18]">
                <div className="mx-auto max-w-[1320px] px-5 py-20 sm:px-8 lg:py-28">
                    <div className="max-w-2xl">
                        <p className="text-[10px] font-semibold tracking-[.22em] text-cyan-200 uppercase">
                            What guides us
                        </p>
                        <h2 className="mt-5 text-4xl font-medium tracking-[-.045em] text-white sm:text-5xl">
                            The way we work is part of what we build.
                        </h2>
                    </div>
                    <div className="mt-12 grid gap-4 sm:grid-cols-2">
                        {values.map(({ icon: Icon, title, body }, index) => (
                            <article
                                key={title}
                                className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-7 sm:p-8"
                            >
                                <div className="flex items-center justify-between">
                                    <span className="grid size-11 place-items-center rounded-xl border border-cyan-100/15 bg-cyan-100/[0.06] text-cyan-100">
                                        <Icon size={20} strokeWidth={1.6} />
                                    </span>
                                    <span className="text-xs tracking-[.16em] text-slate-600">
                                        0{index + 1}
                                    </span>
                                </div>
                                <h3 className="mt-7 text-xl font-medium text-white">
                                    {title}
                                </h3>
                                <p className="mt-3 max-w-lg text-sm leading-7 text-slate-400">
                                    {body}
                                </p>
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            <section className="mx-auto grid max-w-[1320px] gap-10 px-5 py-20 sm:px-8 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:py-28">
                <div>
                    <p className="text-[10px] font-semibold tracking-[.22em] text-cyan-200 uppercase">
                        Our expertise
                    </p>
                    <h2 className="mt-5 text-4xl font-medium tracking-[-.045em] text-white sm:text-5xl">
                        A practical blend of product and engineering.
                    </h2>
                    <p className="mt-5 max-w-lg text-sm leading-7 text-slate-400">
                        We bring the right mix of people and technology to each
                        engagement, from the first workshop through launch and
                        the work that follows.
                    </p>
                    <Link
                        href="/services"
                        className="mt-7 inline-flex items-center gap-2 text-sm font-medium text-cyan-200 hover:text-white"
                    >
                        Explore our services <ArrowRight size={15} />
                    </Link>
                </div>
                <div className="grid grid-cols-2 gap-3">
                    {[
                        'Web platforms',
                        'Product engineering',
                        'API & integrations',
                        'Design systems',
                        'Modernization',
                        'Ongoing care',
                    ].map((item, index) => (
                        <div
                            key={item}
                            className={`flex min-h-28 flex-col justify-between rounded-2xl border border-white/[0.08] p-5 ${index % 2 ? 'bg-violet-300/[0.04]' : 'bg-cyan-200/[0.035]'}`}
                        >
                            <span className="text-[10px] tracking-[.16em] text-slate-500">
                                0{index + 1}
                            </span>
                            <span className="text-sm font-medium text-slate-200">
                                {item}
                            </span>
                        </div>
                    ))}
                </div>
            </section>

            <section className="px-5 pb-24 sm:px-8">
                <div className="mx-auto flex max-w-[1320px] flex-col gap-6 rounded-3xl border border-white/[0.08] bg-gradient-to-r from-cyan-300/[0.08] to-violet-300/[0.08] p-8 sm:flex-row sm:items-center sm:justify-between sm:p-12">
                    <div>
                        <h2 className="text-2xl font-medium text-white sm:text-3xl">
                            Let’s make the next thing matter.
                        </h2>
                        <p className="mt-2 text-sm text-slate-400">
                            Tell us what you want to change, improve, or bring
                            to life.
                        </p>
                    </div>
                    <Link
                        href="/contact"
                        className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-cyan-100"
                    >
                        Talk with us <ArrowRight size={15} />
                    </Link>
                </div>
            </section>
        </>
    );
}
