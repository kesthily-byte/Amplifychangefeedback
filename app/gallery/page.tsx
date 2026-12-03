import type { Metadata } from "next";
import { Camera, HeartHandshake } from "lucide-react";
import { DemoNotice, GalleryGrid } from "@/components/InteractiveSections";
import { galleryItems } from "@/data/projectData";
import RevealOnScroll from "@/components/RevealOnScroll";

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "A consent-led gallery celebrating community participation and learning.",
};

export default function GalleryPage() {
  return (
    <main id="main-content" className="min-h-screen bg-slate-50">
      <DemoNotice />
      <RevealOnScroll>
      <header className="bg-teal-950 text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-amber-200">
            <Camera aria-hidden="true" className="size-4" />
            Stories in pictures
          </p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">
            Community gallery
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-teal-100">
            A glimpse of learning, peer leadership, and community dialogue.
            Browse by activity and open an image to see its caption.
          </p>
        </div>
      </header>
      </RevealOnScroll>
      <RevealOnScroll>
      <section
        aria-labelledby="gallery-heading"
        className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
      >
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950">
          <HeartHandshake aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
          <p className="text-sm leading-6">
            Ethical photography: publish only project photographs shared with
            informed consent. All current images are placeholders; replace them
            with approved photos and accurate descriptive alt text.
          </p>
        </div>
        <h2 id="gallery-heading" className="sr-only">
          Filterable project photo gallery
        </h2>
        <GalleryGrid items={galleryItems} />
      </section>
      </RevealOnScroll>
    </main>
  );
}
