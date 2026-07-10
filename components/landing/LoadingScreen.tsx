"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PORTFOLIO_ITEMS } from "@/constants/content";

interface Props {
  onComplete: () => void;
}

/**
 * Real preloader: waits for fonts + every portfolio asset before releasing
 * the site, while a film-counter style percentage climbs smoothly.
 */
export default function LoadingScreen({ onComplete }: Props) {
  const [display, setDisplay] = useState(0);
  const [done, setDone] = useState(false);
  const real = useRef(0);
  const finished = useRef(false);

  useEffect(() => {
    let cancelled = false;
    const assets = PORTFOLIO_ITEMS.map((p) => `/portfolio/${p.file}`);
    const total = assets.length + 1; // +1 for fonts
    let loaded = 0;

    const bump = () => {
      loaded += 1;
      real.current = loaded / total;
    };

    assets.forEach((src) => {
      const img = new Image();
      img.onload = bump;
      img.onerror = bump;
      img.src = src;
    });

    if (typeof document !== "undefined" && "fonts" in document) {
      document.fonts.ready.then(bump).catch(bump);
    } else {
      bump();
    }

    const start = performance.now();
    let raf = 0;
    const tick = () => {
      if (cancelled) return;
      const elapsed = performance.now() - start;
      // ease the displayed number toward real progress, with a minimum runtime
      const minT = Math.min(elapsed / 1800, 1);
      const target = Math.min(real.current, 1) * 100 * minT + (1 - minT) * Math.min(elapsed / 30, 60);
      setDisplay((d) => Math.min(100, Math.max(d, d + (target - d) * 0.08)));
      if (real.current >= 1 && elapsed > 1900) {
        setDisplay(100);
        if (!finished.current) {
          finished.current = true;
          setTimeout(() => {
            setDone(true);
            setTimeout(onComplete, 750);
          }, 350);
        }
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
    };
  }, [onComplete]);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-film-black"
          exit={{ opacity: 0, transition: { duration: 0.7, ease: "easeInOut" } }}
          aria-label="Loading"
          role="status"
        >
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="eyebrow mb-6"
          >
            Loading film
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, letterSpacing: "0.4em" }}
            animate={{ opacity: 1, letterSpacing: "0.12em" }}
            transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
            className="font-display text-6xl md:text-8xl text-film-cream"
          >
            35mm
          </motion.h1>

          <div className="mt-10 flex items-center gap-4 font-mono text-xs text-film-smoke">
            <span className="inline-block h-px w-16 bg-film-smoke/40" />
            <span className="tabular-nums w-14 text-center text-film-amber">
              {Math.round((display / 100) * 36).toString().padStart(2, "0")} / 36
            </span>
            <span className="inline-block h-px w-16 bg-film-smoke/40" />
          </div>

          <div className="mt-6 h-px w-56 overflow-hidden bg-film-coal">
            <motion.div
              className="h-full bg-film-red"
              style={{ width: `${display}%` }}
              transition={{ ease: "linear" }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
