import type { Metadata } from "next";
import {
  BookOpenText,
  ExternalLink,
  HeartHandshake,
  MapPin,
  Phone,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { DemoNotice } from "@/components/InteractiveSections";
import {
  healthServices,
  helplines,
  projectResources,
} from "@/data/projectData";
import RevealOnScroll from "@/components/RevealOnScroll";

export const metadata: Metadata = {
  title: "Resources & Helplines",
  description:
    "Youth-friendly SRHR resources, health-service information, and Bhutan helplines.",
};

export default function ResourcesPage() {
  return (
    <main id="main-content" className="min-h-screen bg-slate-50">
      <DemoNotice />
      <RevealOnScroll>
      <header className="bg-teal-950 text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-amber-200">
            <HeartHandshake aria-hidden="true" className="size-4" />
            Information and support
          </p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">
            Resources & helplines
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-teal-100">
            Find youth-friendly SRHR information and starting points for local
            support. Confirm service details directly with providers.
          </p>
        </div>
      </header>
      </RevealOnScroll>

      <RevealOnScroll>
      <section
        id="guides"
        aria-labelledby="guides-heading"
        className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"
      >
        <div className="flex items-center gap-3">
          <BookOpenText aria-hidden="true" className="size-7 text-teal-800" />
          <h2
            id="guides-heading"
            className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl"
          >
            Youth-friendly guides
          </h2>
        </div>
        <p className="mt-3 max-w-3xl leading-7 text-slate-600">
          These are file placeholders. Add approved, accessible documents to
          the public resources folder and verify that the content is current
          before enabling downloads.
        </p>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {projectResources.map((resource, index) => (
            <RevealOnScroll key={resource.id} delay={index * 70}>
            <article
              className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
            >
              <BookOpenText aria-hidden="true" className="size-6 text-teal-800" />
              <h3 className="mt-4 text-lg font-bold text-slate-950">
                {resource.title}
              </h3>
              <p className="mt-2 flex-1 text-sm leading-6 text-slate-600">
                {resource.description}
              </p>
              <a
                href={resource.href}
                aria-label={`${resource.title} (${resource.format}, placeholder file)`}
                className="mt-4 inline-flex min-h-10 items-center gap-2 self-start rounded-lg bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-600 underline decoration-slate-400 underline-offset-4 focus-visible:outline-2 focus-visible:outline-teal-700"
              >
                {resource.format}
                <ExternalLink aria-hidden="true" className="size-4" />
              </a>
            </article>
            </RevealOnScroll>
          ))}
        </div>
      </section>
      </RevealOnScroll>

      <RevealOnScroll>
      <section
        aria-labelledby="health-centres-heading"
        className="bg-white py-12"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <MapPin aria-hidden="true" className="size-7 text-teal-800" />
            <h2
              id="health-centres-heading"
              className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl"
            >
              Finding youth-friendly health services
            </h2>
          </div>
          <p className="mt-3 max-w-3xl leading-7 text-slate-600">
            Contact a local health centre or hospital to confirm available
            SRHR services, confidentiality, hours, and referral options. Service
            availability can change; please verify before traveling.
          </p>
          <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <ul className="divide-y divide-slate-200">
              {healthServices.map((service) => (
                <li
                  key={`${service.dzongkhag}-${service.service}`}
                  className="grid gap-1 p-4 sm:grid-cols-[minmax(10rem,0.6fr)_1fr] sm:gap-4 sm:p-5"
                >
                  <span className="font-bold text-slate-900">
                    {service.dzongkhag}
                  </span>
                  <span className="text-sm leading-6 text-slate-700">
                    <strong>{service.service}.</strong> {service.note}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      </RevealOnScroll>

      <RevealOnScroll>
      <section
        aria-labelledby="helplines-heading"
        className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"
      >
        <div className="flex items-center gap-3">
          <Phone aria-hidden="true" className="size-7 text-teal-800" />
          <h2
            id="helplines-heading"
            className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl"
          >
            Emergency & confidential support
          </h2>
        </div>
        <div className="mt-5 rounded-xl border border-red-300 bg-red-50 p-4 text-sm leading-6 text-red-950">
          <p className="flex items-start gap-2 font-semibold">
            <ShieldCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
            If someone is in immediate danger, contact emergency services now.
            Helpline availability and scope should be confirmed with the service
            provider.
          </p>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {helplines.map((helpline, index) => (
            <RevealOnScroll key={helpline.number} delay={index * 70}>
            <a
              href={helpline.href}
              className="block h-full rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-teal-500 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              <span className="text-sm font-semibold text-slate-600">
                {helpline.name}
              </span>
              <span className="mt-1 block text-3xl font-bold text-teal-900">
                {helpline.number}
              </span>
              <span className="mt-2 block text-sm leading-6 text-slate-600">
                {helpline.description}
              </span>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-teal-800">
                Call {helpline.number}
                <Phone aria-hidden="true" className="size-4" />
              </span>
            </a>
            </RevealOnScroll>
          ))}
        </div>
        <p className="mt-5 text-xs leading-5 text-slate-500">
          Phone links open your device dialer. If a number is unavailable,
          contact local health or emergency services directly.
        </p>
      </section>
      </RevealOnScroll>

      <RevealOnScroll>
      <div className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <p className="rounded-xl bg-teal-50 p-4 text-sm leading-6 text-teal-950">
          Share an anonymous message using the{" "}
          <Link
            href="/feedback"
            className="font-bold underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-teal-700"
          >
            feedback form
          </Link>
          . It is not an emergency service.
        </p>
      </div>
      </RevealOnScroll>
    </main>
  );
}
