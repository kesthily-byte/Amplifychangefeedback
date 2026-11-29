import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Download,
  Mail,
  MapPin,
  MessageCircleHeart,
  Phone,
  Wallet,
} from "lucide-react";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import AcrossBhutanSection from "@/components/AcrossBhutanSection";
import ImpactStatsCard from "@/components/ImpactStatsCard";
import RevealOnScroll from "@/components/RevealOnScroll";
import {
  FeedbackModalProvider,
  FeedbackModalTrigger,
} from "@/components/FeedbackModal";
import ProjectGallery from "@/components/ProjectGallery";
import ProjectSectionNav from "@/components/ProjectSectionNav";
import {
  supabase,
  type Project,
  type ProjectGalleryItem,
  type ProjectReport,
} from "@/lib/supabase";

function displayDate(value: string) {
  if (!value) return "To be confirmed";
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("en", {
        month: "short",
        year: "numeric",
      }).format(date);
}

function MetadataItem({
  label,
  children,
  icon,
}: {
  label: string;
  children: React.ReactNode;
  icon: React.ReactNode;
}) {
  return (
    <div className="min-w-0 p-4 sm:p-5">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
        <span className="text-rose-700">{icon}</span>
        {label}
      </div>
      <div className="mt-2 text-sm leading-6 text-slate-900">{children}</div>
    </div>
  );
}

