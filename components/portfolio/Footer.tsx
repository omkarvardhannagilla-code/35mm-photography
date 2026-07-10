"use client";

import Link from "next/link";
import Reveal from "@/components/shared/Reveal";
import { CONTACT } from "@/constants/content";

export default function Footer({ onAssistant }: { onAssistant: () => void }) {
  return (
    <footer id="contact" className="bg-film-black px-6 pb-10 pt-24 text-film-cream md:px-10 md:pt-32">
      <Reveal className="text-center">
        <p className="eyebrow mb-6">Let&apos;s make something timeless</p>
        <h2 className="font-display text-5xl leading-[1.02] md:text-8xl">
          Your story,
          <br />
          on <span className="text-film-red">35mm</span>.
        </h2>
        <button
          onClick={onAssistant}
          className="mt-10 rounded-full bg-film-red px-8 py-4 font-mono text-[11px] uppercase tracking-widest2 text-film-ivory transition hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-film-amber"
        >
          Start a booking with the assistant
        </button>
      </Reveal>

      <div className="mt-20 flex flex-col items-center justify-between gap-6 border-t border-white/10 pt-8 font-mono text-[11px] uppercase tracking-widest2 text-film-smoke md:flex-row">
        <p>{CONTACT.base}</p>
        <div className="flex gap-8">
          <a href={`mailto:${CONTACT.email}`} className="transition hover:text-film-cream focus:outline-none focus-visible:ring-2 focus-visible:ring-film-amber">{CONTACT.email}</a>
          <a href={`tel:${CONTACT.phone.replace(/\s/g, "")}`} className="transition hover:text-film-cream focus:outline-none focus-visible:ring-2 focus-visible:ring-film-amber">{CONTACT.phone}</a>
        </div>
        <Link href="/" className="transition hover:text-film-cream focus:outline-none focus-visible:ring-2 focus-visible:ring-film-amber">
          ← Back to the film
        </Link>
      </div>
      <p className="mt-8 text-center font-mono text-[10px] text-film-smoke/50">
        © {new Date().getFullYear()} 35mm Photography · All frames belong to their families
      </p>
    </footer>
  );
}
