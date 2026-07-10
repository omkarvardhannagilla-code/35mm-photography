"use client";

import { motion } from "framer-motion";

interface Props {
  onClick: () => void;
  label?: string;
}

export default function AIButton({ onClick, label = "Ask the studio" }: Props) {
  return (
    <motion.button
      onClick={onClick}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.8, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.96 }}
      aria-label="Open the AI assistant"
      className="group fixed bottom-6 right-6 z-[70] flex items-center gap-3 rounded-full border border-film-amber/30 bg-film-black/80 py-2.5 pl-3 pr-5 backdrop-blur-md shadow-[0_10px_40px_rgba(0,0,0,.5)] focus:outline-none focus-visible:ring-2 focus-visible:ring-film-amber"
    >
      {/* aperture icon */}
      <span className="relative flex h-8 w-8 items-center justify-center rounded-full border border-film-amber/50">
        <motion.span
          className="h-2.5 w-2.5 rounded-full bg-film-red"
          animate={{ scale: [1, 1.25, 1] }}
          transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}
        />
      </span>
      <span className="font-mono text-[11px] uppercase tracking-widest2 text-film-cream group-hover:text-film-amber transition-colors">
        {label}
      </span>
    </motion.button>
  );
}
