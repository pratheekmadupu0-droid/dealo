import React from "react";
import Link from "next/link";
import { LocalStoresClient } from "@/components/local/LocalStoresClient";
import { PageHeaderHero } from "@/components/ui/PageHeaderHero";

export const metadata = {
  title: "Local Retailer Discovery",
  description:
    "Discover verified local electronics and retail stores starting in Hyderabad, compare against online TruePrice, and request pickup deals.",
};

export default function LocalPage() {
  return (
    <div className="bg-porcelain pb-20">
      <PageHeaderHero
        eyebrow="Dealo Local · Hyderabad & Expanding"
        title="Local Store Pickup"
        accentText="vs Online Price."
        description="Find verified participating neighborhood retailers with official GST invoicing, same-day store pickup, and direct Dealo Connect quotes."
        rightSlot={
          <Link
            href="/connect"
            className="rounded-full bg-violet px-5 py-2.5 text-xs font-bold text-pure hover:bg-violet/90 transition-colors"
          >
            Request Local Quote
          </Link>
        }
      />

      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <LocalStoresClient />
      </div>
    </div>
  );
}
