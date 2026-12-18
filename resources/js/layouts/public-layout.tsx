import { useState } from 'react';
import type { ReactNode } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { ArrowUpRight, Menu, X } from 'lucide-react';

const links = [
    { href: '/', label: 'Home' },
    { href: '/about', label: 'About' },
    { href: '/services', label: 'Services' },
    { href: '/team', label: 'Team' },
    { href: '/contact', label: 'Contact' },
];

export default function PublicLayout({ children }: { children: ReactNode }) {
    const { url } = usePage();
    const [menuOpen, setMenuOpen] = useState(false);

    return (
        <div className="min-h-screen bg-[#070914] text-white selection:bg-cyan-300 selection:text-slate-950">
            <header className="fixed inset-x-0 top-0 z-50 border-b border-white/[0.07] bg-[#070914]/75 backdrop-blur-2xl">
                <div className="mx-auto flex h-[76px] max-w-[1320px] items-center justify-between px-5 sm:px-8">
                    <Link
                        href="/"
                        className="group flex items-center gap-3"
                        aria-label="Strix Dev home"
                    >
                        <span className="relative grid size-10 place-items-center rounded-xl border border-cyan-200/25 bg-gradient-to-br from-cyan-300/20 to-violet-400/15 shadow-[0_0_28px_rgba(34,211,238,.12)]">
                            <span className="size-3 rotate-45 border-2 border-cyan-200" />
                            <span className="absolute size-1.5 rotate-45 bg-violet-300" />
                        </span>
                        <span className="leading-none">
                            <span className="block text-sm font-semibold tracking-[0.2em]">
                                STRIX
                            </span>
                            <span className="mt-1 block text-[9px] tracking-[0.36em] text-slate-400">
                                DEVELOPMENT
                            </span>
                        </span>
                    </Link>

                    <nav
                        className="hidden items-center gap-8 lg:flex"
                        aria-label="Main navigation"
                    >
                        {links.map((link) => {
                            const active = url.split('?')[0] === link.href;

                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    className={`text-[13px] transition-colors ${active ? 'text-white' : 'text-slate-400 hover:text-white'}`}
                                >
                                    {link.label}
                                </Link>
                            );
                        })}
                    </nav>

                    <Link
                        href="/contact"
                        className="hidden items-center gap-2 rounded-full border border-cyan-200/40 bg-cyan-200/[0.08] px-5 py-2.5 text-xs font-medium text-cyan-100 transition hover:border-cyan-100 hover:bg-cyan-100/15 lg:inline-flex"
                    >
                        Start a project <ArrowUpRight size={15} />
                    </Link>

                    <button
                        type="button"
                        className="grid size-10 place-items-center rounded-xl border border-white/10 text-white lg:hidden"
                        aria-label={
                            menuOpen ? 'Close navigation' : 'Open navigation'
                        }
                        aria-expanded={menuOpen}
                        onClick={() => setMenuOpen((open) => !open)}
                    >
                        {menuOpen ? <X size={18} /> : <Menu size={18} />}
                    </button>
                </div>
                {menuOpen && (
                    <nav
                        className="border-t border-white/[0.07] bg-[#0a0d1b] px-5 py-4 lg:hidden"
                        aria-label="Mobile navigation"
                    >
                        <div className="mx-auto flex max-w-[1320px] flex-col gap-1">
                            {links.map((link) => (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    onClick={() => setMenuOpen(false)}
                                    className="rounded-lg px-3 py-3 text-sm text-slate-300 hover:bg-white/[0.06] hover:text-white"
                                >
                                    {link.label}
                                </Link>
                            ))}
                        </div>
                    </nav>
                )}
            </header>

            <main className="pt-[76px]">{children}</main>

            <footer className="border-t border-white/[0.08] bg-[#060710]">
                <div className="mx-auto grid max-w-[1320px] gap-12 px-5 py-14 sm:px-8 md:grid-cols-[1.3fr_.7fr_.7fr]">
                    <div>
                        <Link
                            href="/"
                            className="inline-flex items-center gap-3"
                            aria-label="Strix Dev home"
                        >
                            <span className="grid size-9 place-items-center rounded-xl border border-cyan-200/25 bg-cyan-200/[0.08]">
                                <span className="size-3 rotate-45 border-2 border-cyan-200" />
                            </span>
                            <span className="text-sm font-semibold tracking-[0.2em]">
                                STRIX DEV
                            </span>
                        </Link>
                        <p className="mt-5 max-w-sm text-sm leading-7 text-slate-400">
                            We design and build thoughtful software for teams
                            ready to move their business forward.
                        </p>
                    </div>
                    <div>
                        <h2 className="text-xs font-semibold tracking-[0.18em] text-slate-200">
                            EXPLORE
                        </h2>
                        <div className="mt-5 flex flex-col gap-3 text-sm text-slate-400">
                            {links.slice(1).map((link) => (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    className="transition hover:text-white"
                                >
                                    {link.label}
                                </Link>
                            ))}
                        </div>
                    </div>
                    <div>
                        <h2 className="text-xs font-semibold tracking-[0.18em] text-slate-200">
                            LET’S BUILD
                        </h2>
                        <p className="mt-5 text-sm leading-7 text-slate-400">
                            Have a product idea, a platform to improve, or a
                            challenge to solve?
                        </p>
                        <Link
                            href="/contact"
                            className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-cyan-200 hover:text-white"
                        >
                            Talk with our team <ArrowUpRight size={15} />
                        </Link>
                    </div>
                </div>
                <div className="border-t border-white/[0.06]">
                    <div className="mx-auto flex max-w-[1320px] flex-col gap-2 px-5 py-5 text-[11px] text-slate-500 sm:px-8 md:flex-row md:items-center md:justify-between">
                        <span>
                            © {new Date().getFullYear()} Strix Dev Private
                            Limited. All rights reserved.
                        </span>
                        <span>Thoughtfully engineered. Built to last.</span>
                    </div>
                </div>
            </footer>
        </div>
    );
}
