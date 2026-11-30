"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import type { ImpactStat } from "@/lib/supabase";

export default function ImpactStatsCard({
  impactStats,
}: {
  impactStats: ImpactStat[];
}) {
  const [impactStartIndex, setImpactStartIndex] = useState(0);
  const visibleStats = impactStats.slice(impactStartIndex, impactStartIndex + 4);

  return (
    <section
      aria-labelledby="impact-heading"
      className="flex flex-col rounded-2xl border border-white/60 bg-white/85 p-5 text-slate-900 shadow-lg backdrop-blur-md lg:col-span-4 lg:max-h-[360px]"
    >
      <div className="mb-3 flex items-center justify-between">
        <div>
          <p className="shrink-0 text-[10px] font-bold uppercase tracking-widest text-rose-700">
            Project snapshot
          </p>
          <h2
            id="impact-heading"
            className="mt-1 shrink-0 text-base font-bold text-slate-900"
          >
            Impact at a glance
          </h2>
        </div>
        {impactStats.length > 4 && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Show previous impact stats"
              onClick={() =>
                setImpactStartIndex((i) => Math.max(0, i - 1))
              }
              disabled={impactStartIndex === 0}
              className="rounded-full bg-white/90 p-1.5 text-slate-700 shadow-xs transition hover:bg-white disabled:opacity-35"
            >
              <ChevronUp aria-hidden="true" className="size-4" />
            </button>
            <button
              type="button"
              aria-label="Show next impact stats"
              onClick={() =>
                setImpactStartIndex((i) =>
                  Math.min(impactStats.length - 4, i + 1),
                )
              }
              disabled={impactStartIndex + 4 >= impactStats.length}
              className="rounded-full bg-white/90 p-1.5 text-slate-700 shadow-xs transition hover:bg-white disabled:opacity-35"
            >
              <ChevronDown aria-hidden="true" className="size-4" />
            </button>
          </div>
        )}
      </div>
      <div className="grid grid-cols-2 gap-2.5 lg:flex lg:flex-col lg:space-y-2">
        {visibleStats.map((stat, index) => (
          <article
            key={`${impactStartIndex + index}-${stat.label}`}
            className="flex min-w-0 items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white/75 px-3 py-2.5 lg:w-full lg:px-3.5 lg:py-2"
          >
            <p className="text-[11px] font-semibold leading-tight text-slate-700 lg:text-xs">
              {stat.label === "Refferals" ? "Referrals" : stat.label}
            </p>
            <p className="shrink-0 text-lg font-extrabold text-rose-600 lg:text-xl">{stat.value}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
