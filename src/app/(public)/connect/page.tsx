import React, { Suspense } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DealoConnectClient } from "@/components/connect/DealoConnectClient";
import { ThreeDProductScene } from "@/components/3d/ThreeDProductScene";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Dealo Connect — Better Deals Begin With Your Price",
  description:
    "Submit your target budget and city/PIN to receive competitive quotations from verified Indian online and local merchants.",
};

export default async function DealoConnectPage({
  searchParams,
}: {
  searchParams: Promise<{ product?: string }>;
}) {
  const sp = await searchParams;

  return (
    <div className="bg-porcelain pb-20">
      {/* Cinematic Dark Hero with Joining 3D Handshake Forms */}
      <section className="relative overflow-hidden bg-[#080811] pt-24 pb-16 sm:pt-28 sm:pb-20 text-pure">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(60% 65% at 75% 45%, rgba(101, 0, 255, 0.25) 0%, rgba(16, 16, 39, 0.85) 55%, #080811 100%)",
          }}
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid gap-10 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 space-y-5">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-lavender">
              Dealo Connect · Reverse Marketplace
            </span>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.04]">
              Better deals begin <span className="text-lavender">with your price.</span>
            </h1>
            <p className="max-w-2xl text-sm sm:text-base leading-relaxed text-porcelain/75">
              State the exact hardware you want, your target budget in INR, and your
              delivery PIN code. Verified participating retailers compete with real,
              binding quotations.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href="#connect-journey"
                className="inline-flex items-center gap-2 rounded-full bg-violet px-6 py-3 text-xs font-bold text-pure hover:bg-violet/90 transition-colors"
              >
                Start 7-Step Deal Request
                <ArrowRight className="h-4 w-4" />
              </a>
              <Link
                href="/business"
                className="inline-flex items-center gap-2 rounded-full border border-pure/20 bg-pure/5 px-6 py-3 text-xs font-bold text-pure hover:border-lavender/50 transition-colors"
              >
                Respond as a Merchant
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 h-64 sm:h-80 lg:h-[340px]">
            <ThreeDProductScene
              mode="connect-handshake"
              posterAlt="Dealo Connect 3D Agreement Symbol"
            />
          </div>
        </div>
      </section>

      <div
        id="connect-journey"
        className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8 space-y-8"
      >
        <Suspense
          fallback={
            <div className="rounded-3xl border border-border bg-pure p-8 text-sm text-muted">
              Loading Dealo Connect workspace...
            </div>
          }
        >
          <DealoConnectClient initialProduct={sp.product} />
        </Suspense>
      </div>
    </div>
  );
}
