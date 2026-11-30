"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, LoaderCircle } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import LhaksamSplash from "@/components/LhaksamSplash";
import RevealOnScroll from "@/components/RevealOnScroll";
import { supabase, type Project } from "@/lib/supabase";

function getProgressColor(percent: number) {
  if (percent < 40) return "bg-rose-600";
  if (percent < 75) return "bg-amber-500";
  return "bg-[#0b3b24]";
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [startIndex, setStartIndex] = useState(0);
  const [isSliding, setIsSliding] = useState(false);
  const [introFinished, setIntroFinished] = useState(false);
  const handleIntroFinish = useCallback(() => setIntroFinished(true), []);

  useEffect(() => {
    let active = true;
    void supabase
      .from("projects")
      .select("*")
      .order("display_order", { ascending: true })
      .then(({ data, error: queryError }) => {
        if (!active) return;
        if (queryError) setError(queryError.message);
        else {
          setProjects((data ?? []) as Project[]);
          setStartIndex(0);
        }
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  function slide(direction: -1 | 1) {
    setIsSliding(true);
    window.setTimeout(() => {
      setStartIndex((current) =>
        Math.min(Math.max(0, projects.length - 4), Math.max(0, current + direction)),
      );
      window.setTimeout(() => setIsSliding(false), 80);
    }, 100);
  }

  const visibleProjects = projects.slice(startIndex, startIndex + 4);
  const revealCards = introFinished && !loading;
  return (
    <main id="main-content" className="min-h-screen bg-slate-50">
      <LhaksamSplash onFinish={handleIntroFinish} />
      <RevealOnScroll>
      <header
        className={`relative overflow-hidden bg-white px-4 pb-4 pt-6 text-center transition-all duration-700 ease-out sm:px-6 sm:pb-6 sm:pt-8 ${
          introFinished ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
        }`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'%3E%3Cpath d='M20 0 40 20 20 40 0 20Z' fill='none' stroke='%230b3b24' stroke-width='1'/%3E%3C/svg%3E\")",
            backgroundSize: "40px 40px",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-b from-transparent to-slate-50/70"
        />
        <div className="relative z-10 mx-auto max-w-3xl">
          <Image
            src="/images/lhaksam-logo.png"
            alt="Lhak-Sam"
            width={240}
            height={96}
            className="mx-auto mb-2 h-16 w-auto sm:mb-3 sm:h-24"
          />
          <p className="text-lg font-bold text-slate-900 sm:text-xl">
            Lhak-Sam{" "}
            <span className="font-semibold italic">
              (Bhutan Network of People Living with HIV and AIDS)
            </span>
          </p>
          <p className="mt-1 mb-4 text-sm italic text-slate-600 sm:mb-6 sm:text-base">
            United in solidarity and action for an HIV- and AIDS-free Bhutan by 2030.
          </p>
          <h1 className="font-serif text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Current Projects
          </h1>
        </div>
      </header>
      </RevealOnScroll>

      <section
        aria-label="Current projects"
        className="mx-auto max-w-7xl px-6 pb-12"
      >
        <div className="relative">
          {loading ? (
            <div className="flex min-h-72 items-center justify-center gap-3 text-sm font-medium text-slate-600">
              <LoaderCircle aria-hidden="true" className="size-5 animate-spin text-emerald-900" />
              Loading projects…
            </div>
          ) : error ? (
            <p role="alert" className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-rose-800">
              Project information could not be loaded. Please try again later.
            </p>
          ) : projects.length === 0 ? (
            <p className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
              There are no projects to display right now.
            </p>
          ) : (
            <>
              <RevealOnScroll delay={100}>
              <div
                className={`grid grid-cols-1 gap-6 transition-opacity duration-200 sm:grid-cols-2 lg:grid-cols-4 ${
                  isSliding ? "opacity-50" : "opacity-100"
                }`}
                aria-live="polite"
              >
                {visibleProjects.map((project, index) => (
                  <Link
                    key={project.id}
                    href={`/projects/${encodeURIComponent(project.slug)}`}
                    prefetch={true}
                    className={`flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-all duration-700 ease-out hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b3b24] ${
                      revealCards
                        ? "translate-y-0 opacity-100"
                        : "translate-y-4 opacity-0"
                    }`}
                    style={{ transitionDelay: `${(index + 1) * 100}ms` }}
                  >
                    <div className="relative h-40 bg-[#0b3b24] sm:h-48">
                      {project.cover_image_url && (
                        <Image
                          src={project.cover_image_url}
                          alt=""
                          fill
                          unoptimized
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                          className="object-cover"
                        />
                      )}
                      <span className="absolute bottom-3 left-3 rounded-full bg-slate-900/75 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
                        {project.current_stage}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div>
                        <h2 className="mb-1.5 text-lg font-bold text-slate-900">
                          {project.title}
                        </h2>
                        <p className="mb-4 line-clamp-3 text-xs leading-relaxed text-slate-600">
                          {project.short_tagline}
                        </p>
                      </div>
                      <div>
                        <div className="mb-4 flex items-center gap-3">
                          <div
                            className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200"
                            role="progressbar"
                            aria-label="Project progress"
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={project.progress_percent ?? 0}
                          >
                            <div
                              className={`h-full rounded-full ${getProgressColor(project.progress_percent ?? 0)}`}
                              style={{
                                width: `${Math.min(100, Math.max(0, project.progress_percent ?? 0))}%`,
                              }}
                            />
                          </div>
                          <span className="text-xs font-bold text-slate-800">
                            {project.progress_percent ?? 0}%
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5">
                        <div className="flex min-w-0 items-center">
                          {project.donor_logo_url ? (
                            <Image
                              src={project.donor_logo_url}
                              alt={project.donor_name}
                              width={110}
                              height={32}
                              unoptimized
                              className="h-8 max-w-[110px] object-contain"
                            />
                          ) : (
                            <span className="truncate text-xs font-extrabold uppercase tracking-wider text-slate-800">
                              {project.donor_name}
                            </span>
                          )}
                        </div>
                        <span
                          className="whitespace-nowrap rounded-full border border-slate-200/80 bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-800 transition hover:bg-[#0b3b24] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b3b24]"
                        >
                          View Project Details
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
              </RevealOnScroll>

              {projects.length > 4 && (
                <>
                  <button
                    type="button"
                    onClick={() => slide(-1)}
                    disabled={startIndex === 0 || isSliding}
                    aria-label="Show previous projects"
                    className="absolute -left-4 top-1/2 z-10 hidden size-11 -translate-y-1/2 place-items-center rounded-full border border-slate-200 bg-white text-emerald-950 shadow-md transition hover:bg-emerald-50 disabled:pointer-events-none disabled:opacity-0 md:flex sm:-left-5"
                  >
                    <ChevronLeft aria-hidden="true" className="size-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => slide(1)}
                    disabled={startIndex >= projects.length - 4 || isSliding}
                    aria-label="Show more projects"
                    className="absolute -right-4 top-1/2 z-10 hidden size-11 -translate-y-1/2 place-items-center rounded-full border border-slate-200 bg-white text-emerald-950 shadow-md transition hover:bg-emerald-50 disabled:pointer-events-none disabled:opacity-0 md:flex sm:-right-5"
                  >
                    <ChevronRight aria-hidden="true" className="size-5" />
                  </button>
                </>
              )}
            </>
          )}
        </div>
      </section>
    </main>
  );
}
