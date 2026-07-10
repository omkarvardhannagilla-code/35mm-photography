"use client";

import { motion } from "framer-motion";
import { STORY_CHAPTERS } from "@/constants/content";

/**
 * Full-viewport story chapters that scroll past the fixed 3D camera,
 * alternating left / right like the reference experience.
 */
export default function StorySections() {
  return (
    <div className="relative z-10 pointer-events-none">
      {/* hero spacer — camera alone on screen */}
      <section className="flex h-screen flex-col items-center justify-end pb-16">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 1 }}
          className="eyebrow"
        >
          Scroll to begin the story
        </motion.p>
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
          className="mt-4 h-8 w-px bg-film-amber/60"
        />
      </section>

      {STORY_CHAPTERS.map((c, i) => (
        <section
          key={c.eyebrow}
          className={`flex min-h-screen items-center px-6 md:px-20 ${
            i % 2 === 0 ? "justify-start" : "justify-end"
          }`}
        >
          <motion.div
            initial={{ opacity: 0, y: 60 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-20%" }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-md md:max-w-lg"
          >
            <p className="eyebrow mb-5">{c.eyebrow}</p>
            <h2 className="font-display display-hairline text-4xl md:text-6xl leading-[1.05] text-film-cream">
              {c.title}
            </h2>
            <p className="mt-6 text-sm md:text-base leading-relaxed text-film-smoke">
              {c.body}
            </p>
          </motion.div>
        </section>
      ))}

      {/* final CTA */}
      <section className="flex h-[70vh] flex-col items-center justify-center text-center px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1 }}
        >
          <p className="eyebrow mb-4">Ready when you are</p>
          <h2 className="font-display text-3xl md:text-5xl text-film-cream">
            Press the <span className="text-film-red">red shutter</span> to enter the studio
          </h2>
          <p className="mt-4 font-mono text-xs text-film-smoke">
            (or scroll back up and find it on the camera)
          </p>
        </motion.div>
      </section>
    </div>
  );
}
