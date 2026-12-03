const cardClass =
  "rounded-2xl border border-red-200 bg-white p-5 text-slate-900 shadow-sm sm:p-6";

export function SafeguardingContacts() {
  return (
    <aside aria-labelledby="safeguarding-contacts-title" className={cardClass}>
      <h2
        className="text-lg font-bold text-red-950"
        id="safeguarding-contacts-title"
      >
        Direct Safeguarding Contacts (Confidential)
      </h2>
      <ul className="mt-4 space-y-4 text-sm leading-relaxed">
        <li>
          For general safeguarding concerns, misconduct, or abuse: Contact our
          Safety Officer — Dha Raj Rai | Phone/WhatsApp: +975 17338218 | Email:{" "}
          <a className="break-all font-semibold underline" href="mailto:raipramod70@yahoo.com">
            raipramod70@yahoo.com
          </a>
        </li>
        <li>
          If your complaint involves the Head of the Organization (Executive
          Director): Report directly to the Chairperson of the Board — Rinchen
          Lethro | Phone: +975 17338218 | Email:{" "}
          <a className="break-all font-semibold underline" href="mailto:rlethro@gmail.com">
            rlethro@gmail.com
          </a>
        </li>
      </ul>
    </aside>
  );
}

export function SafeguardingProcedures() {
  return (
    <section
      aria-labelledby="safeguarding-procedures-title"
      className="rounded-2xl border border-red-200 bg-red-50 p-5 text-slate-900 shadow-sm sm:p-6"
    >
      <h2
        className="text-lg font-bold text-red-950"
        id="safeguarding-procedures-title"
      >
        How Lhak-Sam Handles Safeguarding Reports
      </h2>
      <div className="mt-5 space-y-5 text-sm leading-relaxed">
        <section>
          <h3 className="font-bold text-slate-950">1. Reporting &amp; Routing:</h3>
          <ul className="mt-2 list-disc space-y-2 pl-5">
            <li>
              Reports can be submitted anonymously via this form (text or voice)
              or directly via phone/email to the Safety Officer (Dha Raj Rai,
              +975 17338218, raipramod70@yahoo.com).
            </li>
            <li>
              Any report involving the Executive Director / Head of Organization
              bypasses management and goes straight to the Chairperson of the
              Board (Rinchen Lethro, +975 17338218, rlethro@gmail.com).
            </li>
            <li>
              Zero Retaliation: Lhak-Sam strictly prohibits retaliation against
              anyone who reports a concern in good faith.
            </li>
          </ul>
        </section>
        <section>
          <h3 className="font-bold text-slate-950">2. Investigation Process:</h3>
          <ul className="mt-2 list-disc space-y-2 pl-5">
            <li>
              Acknowledgment: If contact details are provided, the Safety Officer
              or Board Chairperson will acknowledge receipt within 48 hours.
            </li>
            <li>
              Assessment &amp; Safety: Immediate steps are taken to protect the
              survivor/reporter from further harm.
            </li>
            <li>
              Confidential Inquiry: An impartial investigation is conducted
              within 14 to 30 days (depending on complexity), keeping all
              identities strictly confidential on a need-to-know basis.
            </li>
          </ul>
        </section>
        <section>
          <h3 className="font-bold text-slate-950">
            3. Disciplinary Procedures &amp; Outcomes:
          </h3>
          <ul className="mt-2 list-disc space-y-2 pl-5">
            <li>
              If a safeguarding breach is confirmed, Lhak-Sam enforces immediate
              disciplinary action in line with our Safeguarding Policy and
              Bhutanese law.
            </li>
            <li>
              Depending on severity, actions include formal written warnings,
              suspension, immediate termination of employment or contract, and
              mandatory referral to law enforcement / relevant authorities for
              criminal acts.
            </li>
            <li>
              If contact details were shared, the complainant is informed of the
              investigation&apos;s conclusion.
            </li>
          </ul>
        </section>
      </div>
    </section>
  );
}
