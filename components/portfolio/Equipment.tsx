"use client";

import Reveal from "@/components/shared/Reveal";
import { EQUIPMENT } from "@/constants/content";

const GROUPS = [
  { title: "Camera bodies", items: EQUIPMENT.cameras },
  { title: "Glass", items: EQUIPMENT.lenses },
  { title: "Motion & light", items: EQUIPMENT.motion },
];

export default function Equipment() {
  return (
    <section className="bg-film-black px-6 py-24 text-film-cream md:px-10 md:py-32">
      <Reveal>
        <p className="eyebrow mb-4">The kit</p>
        <h2 className="font-display text-4xl md:text-6xl">
          Tools chosen for weddings,
          <br className="hidden md:block" /> not spec sheets.
        </h2>
      </Reveal>
      <div className="mt-16 grid gap-12 md:grid-cols-3">
        {GROUPS.map((g, gi) => (
          <Reveal key={g.title} delay={gi * 0.1}>
            <h3 className="mb-6 border-b border-white/10 pb-3 font-mono text-[11px] uppercase tracking-widest2 text-film-amber">
              {g.title}
            </h3>
            <ul className="space-y-4">
              {g.items.map((item) => (
                <li key={item} className="font-display text-xl text-film-cream/90 md:text-2xl">
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>
        ))}
      </div>
      <Reveal delay={0.2}>
        <p className="mt-16 max-w-xl text-sm leading-relaxed text-film-smoke">
          Two full kits travel to every wedding — dual card slots, backup bodies, backup lights.
          Your memories are never on a single point of failure.
        </p>
      </Reveal>
    </section>
  );
}
