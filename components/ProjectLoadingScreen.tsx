import Image from "next/image";

export default function ProjectLoadingScreen() {
  return (
    <main
      id="main-content"
      role="status"
      aria-live="polite"
      className="grid min-h-[70vh] place-items-center bg-slate-50 px-4"
    >
      <div className="flex flex-col items-center text-center">
        <div className="relative size-28 rounded-full bg-gradient-to-tr from-emerald-700 via-teal-500 to-rose-600 p-1.5 shadow-lg shadow-emerald-950/10 animate-spin motion-reduce:animate-none">
          <div className="grid size-full place-items-center rounded-full bg-white">
            <div className="relative size-20 animate-pulse rounded-full bg-white motion-reduce:animate-none">
              <Image
                src="/images/lhaksam-logo.png"
                alt="Lhak-Sam"
                fill
                priority
                sizes="80px"
                className="object-contain p-1"
              />
            </div>
          </div>
        </div>
        <p className="mt-5 text-lg font-extrabold tracking-tight text-teal-950">
          Lhak-Sam
        </p>
        <p className="mt-1 text-sm font-medium text-slate-600">
          Loading project details...
        </p>
      </div>
    </main>
  );
}
