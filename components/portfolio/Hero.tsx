"use client";

import { motion } from "framer-motion";

const line = {
  hidden: { y: "110%" },
  show: (i: number) => ({
    y: 0,
    transition: { duration: 1, delay: 0.15 + i * 0.12, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export default function Hero() {
  return (
    <section className="flex min-h-[92vh] flex-col justify-end px-6 pb-10 pt-32 md:px-10" id="top">
      <p className="eyebrow !text-film-red mb-6">Photography studio · South India</p>
      <h1 className="font-display display-hairline font-light leading-[0.92] text-film-ink">
        {["SOUTH INDIA,", "FRAME BY", "FRAME."].map((t, i) => (
          <span key={t} className="block overflow-hidden">
            <motion.span
              variants={line}
              custom={i}
              initial="hidden"
              animate="show"
              className="block text-[13.5vw] md:text-[10vw]"
            >
              {t}
            </motion.span>
          </span>
        ))}
      </h1>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8, duration: 0.8 }}
        className="mt-10 flex flex-col justify-between gap-6 border-t border-film-ink/15 pt-6 md:flex-row md:items-end"
      >
        <p className="max-w-md text-sm leading-relaxed text-film-ink/70">
          Weddings, festivals, portraits and everything in between — photographed with
          cinematic colour and honest emotion across Telangana, Andhra Pradesh,
          Karnataka, Tamil Nadu and Kerala.
        </p>
        <p className="font-mono text-[11px] uppercase tracking-widest2 text-film-ink/50">
          Est. Hyderabad · Available across South India
        </p>
      </motion.div>
    </section>
  );
}
