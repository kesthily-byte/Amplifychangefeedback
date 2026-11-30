import Image from "next/image";
import Link from "next/link";

const quickLinks = [
  {
    href: "https://www.lhaksam.org.bt/",
    label: "Lhak-Sam Website",
    external: true,
  },
  { href: "/projects", label: "All Projects", external: false },
  {
    href: "https://www.moh.gov.bt/",
    label: "Ministry of Health",
    external: true,
  },
];

export default function Footer({
  projectPage = false,
}: {
  projectPage?: boolean;
}) {
  return (
    <footer
      className={`border-t border-teal-900/20 bg-teal-950 text-teal-50 ${
        projectPage ? "pb-24" : ""
      }`}
    >
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-3 lg:px-8">
        <div>
          <div className="flex items-center gap-3">
            <Image
              src="/images/lhaksam-logo.png"
              alt=""
              width={48}
              height={48}
              className="size-12 shrink-0 object-contain"
            />
            <p className="text-lg font-bold">Lhak-Sam</p>
          </div>
          <p className="mt-1 text-xs font-medium text-teal-200">
            Bhutan Network of People Living with HIV and AIDS
          </p>
          <p className="mt-3 max-w-md text-sm leading-7 text-teal-100">
            To promote a strong support system built on solidarity, social networking, and active community participation for an effective response to HIV/AIDS in Bhutan.
          </p>
        </div>

        <nav aria-label="Footer navigation">
          <h2 className="text-sm font-bold uppercase tracking-wide text-amber-200">
            QUICK LINKS
          </h2>
          <ul className="mt-3 space-y-2">
            {quickLinks.map((link) => (
              <li key={link.href}>
                {link.external ? (
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-teal-100 underline decoration-teal-700 underline-offset-4 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
                  >
                    {link.label}
                  </a>
                ) : (
                  <Link
                    href={link.href}
                    className="text-sm text-teal-100 underline decoration-teal-700 underline-offset-4 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
                  >
                    {link.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="text-sm font-bold uppercase tracking-wide text-amber-200">
            OUR MISSION
          </h2>
          <p className="mt-3 text-sm leading-7 text-teal-100">
            To prevent new HIV infections, reduce stigma and discrimination, and end AIDS-related fatalities in Bhutan through solidarity and meaningful participation of people living with HIV.
          </p>
        </div>
      </div>
    </footer>
  );
}
