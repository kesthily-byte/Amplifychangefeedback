"use client";

import { useMemo, useState } from "react";
import boundaryData from "@/data/bhutan-dzongkhags.json";
import { BHUTAN_DZONGKHAGS } from "@/lib/supabase";

interface Dzongkhag {
  name: string;
  aliases: string[];
}

interface DistrictFeature {
  name: string;
  coordinates: number[][][];
}

interface AcrossBhutanSectionProps {
  activeDzongkhags?: string[];
}

const DZONGKHAG_ALIASES: Record<string, string[]> = {
  Chukha: ["Chhukha"],
  Thimphu: ["Thimpu"],
  "Pema Gatshel": ["Pemagatshel"],
};

const DZONGKHAGS: Dzongkhag[] = BHUTAN_DZONGKHAGS.map((name) => ({
  name,
  aliases: DZONGKHAG_ALIASES[name] ?? [],
}));

const DISTRICT_FEATURES = boundaryData.features as DistrictFeature[];
const MAP_WIDTH = 800;
const MAP_HEIGHT = 440;
const MAP_PADDING = 12;

function normalizeName(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function findDzongkhag(rawName: string) {
  const normalized = normalizeName(rawName);
  return DZONGKHAGS.find((dzongkhag) =>
    [dzongkhag.name, ...dzongkhag.aliases].some(
      (name) => normalizeName(name) === normalized,
    ),
  );
}

const positions = DISTRICT_FEATURES.flatMap((feature) =>
  feature.coordinates.flat(),
);
const longitudes = positions.map(([longitude]) => longitude);
const latitudes = positions.map(([, latitude]) => latitude);
const minLongitude = Math.min(...longitudes);
const maxLongitude = Math.max(...longitudes);
const minLatitude = Math.min(...latitudes);
const maxLatitude = Math.max(...latitudes);
const mapScale = Math.min(
  (MAP_WIDTH - MAP_PADDING * 2) / (maxLongitude - minLongitude),
  (MAP_HEIGHT - MAP_PADDING * 2) / (maxLatitude - minLatitude),
);
const mapOffsetX =
  (MAP_WIDTH - (maxLongitude - minLongitude) * mapScale) / 2;
const mapOffsetY =
  (MAP_HEIGHT - (maxLatitude - minLatitude) * mapScale) / 2;

function getMapPath(rings: number[][][]) {
  return rings
    .map((ring) =>
      ring
        .map(([longitude, latitude], index) => {
          const x = mapOffsetX + (longitude - minLongitude) * mapScale;
          const y = mapOffsetY + (maxLatitude - latitude) * mapScale;
          return `${index === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`;
        })
        .join(" ") + " Z",
    )
    .join(" ");
}

export default function AcrossBhutanSection({
  activeDzongkhags: projectDzongkhags = [],
}: AcrossBhutanSectionProps) {
  const [selectedName, setSelectedName] = useState<string | null>(null);
  const [hoveredName, setHoveredName] = useState<string | null>(null);

  const activeNames = useMemo(() => {
    const active = new Set(projectDzongkhags.map(normalizeName));
    return DZONGKHAGS.filter((dzongkhag) =>
      [dzongkhag.name, ...dzongkhag.aliases].some((name) =>
        active.has(normalizeName(name)),
      ),
    );
  }, [projectDzongkhags]);

  const highlightedName = hoveredName ?? selectedName;
  const inspectedDzongkhag = DZONGKHAGS.find(
    (dzongkhag) => dzongkhag.name === highlightedName,
  );
  const inspectedIsActive = activeNames.some(
    (dzongkhag) => dzongkhag.name === inspectedDzongkhag?.name,
  );

  return (
    <section className="max-w-5xl mx-auto p-6 md:p-10 bg-white rounded-2xl border border-slate-200/80 shadow-sm">
      <div className="mb-6">
        <p className="text-xs font-bold tracking-widest text-amber-600 uppercase mb-1">
          WHERE WE WORK
        </p>
        <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-2">
          Across Bhutan
        </h2>
        <p className="text-sm text-slate-500">
          Highlighted areas show the project&apos;s active Dzongkhags. Tap or
          click a Dzongkhag to inspect.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200/90 bg-slate-50/40 p-5 md:p-6">
        <div className="flex justify-between text-[11px] font-semibold tracking-wider text-slate-400 uppercase mb-2 px-2">
          <span>WEST</span>
          <span>CENTRAL</span>
          <span>EAST</span>
        </div>

        <div className="relative flex justify-center items-center py-2">
          <svg
            aria-label="Map of Bhutan's 20 Dzongkhags"
            className="w-full max-w-2xl h-auto overflow-visible"
            role="img"
            viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
          >
            {DISTRICT_FEATURES.map((feature) => {
              const dzongkhag = findDzongkhag(feature.name);
              if (!dzongkhag) return null;

              const isSelected = highlightedName === dzongkhag.name;
              const isActive = activeNames.some(
                (active) => active.name === dzongkhag.name,
              );

              return (
                <path
                  aria-label={dzongkhag.name}
                  aria-pressed={selectedName === dzongkhag.name}
                  className="cursor-pointer transition-[fill,opacity] duration-200 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-amber-500"
                  d={getMapPath(feature.coordinates)}
                  fill={
                    isSelected
                      ? "#D97706"
                      : isActive
                        ? "#0F4C5C"
                        : "#E5EAEF"
                  }
                  fillRule="evenodd"
                  key={feature.name}
                  onMouseEnter={() => setHoveredName(dzongkhag.name)}
                  onMouseLeave={() => setHoveredName(null)}
                  onClick={() =>
                    setSelectedName((previous) =>
                      previous === dzongkhag.name ? null : dzongkhag.name,
                    )
                  }
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setSelectedName((previous) =>
                        previous === dzongkhag.name ? null : dzongkhag.name,
                      );
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  stroke="#ffffff"
                  strokeLinejoin="round"
                  strokeWidth={1.2}
                >
                  <title>{dzongkhag.name}</title>
                </path>
              );
            })}
          </svg>

          {inspectedDzongkhag && (
            <div className="absolute top-2 right-2 bg-white/95 backdrop-blur border border-slate-200 shadow-sm rounded-lg px-3 py-2 text-xs">
              <span className="font-bold text-slate-900">
                {inspectedDzongkhag.name}
              </span>
              <span className="mx-1.5 text-slate-300">•</span>
              <span
                className={
                  inspectedIsActive
                    ? "text-[#0F4C5C] font-semibold"
                    : "text-slate-500"
                }
              >
                {inspectedIsActive
                  ? "Active project area"
                  : "Not an active project area"}
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-6 mt-4 pt-3 border-t border-slate-100 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-[3px] bg-[#0F4C5C] inline-block" />
            <span>Active project areas ({activeNames.length})</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-[3px] bg-[#E5EAEF] inline-block" />
            <span>Other Dzongkhags</span>
          </div>
        </div>
        <p className="mt-3 text-[10px] text-slate-400" suppressHydrationWarning>
          Boundary data: geoBoundaries / Wikimedia Commons (Babbage, CC BY 3.0).
        </p>
      </div>

      <div className="mt-6">
        <h3 className="text-sm font-semibold text-slate-800 mb-3">
          Active Dzongkhags ({activeNames.length})
        </h3>
        <div className="flex flex-wrap gap-2">
          {activeNames.map((dzongkhag) => {
            const isSelected = highlightedName === dzongkhag.name;
            return (
              <button
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all duration-200 cursor-pointer active:scale-95 ${
                  isSelected
                    ? "bg-[#0F4C5C] text-white border-[#0F4C5C]"
                    : "bg-[#F0F7F9] text-[#0F4C5C] border-[#D5E6EB] hover:bg-[#E1F0F4]"
                }`}
                key={dzongkhag.name}
                onMouseEnter={() => setHoveredName(dzongkhag.name)}
                onMouseLeave={() => setHoveredName(null)}
                onClick={() =>
                  setSelectedName((previous) =>
                    previous === dzongkhag.name ? null : dzongkhag.name,
                  )
                }
                aria-pressed={selectedName === dzongkhag.name}
                type="button"
              >
                {dzongkhag.name}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
