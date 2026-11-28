"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Languages, Menu, ShieldAlert, X } from "lucide-react";
import { useState } from "react";
import { useSiteContext } from "./SiteContext";

const labels = {
  en: {
    home: "Home",
    activities: "Current Activities",
    progress: "Progress & Impact",
    gallery: "Gallery",
    resources: "Resources & Helplines",
    feedback: "Share Feedback",
    quickExit: "Quick Exit",
    menu: "Open navigation",
    close: "Close navigation",
    skip: "Skip to content",
  },
  dz: {
    home: "གཙོ་ངོས།",
    activities: "ད་ལྟོའི་ལས་སྣ།",
    progress: "ཡར་རྒྱས་དང་གྲུབ་འབྲས།",
    gallery: "པར་མཛོད།",
    resources: "ཐོན་ཁུངས་དང་རོགས་རམ་ཨང་།",
    feedback: "བསམ་འཆར་གནང་།",
    quickExit: "མགྱོགས་པར་ཕྱིར་ཐོན།",
    menu: "འགྲུལ་ལམ་ཁ་ཕྱེ།",
    close: "འགྲུལ་ལམ་ཁ་བསྡམ།",
    skip: "ནང་དོན་ལུ་མཆོང་།",
  },
} as const;

const links = [
  { href: "/", key: "home" },
  { href: "/activities", key: "activities" },
  { href: "/activities#progress", key: "progress" },
  { href: "/gallery", key: "gallery" },
  { href: "/resources", key: "resources" },
] as const;

export default function Navbar() {
  const pathname = usePathname();
  const { language, setLanguage, quickExit } = useSiteContext();
  const t = labels[language];
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only fixed left-4 top-4 z-[60] rounded-lg bg-white px-4 py-3 text-teal-950 focus:not-sr-only focus:outline-2 focus:outline-teal-700"
      >
        {t.skip}
      </a>
      <header className="sticky top-0 z-50 border-b border-teal-950/10 bg-white/95 shadow-sm backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex min-h-[4.5rem] items-center justify-between gap-3">
            <Link
              href="/"
              className="flex min-w-0 items-center gap-2 font-bold text-teal-950 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-700"
              aria-label="Youth, Choice & Equality — Home"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-teal-800 text-white">
                <ShieldAlert aria-hidden="true" className="size-5" />
              </span>
              <span className="hidden max-w-44 truncate text-sm sm:block">
                Youth, Choice & Equality
              </span>
            </Link>

            <nav aria-label="Main navigation" className="hidden items-center gap-1 xl:flex">
              {links.map((link) => (
                <Link
                  key={link.key}
                  href={link.href}
                  aria-current={pathname === link.href ? "page" : undefined}
                  className={`rounded-lg px-2.5 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                    pathname === link.href
                      ? "bg-teal-50 text-teal-900"
                      : "text-slate-700 hover:bg-slate-100 hover:text-teal-900"
                  }`}
                >
                  {t[link.key]}
                </Link>
              ))}
              <Link
                href="/feedback"
                aria-current={pathname === "/feedback" ? "page" : undefined}
                className="ml-1 inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-amber-400 px-3 py-2 text-sm font-bold text-slate-950 transition hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
              >
                {t.feedback}
                <ArrowUpRight aria-hidden="true" className="size-4" />
              </Link>
            </nav>

            <div className="ml-auto flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => setLanguage(language === "en" ? "dz" : "en")}
                aria-label="Switch language: English | རྫོང་ཁ"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 sm:px-3 sm:text-sm"
              >
                <Languages aria-hidden="true" className="size-4" />
                <span className="sm:hidden">EN</span>
                <span className="hidden sm:inline">English | རྫོང་ཁ</span>
              </button>
              <button
                type="button"
                onClick={quickExit}
                className="inline-flex min-h-11 items-center justify-center rounded-lg bg-red-600 px-3 py-2 text-xs font-bold text-white shadow-sm hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 sm:text-sm"
              >
                {t.quickExit}
              </button>
              <button
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                aria-label={menuOpen ? t.close : t.menu}
                aria-expanded={menuOpen}
                aria-controls="mobile-navigation"
                className="inline-flex size-11 items-center justify-center rounded-lg text-slate-800 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 xl:hidden"
              >
                {menuOpen ? (
                  <X aria-hidden="true" className="size-5" />
                ) : (
                  <Menu aria-hidden="true" className="size-5" />
                )}
              </button>
            </div>
          </div>

          <nav
            id="mobile-navigation"
            aria-label="Mobile navigation"
            hidden={!menuOpen}
            className="border-t border-slate-200 py-2 xl:hidden"
          >
            {[...links, { href: "/feedback", key: "feedback" as const }].map(
              (link) => (
                <Link
                  key={link.key}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  aria-current={pathname === link.href ? "page" : undefined}
                  className={`block min-h-11 rounded-lg px-3 py-2 text-sm font-semibold ${
                    link.key === "feedback"
                      ? "mt-1 bg-amber-100 text-amber-950"
                      : "text-slate-800 hover:bg-slate-100"
                  }`}
                >
                  {t[link.key]}
                </Link>
              ),
            )}
          </nav>
        </div>
      </header>
    </>
  );
}
