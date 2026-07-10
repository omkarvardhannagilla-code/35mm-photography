"use client";

import Reveal from "@/components/shared/Reveal";
import { SERVICES } from "@/constants/content";

export default function Services({ onAssistant }: { onAssistant: () => void }) {
  return (
    <section id="services" className="border-t border-film-ink/10 px-6 py-24 md:px-10 md:py-32">
      <Reveal className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="eyebrow !text-film-red mb-4">Services</p>
          <h2 className="font-display text-4xl text-film-ink md:text-6xl">Every celebration, covered.</h2>
        </div>
        <button
          onClick={onAssistant}
          className="w-fit rounded-full bg-film-ink px-6 py-3 font-mono text-[11px] uppercase tracking-widest2 text-film-ivory transition hover:bg-film-red focus:outline-none focus-visible:ring-2 focus-visible:ring-film-red"
        >
          Get an instant estimate
        </button>
      </Reveal>

      <div className="grid gap-px bg-film-ink/10 sm:grid-cols-2 lg:grid-cols-3">
        {SERVICES.map((s, i) => (
          <Reveal key={s.title} delay={(i % 3) * 0.08} className="group bg-film-ivory p-8 transition-colors hover:bg-film-cream">
            <div className="flex items-start justify-between">
              <h3 className="font-display text-2xl text-film-ink">{s.title}</h3>
              {s.tag && (
                <span className="rounded-full bg-film-red px-3 py-1 font-mono text-[9px] uppercase tracking-widest2 text-film-ivory">
                  {s.tag}
                </span>
              )}
            </div>
            <p className="mt-3 text-sm leading-relaxed text-film-ink/65">{s.desc}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
