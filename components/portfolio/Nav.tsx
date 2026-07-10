"use client";

import Link from "next/link";
import { motion } from "framer-motion";

const LINKS = [
  { href: "#work", label: "Work" },
  { href: "#about", label: "About" },
  { href: "#services", label: "Services" },
  { href: "#faq", label: "FAQ" },
  { href: "#contact", label: "Contact" },
];

export default function Nav({ onAssistant }: { onAssistant: () => void }) {
  return (
    <motion.nav
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-x-0 top-0 z-50 flex items-center justify-between bg-film-ivory/85 px-6 py-4 backdrop-blur-md md:px-10"
    >
      <Link href="/" className="font-display text-2xl text-film-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-film-red">
        35mm
      </Link>
      <div className="hidden items-center gap-8 md:flex">
        {LINKS.map((l) => (
          <a
            key={l.href}
            href={l.href}
            className="font-mono text-[11px] uppercase tracking-widest2 text-film-ink/60 transition-colors hover:text-film-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-film-red"
          >
            {l.label}
          </a>
        ))}
      </div>
      <button
        onClick={onAssistant}
        className="rounded-full border border-film-ink/20 px-4 py-1.5 font-mono text-[11px] uppercase tracking-widest2 text-film-ink transition hover:border-film-red hover:text-film-red focus:outline-none focus-visible:ring-2 focus-visible:ring-film-red"
      >
        Book via AI
      </button>
    </motion.nav>
  );
}
