import React from "react";
import Link from "next/link";
import { ShieldCheck, Scale, LineChart } from "lucide-react";

export const metadata = {
  title: "About Dealo",
  description: "Learn how Dealo verifies exact hardware variants and authorized Indian retail prices.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 space-y-10">
      <div className="space-y-3">
        <p className="text-xs font-bold uppercase tracking-wider text-emerald">
          About Dealo · Shop smarter. Save bigger.
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-obsidian">
          Transparent price intelligence built for Indian shoppers.
        </h1>
        <p className="text-base leading-relaxed text-muted">
          Dealo is an independent product discovery and price comparison platform designed
          to eliminate deceptive MRP inflation, mismatched product variants, and unverified
          retailer listings.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        <div className="rounded-2xl border border-border bg-pure p-6 space-y-2">
          <Scale className="h-6 w-6 text-emerald" />
          <h2 className="font-display text-base font-bold text-obsidian">
            Exact Variant Matching
          </h2>
          <p className="text-xs leading-relaxed text-muted">
            We match offers strictly by GTIN, EAN, UPC, model code, storage, RAM, size,
            and condition so 128GB and 256GB units are never mixed.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-pure p-6 space-y-2">
          <ShieldCheck className="h-6 w-6 text-emerald" />
          <h2 className="font-display text-base font-bold text-obsidian">
            Honest Cost Breakdown
          </h2>
          <p className="text-xs leading-relaxed text-muted">
            Offers are ranked on total known purchase cost (item price + shipping). Bank
            and exchange discounts are shown separately as conditional offers.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-pure p-6 space-y-2">
          <LineChart className="h-6 w-6 text-emerald" />
          <h2 className="font-display text-base font-bold text-obsidian">
            No Fabricated Claims
          </h2>
          <p className="text-xs leading-relaxed text-muted">
            When a price cannot be verified from an authorized feed or API, Dealo displays
            &ldquo;Check Price&rdquo; instead of guessing.
          </p>
        </div>
      </div>

      <div className="rounded-3xl border border-border bg-pure p-6 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-obsidian font-medium">
          Questions about retailer partnerships or data accuracy?
        </p>
        <Link
          href="/contact"
          className="rounded-xl bg-obsidian px-5 py-2.5 text-xs font-bold text-pure"
        >
          Contact Dealo
        </Link>
      </div>
    </div>
  );
}
