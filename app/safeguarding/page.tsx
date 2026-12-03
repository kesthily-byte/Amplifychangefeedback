import type { Metadata } from "next";
import {
  SafeguardingContacts,
  SafeguardingProcedures,
} from "@/components/SafeguardingInformation";

export const metadata: Metadata = {
  title: "Safeguarding | Lhak-Sam",
  description:
    "Confidential safeguarding contacts, reporting routes, and investigation procedures at Lhak-Sam.",
};

export default function SafeguardingPage() {
  return (
    <main
      className="min-h-screen bg-slate-50 px-4 py-10 text-slate-900 sm:px-6"
      id="main-content"
    >
      <div className="mx-auto max-w-3xl space-y-6">
        <header>
          <h1 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Your Voice &amp; Safety Matter
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            Share feedback, ask a question, or report a safeguarding concern
            safely. Every question is optional unless marked required.
          </p>
        </header>
        <SafeguardingContacts />
        <SafeguardingProcedures />
      </div>
    </main>
  );
}
