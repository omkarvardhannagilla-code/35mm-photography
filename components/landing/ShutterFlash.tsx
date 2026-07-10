"use client";

import { motion, AnimatePresence } from "framer-motion";

/** Full-screen shutter fire: quick blackout blink, then a bright flash
 *  that carries the user into the portfolio. */
export default function ShutterFlash({ active }: { active: boolean }) {
  return (
    <AnimatePresence>
      {active && (
        <>
          <motion.div
            key="blink"
            className="fixed inset-0 z-[90] bg-black"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 0.28, times: [0, 0.4, 1] }}
          />
          <motion.div
            key="flash"
            className="fixed inset-0 z-[91] bg-film-cream"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.45, ease: "easeIn" }}
          />
        </>
      )}
    </AnimatePresence>
  );
}
