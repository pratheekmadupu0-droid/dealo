"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Handshake, Search, TrendingDown } from "lucide-react";
import { useIntro } from "@/components/intro/IntroContext";
import { formatInr } from "@/lib/catalog/comparison";

const SplineProductStudio = dynamic(
  () =>
    import("@/components/3d/SplineProductStudio").then(
      (mod) => mod.SplineProductStudio
    ),
  {
    ssr: false,
    loading: () => <div className="h-full w-full bg-transparent" />,
  }
);

export interface HeroHighlightItem {
  label: string;
  priceInr: number | null;
  retailerName: string;
  href: string;
}

export function CinematicHero({
  highlights,
}: {
  highlights: HeroHighlightItem[];
}) {
  const router = useRouter();
  const { introActive, heroRevealReady } = useIntro();
  const [query, setQuery] = useState("");
  const [scrollProgress, setScrollProgress] = useState(0);

  const heroSectionRef = useRef<HTMLElement>(null);
  const sweepRef = useRef<HTMLDivElement>(null);
  const headlineLine1Ref = useRef<HTMLSpanElement>(null);
  const headlineLine2Ref = useRef<HTMLSpanElement>(null);
  const subCopyRef = useRef<HTMLParagraphElement>(null);
  const searchWrapRef = useRef<HTMLDivElement>(null);
  const indicatorsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!heroRevealReady) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      // Opening sequence coordinated cleanly after intro completes
      const tl = gsap.timeline();

      // Scene 1 (0 - 0.5s): Subtle studio lighting sweep
      if (sweepRef.current) {
        tl.fromTo(
          sweepRef.current,
          { xPercent: -100, opacity: 0.35 },
          { xPercent: 140, opacity: 0, duration: 1.1, ease: "power2.out" },
          0
        );
      }

      // Scene 4 (masked headline reveal without hiding search controls)
      if (headlineLine1Ref.current && headlineLine2Ref.current) {
        tl.fromTo(
          [headlineLine1Ref.current, headlineLine2Ref.current],
          { yPercent: 22, opacity: 0.85 },
          { yPercent: 0, opacity: 1, stagger: 0.14, duration: 0.75, ease: "power3.out" },
          0.2
        );
      }

      if (subCopyRef.current) {
        tl.fromTo(
          subCopyRef.current,
          { y: 12, opacity: 0.85 },
          { y: 0, opacity: 1, duration: 0.6, ease: "power2.out" },
          0.35
        );
      }

      // Scene 5: Price intelligence indicators converge cleanly on the right rail
      if (indicatorsRef.current) {
        tl.fromTo(
          indicatorsRef.current.children,
          { y: 14, opacity: 0 },
          { y: 0, opacity: 1, stagger: 0.12, duration: 0.6, ease: "power2.out" },
          0.6
        );
      }

      // Scroll-driven camera perspective shift (desktop only)
      if (heroSectionRef.current && window.innerWidth >= 768) {
        ScrollTrigger.create({
          trigger: heroSectionRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
          onUpdate: (self) => {
            setScrollProgress(self.progress);
          },
        });
      }
    }, heroSectionRef);

    return () => ctx.revert();
  }, [heroRevealReady]);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search");
  }

  return (
    <section
      ref={heroSectionRef}
      className="relative min-h-[92svh] lg:min-h-[100svh] w-full overflow-hidden bg-gradient-to-b from-[#080811] via-[#101027] to-[#0E0E24] text-porcelain flex items-center"
    >
      {/* Full-Bleed Atmospheric Violet Studio Lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[12%] h-[540px] w-[540px] rounded-full bg-violet/25 blur-[150px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-b from-transparent to-[#080811]/70"
      />
      <div
        ref={sweepRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-lavender/12 to-transparent z-10"
      />

      {/* Full-Bleed Seamless 3D Environment (no bordered box) */}
      <div className="pointer-events-none lg:pointer-events-auto absolute inset-0 z-0 opacity-90 lg:opacity-100">
        <SplineProductStudio
          className="h-full w-full"
          scrollProgress={scrollProgress}
          paused={introActive}
        />
      </div>

      {/* Left Editorial Content + Immediately Accessible Search */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pt-24 pb-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 items-end">
          <div className="lg:col-span-7 space-y-6">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-lavender">
              The Art of the Deal
            </p>

            <h1 className="font-display text-4xl sm:text-6xl lg:text-[4.25rem] font-extrabold tracking-tight leading-[1.03] text-pure">
              <span ref={headlineLine1Ref} className="block overflow-hidden">
                Great deals aren&apos;t found.
              </span>
              <span ref={headlineLine2Ref} className="block overflow-hidden text-lavender">
                They&apos;re made.
              </span>
            </h1>

            <p
              ref={subCopyRef}
              className="max-w-lg text-base sm:text-lg text-porcelain/80 leading-relaxed"
            >
              Compare smarter. Negotiate better. Shop with confidence.
            </p>

            {/* Primary Actions */}
            <div className="flex flex-wrap items-center gap-3.5">
              <Link
                href="/compare"
                className="inline-flex items-center gap-2 rounded-full bg-violet px-6 py-3.5 text-sm font-bold text-pure hover:bg-violet/90 transition-colors shadow-lg shadow-violet/25"
              >
                Find My Best Deal
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/connect"
                className="inline-flex items-center gap-2 rounded-full border border-pure/25 bg-pure/8 px-6 py-3.5 text-sm font-semibold text-pure backdrop-blur-md hover:border-lavender hover:bg-pure/14 transition-colors"
              >
                <Handshake className="h-4 w-4 text-lavender" />
                Make a Deal
              </Link>
            </div>

            {/* Immediate Intelligent Search Field */}
            <div ref={searchWrapRef} className="max-w-xl pt-2">
              <form
                onSubmit={handleSearch}
                className="flex flex-col sm:flex-row gap-2 rounded-2xl border border-pure/20 bg-pure/95 p-1.5 shadow-2xl"
              >
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Product name, model number, natural language, or URL..."
                    aria-label="Search products or paste URL"
                    className="w-full rounded-xl bg-transparent py-3 pl-10 pr-3 text-sm text-obsidian placeholder:text-muted focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-xl bg-obsidian px-5 py-3 text-xs font-bold text-pure hover:bg-violet transition-colors cursor-pointer shrink-0"
                >
                  Search Deals
                </button>
              </form>
            </div>
          </div>

          {/* Right Bottom: Subtle Floating Price Intelligence Indicators (Separated from text) */}
          <div className="lg:col-span-5 flex flex-col items-stretch lg:items-end justify-end">
            {highlights.length > 0 && (
              <div
                ref={indicatorsRef}
                className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2.5 w-full lg:max-w-xs"
              >
                {highlights.slice(0, 3).map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="group rounded-2xl border border-pure/15 bg-[#080811]/70 px-4 py-3 backdrop-blur-md hover:border-lavender transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-semibold text-porcelain/85 group-hover:text-pure">
                        {item.label}
                      </span>
                      <TrendingDown className="h-3.5 w-3.5 text-savings shrink-0" />
                    </div>
                    <div className="mt-1 flex items-baseline justify-between gap-2">
                      <span className="font-display text-sm font-extrabold text-pure">
                        {item.priceInr !== null ? formatInr(item.priceInr) : "Check Price"}
                      </span>
                      <span className="text-[11px] font-semibold text-savings">
                        {item.retailerName}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
