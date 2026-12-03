"use client";

import { useEffect, useRef, useState } from "react";

const SECTIONS = [
  { id: "description", label: "Overview" },
  { id: "objectives", label: "Objectives" },
  { id: "activities", label: "Activities" },
  { id: "location", label: "Across Bhutan" },
  { id: "gallery", label: "Activity Pictures" },
  { id: "reports", label: "Quarterly Reports" },
];

export default function ProjectSectionNav() {
  const [activeSection, setActiveSection] = useState("description");
  const [shareStatus, setShareStatus] = useState<"idle" | "copied" | "error">(
    "idle",
  );
  const statusTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const observedSections = SECTIONS.map(({ id }) =>
      document.getElementById(id),
    ).filter((section): section is HTMLElement => section !== null);
    if (!observedSections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleSections = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (left, right) =>
              left.boundingClientRect.top - right.boundingClientRect.top,
          );
        if (visibleSections[0]) {
          setActiveSection(visibleSections[0].target.id);
        }
      },
      {
        rootMargin: "-15% 0px -70% 0px",
        threshold: 0,
      },
    );

    observedSections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(
    () => () => {
      if (statusTimer.current) clearTimeout(statusTimer.current);
    },
    [],
  );

  const scrollToSection = (
    event: React.MouseEvent<HTMLAnchorElement>,
    id: string,
  ) => {
    const section = document.getElementById(id);
    if (!section) return;

    event.preventDefault();
    section.scrollIntoView({ behavior: "smooth", block: "start" });
    window.history.replaceState(null, "", `#${id}`);
    setActiveSection(id);
  };

  const shareProfile = async () => {
    try {
      if (!navigator.clipboard) {
        throw new Error("Clipboard access is unavailable in this browser.");
      }

      const url = new URL(window.location.href);
      url.hash = "";
      await navigator.clipboard.writeText(url.toString());
      setShareStatus("copied");
    } catch (error) {
      console.error("Could not copy the project profile link.", error);
      setShareStatus("error");
    }

    if (statusTimer.current) clearTimeout(statusTimer.current);
    statusTimer.current = setTimeout(() => setShareStatus("idle"), 2500);
  };

  return (
    <nav
      aria-label="Project sections"
      className="sticky top-0 z-30 mt-6 border-b border-slate-200 bg-white/95 shadow-xs backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-6 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {SECTIONS.map(({ id, label }) => (
            <a
              aria-current={activeSection === id ? "location" : undefined}
              className={`shrink-0 border-b-2 py-3.5 text-xs transition-colors sm:text-sm ${
                activeSection === id
                  ? "border-rose-600 font-bold text-rose-600"
                  : "border-transparent font-medium text-slate-500 hover:text-slate-900"
              }`}
              href={`#${id}`}
              key={id}
              onClick={(event) => scrollToSection(event, id)}
            >
              {label}
            </a>
          ))}
        </div>

        <button
          className="shrink-0 whitespace-nowrap rounded-lg px-2 py-2 text-xs font-bold text-slate-600 transition-colors hover:text-rose-700 active:scale-95 sm:text-sm"
          onClick={shareProfile}
          type="button"
        >
          {shareStatus === "copied"
            ? "Link copied"
            : shareStatus === "error"
              ? "Copy failed"
              : (
                <>
                  <span className="sm:hidden">Share</span>
                  <span className="hidden sm:inline">Share Profile</span>
                </>
              )}
        </button>
        <span aria-live="polite" className="sr-only">
          {shareStatus === "copied"
            ? "Project link copied to clipboard."
            : shareStatus === "error"
              ? "Could not copy project link."
              : ""}
        </span>
        {shareStatus === "copied" && (
          <span
            role="status"
            className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white shadow-lg"
          >
            Profile link copied
          </span>
        )}
      </div>
    </nav>
  );
}
