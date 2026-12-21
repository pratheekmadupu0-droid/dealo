"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { GSAP_TIMING } from "@/lib/motion/tokens";

interface CinematicRevealProps {
  children: React.ReactNode;
  className?: string;
  yOffset?: number;
  delay?: number;
}

/**
 * GSAP ScrollTrigger masked reveal container.
 * Cleans up automatically on unmount and respects prefers-reduced-motion.
 */
export function CinematicReveal({
  children,
  className = "",
  yOffset = 22,
  delay = 0,
}: CinematicRevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      (window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        window.innerWidth < 768)
    ) {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      if (!ref.current) return;
      gsap.fromTo(
        ref.current,
        { y: yOffset, opacity: 0.88 },
        {
          y: 0,
          opacity: 1,
          duration: GSAP_TIMING.sectionReveal,
          delay,
          ease: "power2.out",
          scrollTrigger: {
            trigger: ref.current,
            start: "top 88%",
            once: true,
          },
        }
      );
    }, ref);

    return () => ctx.revert();
  }, [delay, yOffset]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
