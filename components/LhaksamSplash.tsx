"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

export default function LhaksamSplash({ onFinish }: { onFinish: () => void }) {
  const [mounted, setMounted] = useState(false);
  const [active, setActive] = useState(false);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (window.sessionStorage.getItem("lhaksam_intro_seen") === "true") {
      const finishTimer = window.setTimeout(() => {
        setMounted(false);
        onFinish();
      }, 0);
      return () => window.clearTimeout(finishTimer);
    }

    const showTimer = window.setTimeout(() => setMounted(true), 0);
    const activateTimer = window.setTimeout(() => setActive(true), 50);
    const fadeTimer = window.setTimeout(() => {
      setFading(true);
      window.sessionStorage.setItem("lhaksam_intro_seen", "true");
    }, 1400);
    const finishTimer = window.setTimeout(() => {
      setMounted(false);
      onFinish();
    }, 2100);

    return () => {
      window.clearTimeout(showTimer);
      window.clearTimeout(activateTimer);
      window.clearTimeout(fadeTimer);
      window.clearTimeout(finishTimer);
    };
  }, [onFinish]);

  if (!mounted) return null;

  return (
    <div
      aria-label="Lhak-Sam"
      aria-live="polite"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-white transition-opacity duration-700 ease-out ${
        fading ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48'%3E%3Cpath d='M24 2 46 24 24 46 2 24Z' fill='none' stroke='%230b3b24' stroke-width='1'/%3E%3Cpath d='M24 12 36 24 24 36 12 24Z' fill='none' stroke='%23b08b45' stroke-width='0.7'/%3E%3C/svg%3E\")",
          backgroundSize: "48px 48px",
        }}
      />
      <div className="relative grid size-56 place-items-center">
        <span
          aria-hidden="true"
          className={`absolute inset-2 rounded-full border border-amber-500/60 transition-all duration-[1800ms] ease-out ${
            active ? "scale-100 opacity-100" : "scale-90 opacity-0"
          }`}
        />
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full border border-emerald-900/25 animate-[ping_2.8s_cubic-bezier(0,0,0.2,1)_infinite]"
        />
        <Image
          src="/images/lhaksam-logo.png"
          alt="Lhak-Sam"
          width={280}
          height={112}
          priority
          className="relative z-10 h-28 w-auto max-w-[75vw] object-contain"
        />
      </div>
      <div className="mt-4 h-px w-52 overflow-hidden bg-emerald-900/10">
        <div
          aria-hidden="true"
          className="h-full bg-gradient-to-r from-amber-500 via-emerald-700 to-[#0b3b24] transition-[width] duration-[1400ms] ease-out"
          style={{ width: active ? "100%" : "0%" }}
        />
      </div>
      <p className="mt-4 px-5 text-center text-xs font-medium tracking-wide text-slate-500 sm:text-sm">
        Lhak-Sam • Bhutan Network of People Living with HIV and AIDS
      </p>
    </div>
  );
}
