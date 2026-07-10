"use client";

import Image from "next/image";
import Reveal from "@/components/shared/Reveal";
import { GALLERY_ITEMS } from "@/constants/content";

/** Orientation → aspect box; object-cover crops each photo cleanly inside it. */
const RATIO: Record<string, string> = {
  landscape: "aspect-[3/2]",
  wide: "aspect-[16/9]",
  tall: "aspect-[2/3]",
  portrait: "aspect-[4/5]",
};

export default function Gallery() {
  return (
    <section className="px-6 py-24 md:px-10 md:py-32">
      <Reveal className="mb-14">
        <p className="eyebrow !text-film-red mb-4">Selected work</p>
        <h2 className="font-display text-4xl text-film-ink md:text-6xl">Frames from the field.</h2>
        <p className="mt-4 max-w-lg text-sm text-film-ink/60">
          A cross-section of recent commissions — weddings, festivals, portraits and events
          from across South India.
        </p>
      </Reveal>
      <div className="columns-1 gap-3 sm:columns-2 lg:columns-3 [column-fill:_balance]">
        {GALLERY_ITEMS.map((it, i) => (
          <Reveal key={it.file} delay={(i % 3) * 0.06} className="mb-3 break-inside-avoid">
            <figure className="group relative overflow-hidden">
              <div className={`relative w-full ${RATIO[it.ratio] ?? "aspect-[3/2]"}`}>
                <Image
                  src={`/portfolio/${it.file}`}
                  alt={`${it.label} — ${it.place}`}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover object-center transition-transform duration-700 group-hover:scale-[1.04]"
                />
              </div>
              <figcaption className="flex justify-between py-2 font-mono text-[10px] uppercase tracking-widest2 text-film-ink/50">
                <span>{it.label}</span>
                <span>{it.place}</span>
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
