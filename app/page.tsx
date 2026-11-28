import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  ChartNoAxesColumnIncreasing,
  HeartHandshake,
  MapPin,
  MessageCircleHeart,
  ShieldCheck,
  UsersRound,
} from "lucide-react";
import {
  activityUpdates,
  currentActivities,
  galleryItems,
  helplines,
  projectMetrics,
  projectOverview,
} from "@/data/projectData";
import {
  ActivityUpdates,
  DemoNotice,
  GalleryGrid,
} from "@/components/InteractiveSections";

const iconMap = [
  ChartNoAxesColumnIncreasing,
  MapPin,
  HeartHandshake,
  UsersRound,
];

export default function HomePage() {
  return (
    <main id="main-content" className="min-h-screen bg-slate-50">
      <DemoNotice />
      <section className="overflow-hidden bg-teal-950 text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.2fr_0.8fr] lg:px-8 lg:py-24">
          <div>
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-teal-300/30 bg-teal-900 px-4 py-2 text-sm font-semibold text-teal-100">
              <ShieldCheck aria-hidden="true" className="size-4" />
              AmplifyChange-supported project · Bhutan
            </p>
            <h1 className="max-w-3xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              {projectOverview.name}
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-teal-100 sm:text-xl">
              {projectOverview.mission}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/activities"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-3 font-bold text-slate-950 transition hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                View Current Activities
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
              <Link
                href="/feedback"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/40 px-5 py-3 font-semibold text-white transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <MessageCircleHeart aria-hidden="true" className="size-4" />
                Anonymous Feedback
              </Link>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-md">
            <div className="absolute -left-5 -top-5 size-28 rounded-full bg-amber-300/20 blur-2xl" />
            <div className="relative rounded-[2rem] border border-white/15 bg-white/10 p-7 shadow-2xl backdrop-blur sm:p-9">
              <div className="grid size-16 place-items-center rounded-2xl bg-amber-300 text-teal-950">
                <HeartHandshake aria-hidden="true" className="size-9" />
              </div>
              <p className="mt-7 text-sm font-semibold uppercase tracking-[0.16em] text-teal-200">
                Our shared commitment
              </p>
              <p className="mt-3 text-2xl font-semibold leading-relaxed">
                Respect. Choice. Dignity. Opportunity.
              </p>
              <p className="mt-4 leading-7 text-teal-100">
                Youth and community voices belong at the centre of decisions
                that affect their health and futures.
              </p>
              <div className="mt-7 h-px bg-white/20" />
              <p className="mt-5 text-sm text-teal-200">
                Sexual and reproductive health and rights · Gender equality
              </p>
            </div>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="current-activities-heading"
        className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16"
      >
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-teal-800">
              Join the conversation
            </p>
            <h2
              id="current-activities-heading"
              className="mt-2 text-3xl font-bold tracking-tight text-slate-950"
            >
              Current & upcoming activities
            </h2>
          </div>
          <Link
            href="/activities"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 font-bold text-teal-800 underline decoration-teal-300 underline-offset-4 hover:text-teal-950 focus-visible:outline-2 focus-visible:outline-teal-700"
          >
            All activities <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {currentActivities.map((activity) => (
            <article
              key={activity.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-950">
                <CalendarDays aria-hidden="true" className="size-3.5" />
                {activity.status}
              </span>
              <h3 className="mt-4 text-lg font-bold text-slate-950">
                {activity.title}
              </h3>
              <p className="mt-2 flex items-center gap-2 text-sm text-slate-600">
                <CalendarDays aria-hidden="true" className="size-4" />
                {activity.dateLabel}
              </p>
              <p className="mt-1 flex items-center gap-2 text-sm text-slate-600">
                <MapPin aria-hidden="true" className="size-4" />
                {activity.dzongkhag}
              </p>
              <p className="mt-3 text-sm leading-6 text-slate-700">
                {activity.summary}
              </p>
              <p className="mt-3 text-xs leading-5 text-slate-500">
                Who can join: {activity.audience}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section
        id="progress"
        aria-labelledby="progress-heading"
        className="bg-white py-14 sm:py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-bold uppercase tracking-wider text-teal-800">
              Learning and accountability
            </p>
            <h2
              id="progress-heading"
              className="mt-2 text-3xl font-bold tracking-tight text-slate-950"
            >
              Progress & equity snapshot
            </h2>
            <p className="mt-3 leading-7 text-slate-600">
              We track progress alongside community learning and participation.
              Figures below are demonstration values and must be replaced with
              verified grant reporting.
            </p>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {projectMetrics.map((metric, index) => {
              const Icon = iconMap[index];
              return (
                <article
                  key={metric.label}
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-5"
                >
                  <Icon aria-hidden="true" className="size-6 text-teal-800" />
                  <p className="mt-4 text-3xl font-bold tabular-nums text-slate-950">
                    {metric.value}
                    <span className="text-xl">{metric.suffix}</span>
                  </p>
                  <h3 className="mt-1 font-semibold text-slate-900">
                    {metric.label}
                  </h3>
                  <p className="mt-1 text-sm leading-5 text-slate-600">
                    {metric.description}
                  </p>
                  {index === 0 && (
                    <div
                      className="mt-4 h-2 overflow-hidden rounded-full bg-slate-200"
                      role="progressbar"
                      aria-label={metric.label}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={metric.value}
                    >
                      <div
                        className="h-full rounded-full bg-teal-700"
                        style={{ width: `${metric.value}%` }}
                      />
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section
        aria-labelledby="updates-heading"
        className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16"
      >
        <div className="mb-7">
          <p className="text-sm font-bold uppercase tracking-wider text-teal-800">
            From the field
          </p>
          <h2
            id="updates-heading"
            className="mt-2 text-3xl font-bold tracking-tight text-slate-950"
          >
            Recent activity updates
          </h2>
        </div>
        <ActivityUpdates activities={activityUpdates} />
      </section>

      <section
        aria-labelledby="gallery-preview-heading"
        className="bg-amber-50/70 py-14 sm:py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-bold uppercase tracking-wider text-teal-800">
                Moments of connection
              </p>
              <h2
                id="gallery-preview-heading"
                className="mt-2 text-3xl font-bold tracking-tight text-slate-950"
              >
                A glimpse of our work
              </h2>
            </div>
            <Link
              href="/gallery"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 font-bold text-teal-800 underline decoration-teal-300 underline-offset-4 hover:text-teal-950 focus-visible:outline-2 focus-visible:outline-teal-700"
            >
              Explore gallery <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
          <GalleryGrid items={galleryItems} preview />
          <p className="mt-4 text-xs leading-5 text-slate-600">
            Demo imagery only. Publish photographs only with informed consent
            and approved captions.
          </p>
        </div>
      </section>

      <section
        aria-labelledby="helplines-heading"
        className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16"
      >
        <div className="rounded-3xl bg-teal-950 p-6 text-white sm:p-9">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-bold uppercase tracking-wider text-amber-200">
                Need support now?
              </p>
              <h2
                id="helplines-heading"
                className="mt-2 text-2xl font-bold sm:text-3xl"
              >
                Bhutan emergency & support helplines
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-teal-100">
                For an immediate emergency, call local emergency services.
                Verify helpline scope and availability before relying on
                non-emergency support.
              </p>
            </div>
            <Link
              href="/resources"
              className="inline-flex min-h-10 items-center gap-2 self-start rounded-lg px-3 font-semibold text-amber-200 underline underline-offset-4 hover:text-white sm:self-auto"
            >
              More resources <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {helplines.map((helpline) => (
              <a
                key={helpline.number}
                href={helpline.href}
                className="rounded-xl border border-white/15 bg-white/5 p-4 transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
              >
                <span className="block text-sm text-teal-100">{helpline.name}</span>
                <span className="mt-1 block text-2xl font-bold text-white">
                  {helpline.number}
                </span>
                <span className="mt-2 block text-xs leading-5 text-teal-100">
                  {helpline.description}
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
