"use client";

import {
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  MapPin,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type {
  ActivityCategory,
  GalleryCategory,
  GalleryItem,
  ProjectActivity,
} from "@/data/projectData";
import RevealOnScroll from "@/components/RevealOnScroll";

const demoNote =
  "Demonstration content — replace with verified project information before publishing.";

export function DemoNotice() {
  return (
    <aside className="mx-auto mb-6 max-w-7xl rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-950">
      <strong>Content review:</strong> {demoNote}
    </aside>
  );
}

function CategoryBadge({ category }: { category: string }) {
  return (
    <span className="inline-flex rounded-full bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-900">
      {category}
    </span>
  );
}

function ActivityCard({
  activity,
  onRead,
}: {
  activity: ProjectActivity;
  onRead: (activity: ProjectActivity) => void;
}) {
  return (
    <article className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <CategoryBadge category={activity.category} />
        <span className="text-xs font-semibold text-slate-500">{activity.status}</span>
      </div>
      <h3 className="mt-4 text-lg font-bold leading-snug text-slate-950">
        {activity.title}
      </h3>
      <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-600">
        <CalendarDays aria-hidden="true" className="size-4 shrink-0" />
        {activity.dateLabel}
      </p>
      <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-600">
        <MapPin aria-hidden="true" className="size-4 shrink-0" />
        {activity.dzongkhag}
      </p>
      <p className="mt-3 flex-1 text-sm leading-6 text-slate-700">
        {activity.summary}
      </p>
      <p className="mt-3 text-xs leading-5 text-slate-500">
        Who can join: {activity.audience}
      </p>
      <button
        type="button"
        onClick={() => onRead(activity)}
        className="mt-4 inline-flex min-h-10 items-center gap-2 self-start rounded-lg px-2 text-sm font-bold text-teal-800 underline decoration-teal-300 underline-offset-4 hover:text-teal-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
      >
        Read more <ArrowRight aria-hidden="true" className="size-4" />
      </button>
    </article>
  );
}

function ActivityDialog({
  activity,
  onClose,
}: {
  activity: ProjectActivity | null;
  onClose: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!activity) return;
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "Tab" && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        const first = focusable.item(0);
        const last = focusable.item(focusable.length - 1);
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [activity, onClose]);

  if (!activity) return null;
  return (
    <div
      className="fixed inset-0 z-[70] grid place-items-center overflow-y-auto bg-slate-950/60 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="activity-dialog-title"
        className="my-auto w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <CategoryBadge category={activity.category} />
            <h2
              id="activity-dialog-title"
              className="mt-3 text-2xl font-bold leading-tight text-slate-950"
            >
              {activity.title}
            </h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close activity details"
            className="grid size-10 shrink-0 place-items-center rounded-lg text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-teal-700"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>
        <p className="mt-4 text-sm leading-6 text-slate-700">{activity.details}</p>
        <dl className="mt-5 grid gap-3 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="font-semibold text-slate-500">Date</dt>
            <dd className="mt-1 text-slate-900">{activity.dateLabel}</dd>
          </div>
          <div>
            <dt className="font-semibold text-slate-500">Location</dt>
            <dd className="mt-1 text-slate-900">{activity.dzongkhag}</dd>
          </div>
          <div>
            <dt className="font-semibold text-slate-500">Who can join</dt>
            <dd className="mt-1 text-slate-900">{activity.audience}</dd>
          </div>
          <div>
            <dt className="font-semibold text-slate-500">Status</dt>
            <dd className="mt-1 text-slate-900">{activity.status}</dd>
          </div>
        </dl>
      </section>
    </div>
  );
}

export function ActivityUpdates({
  activities,
}: {
  activities: ProjectActivity[];
}) {
  const [category, setCategory] = useState<"All" | ActivityCategory>("All");
  const [selected, setSelected] = useState<ProjectActivity | null>(null);
  const categories: Array<"All" | ActivityCategory> = [
    "All",
    "Outreach",
    "Training",
    "Advocacy",
    "Milestone",
  ];
  const filtered =
    category === "All"
      ? activities
      : activities.filter((activity) => activity.category === category);

  return (
    <>
      <div className="mb-5 flex flex-wrap gap-2" aria-label="Filter activity updates">
        {categories.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={category === item}
            onClick={() => setCategory(item)}
            className={`min-h-10 rounded-full border px-4 py-2 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
              category === item
                ? "border-teal-800 bg-teal-800 text-white"
                : "border-slate-300 bg-white text-slate-700 hover:border-teal-600"
            }`}
          >
            {item}
          </button>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((activity, index) => (
          <RevealOnScroll key={activity.id} delay={index * 70}>
            <ActivityCard activity={activity} onRead={setSelected} />
          </RevealOnScroll>
        ))}
        {filtered.length === 0 && (
          <p className="col-span-full rounded-xl bg-white p-6 text-slate-600">
            No updates found for this category.
          </p>
        )}
      </div>
      <ActivityDialog activity={selected} onClose={() => setSelected(null)} />
    </>
  );
}

const galleryCategories: Array<"All" | GalleryCategory> = [
  "All",
  "Workshops",
  "Youth Peer Educators",
  "Community Dialogues",
];

