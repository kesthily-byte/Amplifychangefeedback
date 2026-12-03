import type { Metadata } from "next";
import {
  ArrowRight,
  CheckCircle2,
  CircleDot,
  Clock3,
  Route,
} from "lucide-react";
import Link from "next/link";
import { ActivityExplorer, DemoNotice } from "@/components/InteractiveSections";
import RevealOnScroll from "@/components/RevealOnScroll";
import {
  activityUpdates,
  currentActivities,
  projectMetrics,
  projectPhases,
} from "@/data/projectData";

export const metadata: Metadata = {
  title: "Activities & Progress",
  description:
    "Explore project phases, upcoming activities, and illustrative progress measures.",
};

const phaseStyles = {
  Completed: {
    badge: "bg-emerald-100 text-emerald-900",
    Icon: CheckCircle2,
  },
  "In Progress": {
    badge: "bg-amber-100 text-amber-950",
    Icon: CircleDot,
  },
  Upcoming: {
    badge: "bg-slate-200 text-slate-800",
    Icon: Clock3,
  },
} as const;

export default function ActivitiesPage() {
  const allActivities = [...currentActivities, ...activityUpdates].sort(
    (first, second) => second.date.localeCompare(first.date),
  );

  return (
    <main id="main-content" className="min-h-screen bg-slate-50">
      <DemoNotice />
      <RevealOnScroll>
      <header className="bg-teal-950 text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-amber-200">
            <Route aria-hidden="true" className="size-4" />
            Our work, step by step
          </p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">
            Activities & progress
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-teal-100">
            Follow the project journey, see upcoming opportunities, and explore
            how learning and community participation shape our work.
          </p>
          <Link
            href="/feedback"
            className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#2874B2] px-4 py-2.5 font-bold text-white hover:bg-[#1F5C8E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Share feedback <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </header>
      </RevealOnScroll>

      <RevealOnScroll>
      <section
        aria-labelledby="roadmap-heading"
        className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"
      >
        <div className="max-w-2xl">
          <p className="text-sm font-bold uppercase tracking-wider text-teal-800">
            Project roadmap
          </p>
          <h2
            id="roadmap-heading"
            className="mt-2 text-3xl font-bold tracking-tight text-slate-950"
          >
            From listening to shared learning
          </h2>
        </div>
        <ol className="mt-8 grid gap-4 md:grid-cols-2">
          {projectPhases.map((phase, index) => {
            const { badge, Icon } = phaseStyles[phase.status];
            return (
              <li
                key={phase.id}
              >
                <RevealOnScroll delay={index * 80}>
                <article className="relative h-full rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md sm:p-6">
                <div className="flex items-start gap-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-teal-100 font-bold text-teal-950">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0 flex-1">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${badge}`}
                    >
                      <Icon aria-hidden="true" className="size-3.5" />
                      {phase.status}
                    </span>
                    <h3 className="mt-3 text-lg font-bold text-slate-950">
                      {phase.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-slate-700">
                      {phase.description}
                    </p>
                    <p className="mt-3 text-xs font-semibold text-slate-500">
                      {phase.period}
                    </p>
                  </div>
                </div>
                </article>
                </RevealOnScroll>
              </li>
            );
          })}
        </ol>
      </section>
      </RevealOnScroll>

      <RevealOnScroll>
      <section
        id="progress"
        aria-labelledby="impact-heading"
        className="bg-white py-12"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2
            id="impact-heading"
            className="text-3xl font-bold tracking-tight text-slate-950"
          >
            Progress & impact snapshot
          </h2>
          <p className="mt-2 max-w-2xl leading-7 text-slate-600">
            These example measures demonstrate how approved grant milestones
            could be presented. They are not verified project results.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {projectMetrics.map((metric, index) => (
              <RevealOnScroll key={metric.label} delay={index * 70}>
              <article
                className="h-full rounded-2xl border border-slate-200 bg-slate-50 p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
              >
                <p className="text-sm font-semibold text-slate-600">
                  {metric.label}
                </p>
                <p className="mt-2 text-3xl font-bold tabular-nums text-teal-950">
                  {metric.value}
                  {metric.suffix}
                </p>
                <p className="mt-1 text-sm text-slate-600">{metric.description}</p>
                {index === 0 && (
                  <div
                    className="mt-4 h-2 rounded-full bg-slate-200"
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
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>
      </RevealOnScroll>

      <RevealOnScroll>
      <section
        aria-labelledby="activity-log-heading"
        className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"
      >
        <div className="mb-7">
          <p className="text-sm font-bold uppercase tracking-wider text-teal-800">
            Learn with us
          </p>
          <h2
            id="activity-log-heading"
            className="mt-2 text-3xl font-bold tracking-tight text-slate-950"
          >
            Activity log
          </h2>
          <p className="mt-2 max-w-2xl leading-7 text-slate-600">
            Filter project updates by Dzongkhag or activity type. Event details
            are sample content and must be confirmed before sharing.
          </p>
        </div>
        <ActivityExplorer activities={allActivities} />
      </section>
      </RevealOnScroll>
    </main>
  );
}
