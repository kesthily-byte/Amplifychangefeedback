"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { ProjectGalleryItem } from "@/lib/supabase";
import RevealOnScroll from "@/components/RevealOnScroll";

export default function ProjectGallery({
  items,
  hasError = false,
}: {
  items: ProjectGalleryItem[];
  hasError?: boolean;
}) {
  const [galleryModalIndex, setGalleryModalIndex] = useState<number | null>(
    null,
  );
  const activeItem =
    galleryModalIndex === null ? null : items[galleryModalIndex] ?? null;

  useEffect(() => {
    if (galleryModalIndex === null || items.length === 0) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setGalleryModalIndex(null);
      if (event.key === "ArrowLeft") {
        setGalleryModalIndex((index) =>
          index === null ? null : (index - 1 + items.length) % items.length,
        );
      }
      if (event.key === "ArrowRight") {
        setGalleryModalIndex((index) =>
          index === null ? null : (index + 1) % items.length,
        );
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [galleryModalIndex, items.length]);

  return (
    <section
      id="gallery"
      aria-labelledby="gallery-heading"
      className="scroll-mt-20 bg-white py-10 sm:py-14"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
              FROM THE FIELD
            </p>
            <h2
              id="gallery-heading"
              className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl"
            >
              Activity pictures
            </h2>
          </div>
          {items.length > 0 && (
            <button
              type="button"
              onClick={() => setGalleryModalIndex(0)}
              className="flex shrink-0 items-center gap-1.5 text-sm font-semibold text-emerald-800 transition hover:text-emerald-950"
            >
              Explore gallery ({items.length}) →
            </button>
          )}
        </div>

        {hasError ? (
          <p
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
          >
            Activity pictures could not be loaded.
          </p>
        ) : items.length > 0 ? (
          <div
            className={`grid gap-3 md:gap-6 ${
              items.length <= 2
                ? "max-w-4xl grid-cols-1 sm:grid-cols-2"
                : "grid-cols-2 md:grid-cols-3"
            }`}
          >
            {items.slice(0, 3).map((item, index) => (
              <RevealOnScroll key={item.id} delay={index * 80}>
                <button
                  type="button"
                  onClick={() => setGalleryModalIndex(index)}
                  aria-label={`View photo: ${item.caption || "Activity photo"}`}
                  className="group w-full cursor-pointer overflow-hidden rounded-2xl border border-slate-200/80 bg-white text-left shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
                >
                <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                  <Image
                    src={item.image_url}
                    alt={item.caption || "Activity photo"}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex items-start justify-between gap-2 p-3 md:gap-3 md:p-4">
                  <p className="line-clamp-1 text-sm font-bold capitalize text-slate-900">
                    {item.caption || "Field Activity"}
                  </p>
                  <span className="shrink-0 text-xs font-medium text-slate-400">
                    {item.dzongkhag}
                  </span>
                </div>
                </button>
              </RevealOnScroll>
            ))}
          </div>
        ) : (
          <p className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-500">
            No activity pictures have been added yet.
          </p>
        )}
      </div>

      {galleryModalIndex !== null &&
        activeItem &&
        typeof document !== "undefined" &&
        createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Project activity gallery"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setGalleryModalIndex(null);
            }
          }}
        >
          <div className="flex w-full max-w-5xl items-center justify-between pb-4 text-sm font-medium text-white">
            <p>
              {galleryModalIndex + 1} of {items.length}
            </p>
            <button
              type="button"
              onClick={() => setGalleryModalIndex(null)}
              aria-label="Close gallery"
              className="grid size-10 place-items-center rounded-full bg-white/10 transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-white"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          </div>

          <div className="flex w-full max-w-6xl min-h-0 items-center justify-center gap-3">
            <button
              type="button"
              onClick={() =>
                setGalleryModalIndex(
                  (galleryModalIndex - 1 + items.length) % items.length,
                )
              }
              aria-label="Previous photo"
              className="grid size-11 shrink-0 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-white"
            >
              <ChevronLeft aria-hidden="true" className="size-6" />
            </button>
            <div className="relative h-[72vh] max-h-[72vh] w-full max-w-4xl">
              <Image
                src={activeItem.image_url}
                alt={activeItem.caption || "Activity photo"}
                fill
                sizes="(max-width: 768px) 85vw, 896px"
                className="rounded-xl object-contain"
              />
            </div>
            <button
              type="button"
              onClick={() =>
                setGalleryModalIndex((galleryModalIndex + 1) % items.length)
              }
              aria-label="Next photo"
              className="grid size-11 shrink-0 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-white"
            >
              <ChevronRight aria-hidden="true" className="size-6" />
            </button>
          </div>

          <div className="w-full max-w-5xl pt-3 text-center text-sm text-white">
            <p>
              {activeItem.caption || "Field Activity"}
              {activeItem.caption && activeItem.dzongkhag ? " · " : ""}
              {activeItem.dzongkhag}
            </p>
            <div
              role="group"
              aria-label="Choose a gallery photo"
              className="mt-4 flex max-w-full gap-2 overflow-x-auto pb-2"
            >
              {items.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setGalleryModalIndex(index)}
                  aria-label={`Show photo ${index + 1}`}
                  aria-current={index === galleryModalIndex ? "true" : undefined}
                  className={`relative size-16 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                    index === galleryModalIndex
                      ? "border-amber-300 opacity-100"
                      : "border-transparent opacity-60 hover:opacity-100"
                  }`}
                >
                  <Image
                    src={item.image_url}
                    alt=""
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>,
        document.body,
      )}
    </section>
  );
}
