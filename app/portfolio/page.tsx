"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import SmoothScroll from "@/components/shared/SmoothScroll";
import Nav from "@/components/portfolio/Nav";
import Hero from "@/components/portfolio/Hero";
import Marquee from "@/components/portfolio/Marquee";
import About from "@/components/portfolio/About";
import Services from "@/components/portfolio/Services";
import Equipment from "@/components/portfolio/Equipment";
import Gallery from "@/components/portfolio/Gallery";
import Faq from "@/components/portfolio/Faq";
import Footer from "@/components/portfolio/Footer";
import AIButton from "@/components/ai/AIButton";
import { PORTFOLIO_ITEMS } from "@/constants/content";

export default function PortfolioPage() {
  const router = useRouter();
  const [leaving, setLeaving] = useState(false);

  const openAssistant = useCallback(() => {
    // the AI lives inside the camera lens on the landing page —
    // fade out, then let the lens-zoom take over there.
    setLeaving(true);
    setTimeout(() => router.push("/?ai=1"), 450);
  }, [router]);

  return (
    <SmoothScroll>
      <main
        className={`min-h-screen bg-film-ivory text-film-ink transition-opacity duration-500 ${
          leaving ? "opacity-0" : "opacity-100"
        }`}
      >
        <Nav onAssistant={openAssistant} />
        <Hero />
        <Marquee items={PORTFOLIO_ITEMS.slice(0, 7)} direction={1} />
        <Marquee items={PORTFOLIO_ITEMS.slice(7)} direction={-1} />
        <About />
        <Services onAssistant={openAssistant} />
        <Equipment />
        <Gallery />
        <Faq />
        <Footer onAssistant={openAssistant} />
        <AIButton onClick={openAssistant} />
      </main>
    </SmoothScroll>
  );
}
