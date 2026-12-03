 "use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

interface ProjectOption {
  id: string;
  slug: string;
  title: string;
}

export default function ProjectProfileTabs({
  projects,
  currentSlug,
}: {
  projects: ProjectOption[];
  currentSlug: string;
}) {
  const router = useRouter();

  return (
    <nav
      aria-label="Project navigation"
      className="border-b border-slate-200 bg-white"
    >
      <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <Link
            href="/projects"
            className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg px-1 text-sm font-semibold text-slate-700 hover:text-teal-900 focus-visible:outline-2 focus-visible:outline-teal-700"
          >
            ← All Projects
          </Link>
          <div className="hidden min-w-0 items-center gap-1.5 overflow-x-auto md:flex">
            {projects.map((project) => (
              <Link
                key={project.id}
                href={`/projects/${encodeURIComponent(project.slug)}`}
                aria-current={project.slug === currentSlug ? "page" : undefined}
                className={`max-w-56 shrink-0 truncate rounded-full px-3 py-2 text-xs font-semibold transition-all duration-200 active:scale-95 ${
                  project.slug === currentSlug
                    ? "bg-teal-950 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-teal-50 hover:text-teal-900"
                }`}
              >
                {project.title || "Untitled project"}
              </Link>
            ))}
          </div>
        </div>

        <label className="mt-2 block md:hidden">
          <span className="sr-only">Choose project</span>
          <select
            value={currentSlug}
            onChange={(event) =>
              router.push(
                `/projects/${encodeURIComponent(event.target.value)}`,
              )
            }
            className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-900 focus:outline-2 focus:outline-offset-2 focus:outline-teal-700"
          >
            {projects.map((project) => (
              <option key={project.id} value={project.slug}>
                {project.title || "Untitled project"}
              </option>
            ))}
          </select>
        </label>
      </div>
    </nav>
  );
}