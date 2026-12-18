import { Head, Link } from '@inertiajs/react';
import { ArrowRight, Linkedin, Sparkles } from 'lucide-react';
import type { PublicTeamMember } from '@/types/public';

export default function Team({
    teamMembers,
    seo = {},
}: {
    teamMembers: PublicTeamMember[];
    seo?: { title?: string | null; description?: string | null };
}) {
    return (
        <>
            <Head title={seo.title || 'Our team'}>
                <meta
                    name="description"
                    content={
                        seo.description ||
                        'Meet the people at Strix Dev who bring product ideas to life.'
                    }
                />
            </Head>
            <section className="relative overflow-hidden border-b border-white/[0.07]">
                <div className="absolute top-0 -right-36 size-[520px] rounded-full bg-violet-400/[0.1] blur-[120px]" />
                <div className="relative mx-auto max-w-[1320px] px-5 py-24 sm:px-8 lg:py-32">
                    <p className="text-[10px] font-semibold tracking-[.22em] text-cyan-200 uppercase">
                        The people behind the work
                    </p>
                    <h1 className="mt-6 max-w-4xl text-5xl leading-[1.02] font-medium tracking-[-.06em] text-white sm:text-7xl">
                        Small details. Shared ownership.
                    </h1>
                    <p className="mt-7 max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
                        We bring curious minds and complementary skills together
                        to turn complex challenges into useful, enduring
                        software.
                    </p>
                </div>
            </section>
            {teamMembers.length > 0 ? (
                <section className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 lg:py-24">
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {teamMembers.map((member) => (
                            <article
                                key={member.id}
                                className="overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.025]"
                            >
                                {member.photo_path ? (
                                    <img
                                        src={`/storage/${member.photo_path}`}
                                        alt={member.name}
                                        className="aspect-[1.22] w-full object-cover"
                                    />
                                ) : (
                                    <div className="grid aspect-[1.22] place-items-center bg-gradient-to-br from-cyan-200/[0.09] to-violet-300/[0.13]">
                                        <span className="text-6xl font-light tracking-[-.08em] text-white/50">
                                            {member.name
                                                .split(' ')
                                                .map((word) => word[0])
                                                .slice(0, 2)
                                                .join('')}
                                        </span>
                                    </div>
                                )}
                                <div className="p-6">
                                    <div className="flex items-start justify-between gap-4">
                                        <div>
                                            <h2 className="text-lg font-medium text-white">
                                                {member.name}
                                            </h2>
                                            <p className="mt-1 text-sm text-cyan-100/75">
                                                {member.designation}
                                            </p>
                                        </div>
                                        {member.social_links?.linkedin && (
                                            <a
                                                href={
                                                    member.social_links.linkedin
                                                }
                                                target="_blank"
                                                rel="noreferrer"
                                                aria-label={`${member.name} on LinkedIn`}
                                                className="grid size-9 place-items-center rounded-full border border-white/10 text-slate-400 hover:text-white"
                                            >
                                                <Linkedin size={15} />
                                            </a>
                                        )}
                                    </div>
                                    {member.bio && (
                                        <p className="mt-4 text-sm leading-6 text-slate-400">
                                            {member.bio}
                                        </p>
                                    )}
                                    {member.skills?.length ? (
                                        <div className="mt-5 flex flex-wrap gap-2">
                                            {member.skills
                                                .slice(0, 5)
                                                .map((skill) => (
                                                    <span
                                                        key={skill}
                                                        className="rounded-full border border-white/10 px-3 py-1 text-[10px] text-slate-300"
                                                    >
                                                        {skill}
                                                    </span>
                                                ))}
                                        </div>
                                    ) : null}
                                </div>
                            </article>
                        ))}
                    </div>
                </section>
            ) : (
                <section className="mx-auto max-w-[1320px] px-5 py-20 sm:px-8 lg:py-28">
                    <div className="mx-auto max-w-2xl rounded-3xl border border-white/[0.08] bg-white/[0.025] px-7 py-12 text-center">
                        <span className="mx-auto grid size-12 place-items-center rounded-2xl border border-cyan-100/15 bg-cyan-100/[0.06] text-cyan-100">
                            <Sparkles size={20} />
                        </span>
                        <h2 className="mt-6 text-2xl font-medium text-white">
                            A good team starts with a good conversation.
                        </h2>
                        <p className="mt-3 text-sm leading-7 text-slate-400">
                            We’re preparing our team profiles. Until then, tell
                            us about the work you have in mind and we’ll connect
                            you with the right people.
                        </p>
                        <Link
                            href="/contact"
                            className="mt-7 inline-flex items-center gap-2 text-sm font-medium text-cyan-200 hover:text-white"
                        >
                            Get in touch <ArrowRight size={15} />
                        </Link>
                    </div>
                </section>
            )}
        </>
    );
}
