"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { CinematicReveal } from "@/components/ui/CinematicReveal";
import { formatInr } from "@/lib/catalog/comparison";
import { MOTION_EASE } from "@/lib/motion/tokens";

export interface EditorialCategoryItem {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  productImage: string | null;
  productCount: number;
  startingPriceInr: number | null;
}

const FALLBACK_CATEGORY_VISUALS: Record<string, { image: string; accent: string; subtitle: string }> = {
  smartphones: {
    image: "/images/products/smartphone-pro.svg",
    accent: "from-[#101027] via-[#1B1348] to-[#080811]",
    subtitle: "Flagship handsets, exact storage & GTIN matching",
  },
  laptops: {
    image: "/images/products/laptop-pro.svg",
    accent: "from-[#0D1326] via-[#171238] to-[#080811]",
    subtitle: "Creator notebooks, RAM variants & card offers separated",
  },
  audio: {
    image: "/images/guide-audio.jpg",
    accent: "from-[#120F24] via-[#26144D] to-[#080811]",
    subtitle: "ANC headphones, studio monitors & wireless earbuds",
  },
  wearables: {
    image: "/images/products/smartwatch-titanium.svg",
    accent: "from-[#0C1524] via-[#142038] to-[#080811]",
    subtitle: "Titanium smartwatches & health trackers",
  },
  cameras: {
    image: "/images/products/camera-mirrorless.svg",
    accent: "from-[#141225] via-[#241645] to-[#080811]",
    subtitle: "Mirrorless bodies & authorized kit pricing",
  },
  televisions: {
    image: "/images/products/oled-tv.svg",
    accent: "from-[#0B1220] via-[#161E36] to-[#080811]",
    subtitle: "OLED & QLED panels compared with delivery costs",
  },
};

export function EditorialCategories({
  categories,
}: {
  categories: EditorialCategoryItem[];
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  const scrollByAmount = (direction: -1 | 1) => {
    if (!scrollerRef.current) return;
    scrollerRef.current.scrollBy({
      left: direction * 360,
      behavior: "smooth",
    });
  };

  return (
    <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
      <CinematicReveal>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet">
              Section A · Curated Category Discovery
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-obsidian">
              Explore by hardware discipline.
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => scrollByAmount(-1)}
                aria-label="Scroll categories left"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-pure text-obsidian hover:border-violet transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollByAmount(1)}
                aria-label="Scroll categories right"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-pure text-obsidian hover:border-violet transition-colors"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <Link
              href="/categories"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-violet hover:underline"
            >
              All categories
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </CinematicReveal>

      <div
        ref={scrollerRef}
        className="mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 scrollbar-none lg:grid lg:grid-cols-3 lg:overflow-visible lg:pb-0"
      >
        {categories.map((cat, idx) => {
          const fallback = FALLBACK_CATEGORY_VISUALS[cat.slug] ?? {
            image: "/images/hero-editorial.jpg",
            accent: "from-[#101027] to-[#080811]",
            subtitle: cat.description ?? "Verified multi-retailer hardware pricing",
          };
          const imageSrc = cat.productImage ?? fallback.image;
          const isLead = idx === 0;

          return (
            <motion.div
              key={cat.slug}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: Math.min(idx * 0.05, 0.2), ease: MOTION_EASE.out }}
              className={`snap-start shrink-0 w-[82vw] sm:w-[340px] lg:w-auto ${
                isLead ? "lg:col-span-2" : ""
              }`}
            >
              <Link
                href={`/categories/${cat.slug}`}
                className="group relative flex h-full min-h-[260px] flex-col justify-between overflow-hidden rounded-3xl bg-[#080811] p-6 sm:p-7 text-pure shadow-sm hover:shadow-xl transition-shadow"
              >
                <div
                  className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${fallback.accent} opacity-95`}
                />

                {/* Soft rim glow */}
                <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-violet/25 blur-3xl transition-opacity duration-300 group-hover:opacity-90" />

                <div className="relative z-10 flex items-start justify-between gap-4">
                  <div className="max-w-xs">
                    <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-lavender">
                      {cat.productCount > 0
                        ? `${cat.productCount} tracked ${cat.productCount === 1 ? "line" : "lines"}`
                        : "Live Category"}
                    </span>
                    <h3 className="mt-1.5 font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-pure group-hover:text-lavender transition-colors">
                      {cat.name}
                    </h3>
                    <p className="mt-2 text-xs sm:text-sm leading-relaxed text-porcelain/70">
                      {cat.description ?? fallback.subtitle}
                    </p>
                  </div>

                  <div className="relative h-28 w-28 sm:h-36 sm:w-36 shrink-0 overflow-hidden rounded-2xl bg-pure/95 p-2.5 shadow-lg transition-transform duration-300 group-hover:scale-105">
                    <img
                      src={imageSrc}
                      alt={cat.name}
                      className="h-full w-full object-contain"
                    />
                  </div>
                </div>

                <div className="relative z-10 mt-6 flex items-center justify-between border-t border-pure/10 pt-4 text-xs">
                  <div>
                    {cat.startingPriceInr ? (
                      <span className="font-semibold text-porcelain">
                        From{" "}
                        <span className="font-display text-sm font-bold text-savings">
                          {formatInr(cat.startingPriceInr)}
                        </span>
                      </span>
                    ) : (
                      <span className="text-porcelain/65">Explore verified offers</span>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1 font-semibold text-lavender group-hover:translate-x-0.5 transition-transform">
                    Open category
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
