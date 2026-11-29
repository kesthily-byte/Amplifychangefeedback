import { BHUTAN_DZONGKHAGS } from "@/lib/supabase";

interface BhutanMapProps {
  activeDzongkhags: string[];
}

const mapRegions = [
  { name: "Haa", x: 104, y: 34 },
  { name: "Paro", x: 172, y: 34 },
  { name: "Thimphu", x: 240, y: 34 },
  { name: "Wangdue Phodrang", x: 308, y: 34 },
  { name: "Gasa", x: 376, y: 34 },
  { name: "Samtse", x: 65, y: 91 },
  { name: "Chukha", x: 133, y: 91 },
  { name: "Dagana", x: 201, y: 91 },
  { name: "Punakha", x: 269, y: 91 },
  { name: "Tsirang", x: 337, y: 91 },
  { name: "Sarpang", x: 47, y: 148 },
  { name: "Zhemgang", x: 115, y: 148 },
  { name: "Trongsa", x: 183, y: 148 },
  { name: "Bumthang", x: 251, y: 148 },
  { name: "Lhuntse", x: 319, y: 148 },
  { name: "Samdrup Jongkhar", x: 85, y: 205 },
  { name: "Pema Gatshel", x: 153, y: 205 },
  { name: "Mongar", x: 221, y: 205 },
  { name: "Trashigang", x: 289, y: 205 },
  { name: "Trashiyangtse", x: 357, y: 205 },
];

export default function BhutanMap({ activeDzongkhags }: BhutanMapProps) {
  const active = BHUTAN_DZONGKHAGS.filter((name) =>
    activeDzongkhags.includes(name),
  );

  return (
    <div>
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-2 sm:p-4">
        <svg
          viewBox="0 0 480 280"
          role="img"
          aria-label={`Stylized map of Bhutan. Active Dzongkhags: ${active.length ? active.join(", ") : "none listed"}.`}
          className="h-auto w-full"
        >
          <path
            d="M92 29 Q240 8 420 27 L455 70 421 116 390 163 427 218 401 254 82 254 44 220 19 170 46 119 37 74Z"
            fill="#f1f5f9"
            stroke="#cbd5e1"
            strokeWidth="2"
          />
          {mapRegions.map((region) => {
            const isActive = activeDzongkhags.includes(region.name);
            return (
              <g key={region.name} className="cursor-default">
                <title>{`${region.name}${isActive ? " — active project area" : ""}`}</title>
                <rect
                  x={region.x}
                  y={region.y}
                  width="64"
                  height="51"
                  rx="9"
                  fill={isActive ? "#e11d48" : "#e2e8f0"}
                  stroke="white"
                  strokeWidth="2"
                  className="transition-colors"
                />
                <text
                  x={region.x + 32}
                  y={region.y + 29}
                  textAnchor="middle"
                  fontSize={region.name.length > 12 ? "7" : "8"}
                  fontWeight={isActive ? "700" : "600"}
                  fill={isActive ? "#fff" : "#475569"}
                >
                  {region.name}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <div className="mt-4">
        <p className="text-sm font-bold text-slate-900">
          Active Dzongkhags <span className="text-slate-500">({active.length})</span>
        </p>
        {active.length ? (
          <ul className="mt-3 flex flex-wrap gap-2">
            {active.map((name) => (
              <li
                key={name}
                className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-800"
              >
                {name}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-slate-500">No areas have been listed.</p>
        )}
      </div>
    </div>
  );
}