async function ProjectDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { data: projectData, error: projectError } = await supabase
    .from("projects")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (!projectData && !projectError) notFound();

  if (projectError || !projectData) {
    return (
      <main id="main-content" className="min-h-[65vh] bg-slate-50 px-4 py-16">
        <div className="mx-auto max-w-2xl rounded-3xl border border-rose-200 bg-white p-8 text-center">
          <h1 className="text-2xl font-bold text-slate-950">Project details unavailable</h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            We couldn&apos;t load this project right now. Please try again later.
          </p>
          <Link href="/projects" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-teal-950 px-4 py-2.5 text-sm font-bold text-white hover:bg-teal-800">
            <ArrowLeft aria-hidden="true" className="size-4" /> All Projects
          </Link>
        </div>
      </main>
    );
  }

  const project = projectData as Project;
  const [projectListResult, galleryResult, reportsResult] = await Promise.all([
    supabase
      .from("projects")
      .select("id, slug, title, display_order")
      .order("display_order", { ascending: true }),
    supabase
      .from("project_gallery")
      .select("*")
      .eq("project_id", project.id)
      .order("activity_date", { ascending: false }),
    supabase
      .from("project_reports")
      .select("*")
      .eq("project_id", project.id)
      .order("published_date", { ascending: false }),
  ]);
  const projectList = (projectListResult.data ?? []) as Pick<
    Project,
    "id" | "slug" | "title" | "display_order"
  >[];
  const gallery = (galleryResult.data ?? []) as ProjectGalleryItem[];
  const reports = (reportsResult.data ?? []) as ProjectReport[];
  const progress = Math.min(100, Math.max(0, project.progress_percent ?? 0));

  return (
    <FeedbackModalProvider
      projectTitle={project.title}
      projectSlug={project.slug}
      recipientEmail={project.officer_email}
    >
      <main id="main-content" className="min-h-screen bg-slate-50 pb-24">
      <nav
        aria-label="Project navigation"
        className="border-b border-slate-200 bg-white"
      >
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <Link
              href="/projects"
              className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-teal-900 focus-visible:outline-2 focus-visible:outline-teal-700"
            >
              <ArrowLeft aria-hidden="true" className="size-4" />
              All Projects
            </Link>
            <span className="hidden h-6 w-px bg-slate-200 sm:block" />
            <div className="flex min-w-0 gap-1.5 overflow-x-auto py-1">
              {projectList.map((item) => (
                <Link
                  key={item.id}
                  href={`/projects/${encodeURIComponent(item.slug)}`}
                  aria-current={item.slug === project.slug ? "page" : undefined}
                  className={`max-w-56 shrink-0 truncate rounded-full px-3 py-2 text-xs font-semibold transition ${
                    item.slug === project.slug
                      ? "bg-teal-950 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-teal-50 hover:text-teal-900"
                  }`}
                >
                  {item.title || "Untitled project"}
                </Link>
              ))}
            </div>
          </div>
          <FeedbackModalTrigger
            className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-rose-700 px-4 py-2 text-sm font-bold text-white transition hover:bg-rose-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700"
          >
            <MessageCircleHeart aria-hidden="true" className="size-4" />
            Community Feedback
          </FeedbackModalTrigger>
        </div>
      </nav>

      <section className="relative isolate overflow-hidden bg-teal-950 py-10 text-white lg:flex lg:h-[430px] lg:items-center">
        {project.cover_image_url && (
          <Image
            src={project.cover_image_url}
            alt=""
            fill
            priority
            unoptimized
            sizes="100vw"
            className="-z-20 object-cover"
          />
        )}
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/65 via-black/50 to-black/60" />
        <div className="mx-auto w-full max-w-6xl px-6">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div
              className={`${(project.impact_stats ?? []).length > 0 ? "lg:col-span-8" : "lg:col-span-12"}`}
            >
              <p className="inline-flex items-center rounded-full border border-rose-200/30 bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-rose-200">
                • Project profile
              </p>
              <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
                {project.title}
              </h1>
              {project.short_tagline && (
                <p className="mt-4 max-w-3xl text-lg leading-8 text-white/85 sm:text-xl">
                  {project.short_tagline}
                </p>
              )}

              <div className="mt-8 rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-md sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-white/85 sm:text-sm">
                  <span className="inline-flex items-center gap-2">
                    <CalendarDays aria-hidden="true" className="size-4" />
                    {displayDate(project.start_date)}
                  </span>
                  <span className="rounded-full bg-rose-600 px-3 py-1.5 font-bold text-white">
                    {project.current_stage || "In progress"} · {progress}%
                  </span>
                  <span>{displayDate(project.end_date)}</span>
                </div>
                <div
                  className="relative mt-4 h-2 rounded-full bg-white/25"
                  role="progressbar"
                  aria-label="Project timeline progress"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={progress}
                >
                  <div
                    className="h-full rounded-full bg-rose-500"
                    style={{ width: `${progress}%` }}
                  />
                  <span
                    className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-rose-500 shadow"
                    style={{ left: `${progress}%` }}
                    aria-hidden="true"
                  />
                </div>
              </div>
            </div>

            {(project.impact_stats ?? []).length > 0 && (
              <ImpactStatsCard
                key={project.id}
                impactStats={project.impact_stats ?? []}
              />
            )}
          </div>
        </div>
      </section>

      <RevealOnScroll>
        <section aria-label="Project information" className="border-b border-slate-200 bg-white shadow-sm">
        <div className="mx-auto grid max-w-7xl divide-y divide-slate-200 sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4 lg:px-8">
          <MetadataItem label="Donor" icon={<CheckCircle2 aria-hidden="true" className="size-4" />}>
            <span className="font-semibold">{project.donor_name || "Not specified"}</span>
            {project.donor_logo_url && (
              <Image
                src={project.donor_logo_url}
                alt={project.donor_name || "Project donor"}
                width={150}
                height={36}
                unoptimized
                className="mt-2.5 h-9 max-w-[150px] object-contain"
              />
            )}
          </MetadataItem>
          <MetadataItem label="Project period" icon={<CalendarDays aria-hidden="true" className="size-4" />}>
            <span className="font-semibold">{displayDate(project.start_date)} – {displayDate(project.end_date)}</span>
          </MetadataItem>
          <MetadataItem label="Total budget" icon={<Wallet aria-hidden="true" className="size-4" />}>
            <span className="font-semibold">{project.budget || "Not specified"}</span>
          </MetadataItem>
          <MetadataItem label="Project officer" icon={<MapPin aria-hidden="true" className="size-4" />}>
            <p className="font-semibold">{project.officer_name || "Not specified"}</p>
            {project.officer_role && <p className="text-xs text-slate-600">{project.officer_role}</p>}
            {project.officer_email && (
              <a className="mt-1 inline-flex items-center gap-1.5 text-xs text-teal-800 hover:underline" href={`mailto:${project.officer_email}`}>
                <Mail aria-hidden="true" className="size-3.5" />{project.officer_email}
              </a>
            )}
            {project.officer_phone && (
              <a className="mt-1 flex items-center gap-1.5 text-xs text-teal-800 hover:underline" href={`tel:${project.officer_phone}`}>
                <Phone aria-hidden="true" className="size-3.5" />{project.officer_phone}
              </a>
            )}
          </MetadataItem>
        </div>
      </section>
      </RevealOnScroll>

      <ProjectSectionNav />

      <section className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-8 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-12 lg:px-8">
        <div className="space-y-8 lg:col-span-7">
          <RevealOnScroll>
          <section aria-labelledby="upcoming-activities-heading">
            <p className="text-xs font-bold uppercase tracking-wider text-rose-700">
              JOIN THE CONVERSATION
            </p>
            <h2
              id="upcoming-activities-heading"
              className="mt-1 mb-4 text-xl font-bold text-slate-900 sm:text-2xl"
            >
              Upcoming activities
            </h2>
            {(project.upcoming_activities ?? []).length > 0 ? (
              <div className="space-y-4">
                {project.upcoming_activities?.map((item, index) => (
                  <article
                    key={`${index}-${item.title}`}
                    className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
                  >
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200/70 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900">
                      <CalendarDays aria-hidden="true" className="size-3.5" />
                      {item.status || "Upcoming"}
                    </span>
                    <h3 className="text-lg font-bold text-slate-900 sm:text-xl">
                      {item.title}
                    </h3>
                    <div className="space-y-1.5 text-sm text-slate-600">
                      <p className="flex items-center gap-2">
                        <CalendarDays
                          aria-hidden="true"
                          className="size-4 shrink-0"
                        />
                        {item.date}
                      </p>
                      <p className="flex items-center gap-2">
                        <MapPin
                          aria-hidden="true"
                          className="size-4 shrink-0"
                        />
                        {item.location}
                      </p>
                    </div>
                    <p className="whitespace-pre-line pt-1 text-sm leading-relaxed text-slate-600">
                      {item.description}
                    </p>
                    <p className="border-t border-slate-100 pt-2 text-xs text-slate-500">
                      Who can join: {item.audience}
                    </p>
                  </article>
                ))}
              </div>
            ) : (
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                <p className="text-sm leading-relaxed text-slate-600">
                  Upcoming activities will be shared here soon.
                </p>
              </article>
            )}
          </section>
          </RevealOnScroll>

          <RevealOnScroll>
          <section id="description" aria-labelledby="description-heading" className="scroll-mt-20">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-rose-700">About the project</p>
            <h2 id="description-heading" className="mt-2 text-2xl font-bold tracking-tight text-slate-950">Project description</h2>
            {project.description ? (
              <p className="mt-4 whitespace-pre-line text-base leading-8 text-slate-700">{project.description}</p>
            ) : (
              <p className="mt-4 text-sm text-slate-500">Project description will be added soon.</p>
            )}
          </section>
          </RevealOnScroll>

          {project.goal && (
            <RevealOnScroll>
            <section aria-labelledby="goal-heading" className="rounded-3xl border border-rose-200 bg-gradient-to-br from-rose-50 to-white p-6 sm:p-7">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-rose-700">Our goal</p>
              <h2 id="goal-heading" className="mt-2 text-xl font-bold text-slate-950">The change we are working toward</h2>
              <p className="mt-3 text-sm leading-7 text-slate-700">{project.goal}</p>
            </section>
            </RevealOnScroll>
          )}

          <RevealOnScroll>
          <section id="objectives" aria-labelledby="objectives-heading" className="scroll-mt-20">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-rose-700">What guides the work</p>
            <h2 id="objectives-heading" className="mt-2 text-2xl font-bold tracking-tight text-slate-950">Project objectives</h2>
            {(project.objectives ?? []).length > 0 ? (
              <ul className="mt-4 space-y-3">
                {project.objectives.map((objective, index) => (
                  <li key={`${index}-${objective}`} className="flex gap-3 rounded-xl border border-slate-200 bg-white p-4 text-sm leading-6 text-slate-700 shadow-sm">
                    <CheckCircle2 aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-rose-700" />
                    {objective}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-slate-500">Project objectives will be added soon.</p>
            )}
          </section>
          </RevealOnScroll>

          <section id="activities" aria-labelledby="activities-heading" className="scroll-mt-20">
            <RevealOnScroll>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-rose-700">How we work</p>
            <h2 id="activities-heading" className="mt-2 text-2xl font-bold tracking-tight text-slate-950">Key activities</h2>
            </RevealOnScroll>
            {(project.activities ?? []).length > 0 ? (
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {project.activities.map((activity, index) => (
                  <RevealOnScroll key={`${index}-${activity.title}`} delay={(index + 1) * 100}>
                  <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    {activity.image_url ? (
                      <div className="relative aspect-[16/9] bg-slate-100">
                        <Image src={activity.image_url} alt="" fill unoptimized sizes="(max-width: 640px) 100vw, 50vw" className="object-cover" />
                      </div>
                    ) : (
                      <div className="h-2 bg-gradient-to-r from-teal-800 to-rose-600" />
                    )}
                    <div className="p-5">
                      <h3 className="font-bold text-slate-950">{activity.title}</h3>
                      <p className="mt-2 text-sm leading-6 text-slate-600">{activity.description}</p>
                    </div>
                  </article>
                  </RevealOnScroll>
                ))}
              </div>
            ) : (
              <RevealOnScroll><p className="mt-4 text-sm text-slate-500">Project activities will be added soon.</p></RevealOnScroll>
            )}
          </section>
        </div>

        <aside id="location" className="space-y-6 self-start scroll-mt-20 lg:sticky lg:top-20 lg:col-span-5">
          <RevealOnScroll>
          <AcrossBhutanSection activeDzongkhags={project.active_dzongkhags || []} />
          </RevealOnScroll>
        </aside>
      </section>

      <RevealOnScroll>
        <ProjectGallery items={gallery} hasError={Boolean(galleryResult.error)} />
      </RevealOnScroll>

      <RevealOnScroll>
      <section id="reports" aria-labelledby="reports-heading" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="mb-6">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-rose-700">Transparency & learning</p>
          <h2 id="reports-heading" className="mt-2 text-2xl font-bold tracking-tight text-slate-950">Quarterly reports</h2>
        </div>
        {reportsResult.error ? (
          <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">Quarterly reports could not be loaded.</p>
        ) : reports.length ? (
          <ul className="grid gap-4 md:grid-cols-2">
            {reports.map((report) => (
              <li key={report.id} className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-rose-50 text-rose-700">
                  <Download aria-hidden="true" className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-bold text-slate-950">{report.title}</h3>
                  <p className="mt-1 text-xs text-slate-500">{report.quarter_label} · {report.file_size}</p>
                </div>
                <a
                  href={report.file_url}
                  target="_blank"
                  rel="noreferrer"
                  download
                  className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800 hover:border-teal-800 hover:text-teal-900 focus-visible:outline-2 focus-visible:outline-teal-700"
                >
                  <Download aria-hidden="true" className="size-4" />
                  <span className="hidden sm:inline">Download</span>
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            No quarterly reports have been published yet.
          </p>
        )}
      </section>
      </RevealOnScroll>

      <FeedbackModalTrigger
        className="fixed bottom-5 right-4 z-40 inline-flex min-h-12 items-center gap-2 rounded-full bg-rose-700 px-5 py-3 text-sm font-bold text-white shadow-xl shadow-rose-950/25 transition hover:bg-rose-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700 sm:bottom-7 sm:right-7"
      >
        <MessageCircleHeart aria-hidden="true" className="size-4" />
        Community Feedback
        <ArrowRight aria-hidden="true" className="size-4" />
      </FeedbackModalTrigger>
      </main>
    </FeedbackModalProvider>
  );
}

export default function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="grid min-h-[65vh] place-items-center bg-slate-50 px-4">
          <p className="text-sm font-medium text-slate-600">Loading project details…</p>
        </main>
      }
    >
      <ProjectDetailContent params={params} />
    </Suspense>
  );
}
