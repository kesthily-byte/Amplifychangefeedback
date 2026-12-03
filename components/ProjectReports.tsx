"use client";

import { Download, Eye, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { ProjectReport } from "@/lib/supabase";
import RevealOnScroll from "@/components/RevealOnScroll";

export default function ProjectReports({
  reports,
}: {
  reports: ProjectReport[];
}) {
  const [previewReport, setPreviewReport] = useState<ProjectReport | null>(null);

  useEffect(() => {
    if (!previewReport) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setPreviewReport(null);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [previewReport]);

  return (
    <>
      <ul
        className={`grid gap-4 ${
          reports.length === 1 ? "grid-cols-1" : "sm:grid-cols-2"
        }`}
      >
        {reports.map((report, index) => (
          <li key={report.id} className="min-w-0">
            <RevealOnScroll delay={index * 80}>
              <article className="flex h-full flex-wrap items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md sm:p-5">
              <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-rose-50 text-rose-700">
                <Download aria-hidden="true" className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="truncate font-bold text-slate-950">
                  {report.title}
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  {report.quarter_label} · {report.file_size}
                </p>
              </div>
              <div className="ml-auto flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewReport(report)}
                  className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-teal-800 px-3 py-2 text-sm font-semibold text-teal-900 transition hover:bg-teal-50 active:scale-95 focus-visible:outline-2 focus-visible:outline-teal-700"
                >
                  <Eye aria-hidden="true" className="size-4" />
                  Preview
                </button>
                <a
                  href={report.file_url}
                  target="_blank"
                  rel="noreferrer"
                  download
                  className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800 transition hover:border-teal-800 hover:text-teal-900 active:scale-95 focus-visible:outline-2 focus-visible:outline-teal-700"
                >
                  <Download aria-hidden="true" className="size-4" />
                  Download
                </a>
              </div>
              </article>
            </RevealOnScroll>
          </li>
        ))}
      </ul>

      {previewReport && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/75 p-3 backdrop-blur-sm sm:p-6"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setPreviewReport(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="report-preview-title"
            className="flex h-[min(90vh,60rem)] w-full max-w-6xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-4 py-3 sm:px-6">
              <div className="min-w-0">
                <h2
                  id="report-preview-title"
                  className="truncate font-bold text-slate-950"
                >
                  {previewReport.title}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  {previewReport.quarter_label}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewReport(null)}
                aria-label="Close report preview"
                className="grid size-10 shrink-0 place-items-center rounded-lg text-slate-600 transition hover:bg-slate-100 active:scale-95"
              >
                <X aria-hidden="true" className="size-5" />
              </button>
            </div>
            <iframe
              key={previewReport.id}
              src={previewReport.file_url}
              title={`PDF preview: ${previewReport.title}`}
              className="min-h-0 flex-1"
            />
          </section>
        </div>
      )}
    </>
  );
}
