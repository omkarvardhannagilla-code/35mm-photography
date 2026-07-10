"use client";

import { motion } from "framer-motion";
import Image from "next/image";

interface Item { file: string; label: string; place: string; }

export default function Marquee({ items, direction = 1 }: { items: Item[]; direction?: 1 | -1 }) {
  const doubled = [...items, ...items];
  return (
    <div className="overflow-hidden py-3" id="work" aria-label="Portfolio strip">
      <motion.div
        className="flex w-max gap-3"
        animate={{ x: direction === 1 ? ["0%", "-50%"] : ["-50%", "0%"] }}
        transition={{ repeat: Infinity, duration: 46, ease: "linear" }}
      >
        {doubled.map((it, i) => (
          <figure
            key={`${it.file}-${i}`}
            className="group relative h-52 w-72 shrink-0 overflow-hidden bg-film-cream md:h-64 md:w-96"
          >
            <Image
              src={`/portfolio/${it.file}`}
              alt={`${it.label} photography in ${it.place}`}
              fill
              sizes="(max-width: 768px) 288px, 384px"
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <figcaption className="absolute inset-x-0 bottom-0 flex justify-between bg-gradient-to-t from-black/60 to-transparent px-4 pb-3 pt-8 font-mono text-[10px] uppercase tracking-widest2 text-film-ivory">
              <span>{it.label}</span>
              <span className="opacity-70">{it.place}</span>
            </figcaption>
          </figure>
        ))}
      </motion.div>
    </div>
  );
}
