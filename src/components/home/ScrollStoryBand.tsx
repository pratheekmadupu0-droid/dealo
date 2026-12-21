"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import type { CatalogProductView } from "@/lib/catalog/queries";
import { formatInr } from "@/lib/catalog/comparison";

/**
 * Scroll-driven storytelling bridge transitioning seamlessly from the dark
 * #080811 / #101027 hero into the #F7F7FA Porcelain White discovery catalog.
 */
export function ScrollStoryBand({
  spotlightProduct,
}: {
  spotlightProduct: CatalogProductView | undefined;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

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
      if (cardRef.current && sectionRef.current) {
        gsap.fromTo(
          cardRef.current,
          { y: 28, opacity: 0.85 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            ease: "power2.out",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 82%",
              end: "top 40%",
              scrub: 0.6,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  if (!spotlightProduct) return null;
  const variant = spotlightProduct.variants[0];
  const offers = variant?.offers.slice(0, 3) ?? [];

  return (
    <section
      ref={sectionRef}
      className="relative bg-gradient-to-b from-[#0E0E24] via-[#1C1B3D] to-[#F7F7FA] pt-8 pb-16 px-4 sm:px-6 lg:px-8"
    >
      <div
        ref={cardRef}
        className="mx-auto max-w-6xl rounded-3xl border border-border bg-pure p-6 sm:p-10 shadow-xl"
      >
        <div className="grid gap-8 lg:grid-cols-12 items-center">
          <div className="lg:col-span-5 flex flex-col items-center justify-center rounded-2xl bg-porcelain p-8">
            <img
              src={spotlightProduct.primaryImageUrl}
              alt={spotlightProduct.name}
              className="h-56 w-full object-contain"
            />
          </div>

          <div className="lg:col-span-7 space-y-5">
            <div className="space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-wider text-violet">
                Exact Variant Comparison · {spotlightProduct.brand.name}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-obsidian">
                {spotlightProduct.name}
              </h2>
              {variant && (
                <p className="text-sm text-muted">
                  Matched by GTIN {variant.gtin || "—"} · {variant.variantName}
                </p>
              )}
            </div>

            <div className="divide-y divide-border rounded-2xl border border-border bg-porcelain/50">
              {offers.map((offer) => (
                <div
                  key={offer.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-obsidian">{offer.retailerName}</span>
                    {offer.isLowestPrice && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-savings/12 px-2.5 py-0.5 text-[11px] font-bold text-savings">
                        <CheckCircle2 className="h-3 w-3" />
                        Lowest TruePrice
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="font-display text-base font-extrabold text-obsidian">
                      {offer.truePrice.effectivePayableInr !== null
                        ? formatInr(offer.truePrice.effectivePayableInr)
                        : offer.displayPrice}
                    </span>
                    <a
                      href={`/api/out/${encodeURIComponent(offer.id)}`}
                      target="_blank"
                      rel="noopener noreferrer sponsored"
                      className="inline-flex items-center gap-1 text-xs font-bold text-violet hover:underline"
                    >
                      {offer.isPriceVerified ? "Visit Store" : "Check Price"}
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href={`/products/${spotlightProduct.slug}`}
                className="rounded-xl bg-violet px-5 py-2.5 text-xs font-bold text-pure hover:bg-violet/90"
              >
                Inspect Full TruePrice &amp; History
              </Link>
              <Link
                href={`/compare?products=${encodeURIComponent(spotlightProduct.slug)}`}
                className="rounded-xl border border-border px-5 py-2.5 text-xs font-bold text-obsidian hover:border-violet"
              >
                Side-by-Side Specs
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
