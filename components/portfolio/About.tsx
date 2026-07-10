"use client";

import Image from "next/image";
import Reveal from "@/components/shared/Reveal";

export default function About() {
  return (
    <section id="about" className="grid gap-12 px-6 py-24 md:grid-cols-2 md:gap-16 md:px-10 md:py-36">
      <div className="md:sticky md:top-28 md:self-start">
        <Reveal>
          <p className="eyebrow !text-film-red mb-5">About the photographer</p>
          <h2 className="font-display text-4xl leading-tight text-film-ink md:text-6xl">
            Fifteen years of light, ritual and celebration.
          </h2>
        </Reveal>
        <Reveal delay={0.15} className="relative mt-10 aspect-[4/5] w-full max-w-sm overflow-hidden">
          <Image
            src="/portfolio/about.jpg"
            alt="Portrait of the 35mm photographer at work"
            fill
            sizes="(max-width: 768px) 100vw, 400px"
            className="object-cover"
          />
        </Reveal>
      </div>
      <div className="space-y-8 text-[15px] leading-relaxed text-film-ink/75 md:pt-24">
        {[
          "35mm began with a borrowed film camera at a family wedding in Hyderabad — one roll, thirty-six frames, no second chances. That discipline of seeing the moment before it happens still guides every shoot.",
          "Our passion is people inside tradition: the turmeric mid-air at a haldi, a grandmother steadying the bride's hand, the half-second of silence before the drums begin. We photograph over sixty celebrations a year, from intimate naming ceremonies to three-day weddings with a thousand guests.",
          "The philosophy is simple — light first, story always. We never over-stage. We wait, we anticipate, and we grade every gallery by hand with a warm, cinematic palette built to look as good in thirty years as it does tonight.",
          "The creative process runs from a pre-event call and a shot-list built around your family's rituals, through the shoot itself, into a darkroom-style edit: skin tones protected, silks and marigolds allowed to sing, blacks rolled off the way film does it.",
          "Why choose us? Because we deliver a same-night preview, a full gallery in three weeks, and frames people actually print. Every client works directly with the lead photographer — no hand-offs, no surprises.",
        ].map((p, i) => (
          <Reveal key={i} delay={i * 0.05}>
            <p>{p}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
