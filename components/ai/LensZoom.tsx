"use client";

import { motion, AnimatePresence } from "framer-motion";

/**
 * The camera lens filling the viewport: aperture blades close in as a
 * black circle expands from centre, then the chat is revealed inside it.
 */
export default function LensZoom({ active }: { active: boolean }) {
  return (
    <AnimatePresence>
      {active && (
        <motion.div
          className="pointer-events-none fixed inset-0 z-[80] flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.6 } }}
        >
          {/* expanding lens body */}
          <motion.div
            initial={{ width: 40, height: 40, opacity: 0 }}
            animate={{ width: "300vmax", height: "300vmax", opacity: 1 }}
            transition={{ duration: 1.5, ease: [0.65, 0, 0.35, 1] }}
            className="absolute rounded-full bg-[#07070a]"
            style={{
              boxShadow: "inset 0 0 180px 60px rgba(20,30,50,.35), inset 0 0 40px 10px rgba(217,51,31,.08)",
            }}
          />
          {/* aperture blades */}
          <motion.svg
            viewBox="0 0 200 200"
            className="absolute h-[130vmin] w-[130vmin] opacity-40"
            initial={{ rotate: 0, scale: 0.2, opacity: 0 }}
            animate={{ rotate: 60, scale: 1.4, opacity: [0, 0.5, 0] }}
            transition={{ duration: 1.6, ease: "easeInOut" }}
          >
            {Array.from({ length: 8 }).map((_, i) => (
              <path
                key={i}
                d="M100 100 L100 10 A90 90 0 0 1 163.6 36.4 Z"
                fill="none"
                stroke="#d4a44c"
                strokeWidth="0.6"
                transform={`rotate(${i * 45} 100 100)`}
              />
            ))}
            <circle cx="100" cy="100" r="88" fill="none" stroke="#d4a44c" strokeWidth="0.6" />
          </motion.svg>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
