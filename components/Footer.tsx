import Link from "next/link";
import { HeartHandshake } from "lucide-react";

const quickLinks = [
  { href: "/", label: "Home" },
  { href: "/activities", label: "Activities & Progress" },
  { href: "/gallery", label: "Gallery" },
  { href: "/resources", label: "Resources & Helplines" },
  { href: "/feedback", label: "Share Feedback" },
];

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-teal-900/20 bg-teal-950 text-teal-50">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-3 lg:px-8">
        <div>
          <p className="flex items-center gap-2 text-lg font-bold">
            <HeartHandshake aria-hidden="true" className="size-5 text-amber-300" />
            Youth, Choice & Equality
          </p>
          <p className="mt-3 max-w-md text-sm leading-7 text-teal-100">
            Working with young people, women, and communities in Bhutan to
            support equitable SRHR information, respectful services, and gender
            equality.
          </p>
        </div>

        <nav aria-label="Footer navigation">
          <h2 className="text-sm font-bold uppercase tracking-wide text-amber-200">
            Quick links
          </h2>
          <ul className="mt-3 space-y-2">
            {quickLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-sm text-teal-100 underline decoration-teal-700 underline-offset-4 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="text-sm font-bold uppercase tracking-wide text-amber-200">
            Safeguarding & acknowledgement
          </h2>
          <p className="mt-3 text-sm leading-7 text-teal-100">
            We are committed to dignity, inclusion, and safeguarding. If you
            have an immediate safety concern, contact local emergency services
            or use the Resources & Helplines page. Please read the project&apos;s
            safeguarding guidance before sharing sensitive information.
          </p>
          <p className="mt-4 text-xs leading-6 text-teal-200">
            This project is supported by an AmplifyChange grant. AmplifyChange
            supports civil society organisations working to improve sexual and
            reproductive health and rights. Views shared here belong to the
            project team and do not necessarily represent AmplifyChange.
          </p>
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-4 text-center text-xs text-teal-200">
        Bhutan · Project information and impact figures are maintained by the
        project team.
      </div>
    </footer>
  );
}
