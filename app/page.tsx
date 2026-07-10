"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import LoadingScreen from "@/components/landing/LoadingScreen";
import StorySections from "@/components/landing/StorySections";
import ShutterFlash from "@/components/landing/ShutterFlash";
import SmoothScroll from "@/components/shared/SmoothScroll";
import LensZoom from "@/components/ai/LensZoom";
import ChatInterface from "@/components/ai/ChatInterface";
import AIButton from "@/components/ai/AIButton";

const CameraScene = dynamic(() => import("@/components/landing/CameraScene"), {
  ssr: false,
});

function Landing() {
  const router = useRouter();
  const params = useSearchParams();
  const openAiOnArrive = params.get("ai") === "1";

  const [loaded, setLoaded] = useState(false);
  const [shutterFired, setShutterFired] = useState(false);
  const [lensZoom, setLensZoom] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const scrollProgress = useRef(0);
  const autoOpened = useRef(false);

  const fireShutter = useCallback(() => {
    if (shutterFired || lensZoom) return;
    setShutterFired(true);
    setTimeout(() => router.push("/portfolio"), 850);
  }, [router, shutterFired, lensZoom]);

  const startLensZoom = useCallback(() => {
    if (lensZoom) return;
    window.scrollTo({ top: 0, behavior: "smooth" });
    setLensZoom(true);
    setTimeout(() => setChatOpen(true), 1450);
  }, [lensZoom]);

  const closeChat = useCallback(() => {
    setChatOpen(false);
    setTimeout(() => setLensZoom(false), 300);
    // clear ?ai=1 so closing the assistant returns to the home screen
    router.replace("/", { scroll: false });
  }, [router]);

  // arriving from the portfolio's AI button → zoom straight into the lens
  useEffect(() => {
    if (loaded && openAiOnArrive && !autoOpened.current) {
      autoOpened.current = true;
      const t = setTimeout(startLensZoom, 600);
      return () => clearTimeout(t);
    }
  }, [loaded, openAiOnArrive, startLensZoom]);

  return (
    <SmoothScroll onScroll={(p) => (scrollProgress.current = p)}>
      <main className="grain vignette relative bg-film-black">
        <LoadingScreen onComplete={() => setLoaded(true)} />

        {/* header */}
        <motion.header
          initial={{ opacity: 0, y: -12 }}
          animate={loaded ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="fixed inset-x-0 top-0 z-40 flex items-center justify-between px-6 py-5 md:px-10"
        >
          <p className="font-display text-2xl tracking-wide text-film-cream">35mm</p>
          <Link
            href="/portfolio"
            className="eyebrow transition-colors hover:text-film-cream focus:outline-none focus-visible:ring-2 focus-visible:ring-film-amber"
          >
            Enter studio →
          </Link>
        </motion.header>

        {/* fixed 3D camera stage */}
        <div className="fixed inset-0 z-0" aria-hidden={lensZoom}>
          {loaded && (
            <CameraScene
              scrollProgress={scrollProgress}
              onShutter={fireShutter}
              shutterFired={shutterFired}
              lensZoom={lensZoom}
            />
          )}
        </div>

        {/* red-button hint */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={loaded && !lensZoom ? { opacity: 1 } : { opacity: 0 }}
          transition={{ delay: 2.4, duration: 1 }}
          className="pointer-events-none fixed bottom-24 left-1/2 z-10 -translate-x-1/2 font-mono text-[10px] uppercase tracking-widest2 text-film-smoke"
        >
          Find the red shutter button · click it
        </motion.p>

        {/* scrolling story */}
        {loaded && !lensZoom && <StorySections />}

        {/* AI */}
        {loaded && !lensZoom && <AIButton onClick={startLensZoom} />}
        <LensZoom active={lensZoom} />
        <ChatInterface open={chatOpen} onClose={closeChat} />

        <ShutterFlash active={shutterFired} />
      </main>
    </SmoothScroll>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div className="h-screen bg-film-black" />}>
      <Landing />
    </Suspense>
  );
}