export function GalleryGrid({
  items,
  preview = false,
}: {
  items: GalleryItem[];
  preview?: boolean;
}) {
  const [category, setCategory] = useState<"All" | GalleryCategory>("All");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const lightboxRef = useRef<HTMLDivElement>(null);
  const closeLightboxRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const filtered =
    category === "All"
      ? items
      : items.filter((item) => item.category === category);
  const visible = preview ? filtered.slice(0, 3) : filtered;
  const active = activeIndex === null ? null : filtered[activeIndex];

  useEffect(() => {
    if (!active) return;
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeLightboxRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveIndex(null);
      if (event.key === "ArrowRight") {
        event.preventDefault();
        setActiveIndex((index) =>
          index === null ? 0 : (index + 1) % filtered.length,
        );
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        setActiveIndex((index) =>
          index === null
            ? 0
            : (index - 1 + filtered.length) % filtered.length,
        );
      }
      if (event.key === "Tab" && lightboxRef.current) {
        const focusable = lightboxRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        const first = focusable.item(0);
        const last = focusable.item(focusable.length - 1);
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [active, filtered.length]);

  return (
    <>
      {!preview && (
        <div className="mb-6 flex flex-wrap gap-2" aria-label="Filter gallery">
          {galleryCategories.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={category === item}
              onClick={() => {
                setCategory(item);
                setActiveIndex(null);
              }}
              className={`min-h-10 rounded-full border px-4 py-2 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                category === item
                  ? "border-teal-800 bg-teal-800 text-white"
                  : "border-slate-300 bg-white text-slate-700 hover:border-teal-600"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      )}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((item) => {
          const index = filtered.findIndex((entry) => entry.id === item.id);
          return (
            <RevealOnScroll key={item.id} delay={index * 70}>
              <button
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`View photo: ${item.alt}`}
              className="group w-full overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              <span
                role="img"
                aria-label={item.alt}
                className="block aspect-[4/3] bg-slate-200 bg-cover bg-center transition-transform duration-500 group-hover:scale-105"
                style={{ backgroundImage: `url("${item.imageUrl}")` }}
              />
              <span className="block p-4">
                <span className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-950">{item.title}</span>
                  <span className="text-xs text-slate-500">{item.dzongkhag}</span>
                </span>
                <span className="mt-1 block text-sm leading-6 text-slate-600">
                  {item.caption}
                </span>
              </span>
              </button>
            </RevealOnScroll>
          );
        })}
      </div>

      {active && (
        <div
          ref={lightboxRef}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/95 p-3 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label="Gallery image"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setActiveIndex(null);
          }}
        >
          <button
            ref={closeLightboxRef}
            type="button"
            onClick={() => setActiveIndex(null)}
            aria-label="Close image"
            className="absolute right-4 top-4 z-10 grid size-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-white"
          >
            <X aria-hidden="true" className="size-6" />
          </button>
          <button
            type="button"
            onClick={() =>
              setActiveIndex(
                activeIndex === null
                  ? 0
                  : (activeIndex - 1 + filtered.length) % filtered.length,
              )
            }
            aria-label="Previous image"
            className="absolute left-2 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-white sm:left-5"
          >
            <ArrowLeft aria-hidden="true" className="size-5" />
          </button>
          <figure className="mx-auto flex max-h-full w-full max-w-5xl flex-col items-center">
            <div
              role="img"
              aria-label={active.alt}
              className="h-[65vh] max-h-[75vh] w-full bg-contain bg-center bg-no-repeat"
              style={{ backgroundImage: `url("${active.imageUrl}")` }}
            />
            <figcaption className="mt-4 text-center text-white">
              <span className="block text-lg font-bold">{active.title}</span>
              <span className="mt-1 block text-sm text-slate-200">
                {active.caption} · {active.dzongkhag}
              </span>
            </figcaption>
          </figure>
          <button
            type="button"
            onClick={() =>
              setActiveIndex(
                activeIndex === null ? 0 : (activeIndex + 1) % filtered.length,
              )
            }
            aria-label="Next image"
            className="absolute right-2 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-white sm:right-5"
          >
            <ArrowRight aria-hidden="true" className="size-5" />
          </button>
          <p className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1 text-xs text-slate-300">
            Use arrow keys to browse <ArrowDownRight aria-hidden="true" className="size-3" />
          </p>
        </div>
      )}
    </>
  );
}

export function ActivityExplorer({
  activities,
}: {
  activities: ProjectActivity[];
}) {
  const [dzongkhag, setDzongkhag] = useState("All Dzongkhags");
  const [category, setCategory] = useState("All activity types");
  const locations = [
    "All Dzongkhags",
    ...Array.from(new Set(activities.map((activity) => activity.dzongkhag))),
  ];
  const categories = [
    "All activity types",
    "Outreach",
    "Training",
    "Advocacy",
    "Milestone",
  ];
  const filtered = activities.filter(
    (activity) =>
      (dzongkhag === "All Dzongkhags" || activity.dzongkhag === dzongkhag) &&
      (category === "All activity types" || activity.category === category),
  );
  const [selected, setSelected] = useState<ProjectActivity | null>(null);

  return (
    <>
      <div className="mb-6 grid gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2">
        <label className="text-sm font-semibold text-slate-800">
          Filter by Dzongkhag
          <select
            value={dzongkhag}
            onChange={(event) => setDzongkhag(event.target.value)}
            className="mt-2 min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-4 focus:ring-teal-700/15"
          >
            {locations.map((location) => (
              <option key={location}>{location}</option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold text-slate-800">
          Filter by activity type
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="mt-2 min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-4 focus:ring-teal-700/15"
          >
            {categories.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((activity, index) => (
          <RevealOnScroll key={activity.id} delay={index * 70}>
            <ActivityCard activity={activity} onRead={setSelected} />
          </RevealOnScroll>
        ))}
        {filtered.length === 0 && (
          <p className="rounded-xl bg-white p-6 text-slate-600">
            No activities match these filters.
          </p>
        )}
      </div>
      <ActivityDialog activity={selected} onClose={() => setSelected(null)} />
    </>
  );
}
