"use client";

import { useEffect, useRef } from "react";
import Lenis from "lenis";

interface Props {
  children: React.ReactNode;
  onScroll?: (progress: number) => void;
}

export default function SmoothScroll({ children, onScroll }: Props) {
  const cb = useRef(onScroll);
  cb.current = onScroll;

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = new Lenis({
      duration: reduced ? 0 : 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: !reduced,
    });

    lenis.on("scroll", ({ progress }: { progress: number }) => {
      cb.current?.(progress);
    });

    let raf = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, []);

  return <>{children}</>;
}
