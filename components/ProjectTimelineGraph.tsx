import { CalendarDays } from "lucide-react";

interface QuarterSegment {
  label: string;
  fillPercentage: number;
}

interface TimelineYear {
  year: number;
  quarters: QuarterSegment[];
}

interface ProjectTimelineGraphProps {
  startDate: string;
  endDate: string;
  currentPhase: string;
  progressPercentage: number;
}

function parseDate(value: string) {
  const dateValue = value.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateValue)) return null;

  const [year, month, day] = dateValue.split("-").map(Number);
  const timestamp = Date.UTC(year, month - 1, day);
  const date = new Date(timestamp);

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return timestamp;
}

function formatDate(value: string) {
  const timestamp = parseDate(value);
  if (timestamp === null) return "To be confirmed";

  return new Intl.DateTimeFormat("en", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(timestamp);
}

function buildTimeline(
  startDate: string,
  endDate: string,
  progressPercentage: number,
): TimelineYear[] {
  const start = parseDate(startDate);
  const end = parseDate(endDate);
  if (start === null || end === null || start > end) return [];

  const endExclusive = end + 24 * 60 * 60 * 1000;
  const duration = endExclusive - start;
  const completedDuration =
    (duration * Math.min(100, Math.max(0, progressPercentage))) / 100;
  const firstYear = new Date(start).getUTCFullYear();
  const lastYear = new Date(end).getUTCFullYear();
  let elapsedDuration = 0;

  return Array.from({ length: lastYear - firstYear + 1 }, (_, yearOffset) => {
    const year = firstYear + yearOffset;
    const quarters = Array.from({ length: 4 }, (_, quarterIndex) => {
      const quarterStart = Date.UTC(year, quarterIndex * 3, 1);
      const quarterEnd = Date.UTC(year, (quarterIndex + 1) * 3, 1);
      const activeStart = Math.max(start, quarterStart);
      const activeEnd = Math.min(endExclusive, quarterEnd);
      const quarterDuration = Math.max(0, activeEnd - activeStart);
      const completedQuarterDuration = Math.min(
        quarterDuration,
        Math.max(0, completedDuration - elapsedDuration),
      );

      elapsedDuration += quarterDuration;

      return {
        label: `Q${quarterIndex + 1}`,
        fillPercentage:
          quarterDuration === 0
            ? 0
            : (completedQuarterDuration / quarterDuration) * 100,
      };
    });

    return { year, quarters };
  });
}

export default function ProjectTimelineGraph({
  startDate,
  endDate,
  currentPhase,
  progressPercentage,
}: ProjectTimelineGraphProps) {
  const progress = Number.isFinite(progressPercentage)
    ? Math.min(100, Math.max(0, progressPercentage))
    : 0;
  const timeline = buildTimeline(startDate, endDate, progress);

  return (
    <div className="mt-8 rounded-2xl border border-white/10 bg-black/40 p-4 backdrop-blur-md sm:p-5">
      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 text-xs font-semibold text-white/85 sm:text-sm">
        <span className="inline-flex min-w-0 items-center gap-2">
          <CalendarDays aria-hidden="true" className="size-4 shrink-0" />
          <span className="truncate">{formatDate(startDate)}</span>
        </span>
        <span className="rounded-full bg-rose-600 px-3 py-1.5 text-center font-bold text-white">
          {currentPhase || "In progress"} • {progress}%
        </span>
        <span className="truncate text-right">{formatDate(endDate)}</span>
      </div>

      <div
        className="mt-4 grid grid-cols-[repeat(auto-fit,minmax(min(100%,12rem),1fr))] gap-3"
        role="progressbar"
        aria-label="Project timeline progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
      >
        {timeline.map(({ year, quarters }, yearIndex) => (
          <div key={year} className="min-w-0" aria-hidden="true">
            <p className="mb-2 text-xs font-semibold text-white/75">
              Year {yearIndex + 1}
            </p>
            <div className="grid grid-cols-4 gap-1.5">
              {quarters.map(({ label, fillPercentage }) => (
                <div key={label} className="min-w-0">
                  <div className="h-2.5 overflow-hidden rounded-sm bg-white/25">
                    <div
                      className="h-full rounded-sm bg-rose-600 transition-[width] duration-700 ease-in-out"
                      style={{ width: `${fillPercentage}%` }}
                    />
                  </div>
                  <p className="mt-1 text-center text-[10px] font-medium text-white/65">
                    {label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
