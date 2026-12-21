import React from "react";

export const metadata = {
  title: "Affiliate Disclosure",
  description: "Transparency disclosure for Dealo affiliate partnerships and commission links.",
};

export default function AffiliateDisclosurePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 space-y-6">
      <h1 className="font-display text-3xl font-extrabold text-obsidian">
        Affiliate Disclosure
      </h1>
      <div className="rounded-3xl border border-border bg-pure p-6 sm:p-8 space-y-4 text-sm leading-relaxed text-obsidian/90">
        <p>
          Dealo participates in authorized affiliate marketing programs to support free
          price tracking and comparison tools for shoppers across India.
        </p>
        <p className="rounded-2xl bg-ivory p-4 font-semibold text-obsidian border border-border">
          As an Amazon Associate, Dealo earns from qualifying purchases. Dealo may also
          earn commissions through Flipkart Affiliate, Cuelinks, Admitad, and authorized
          direct merchant partnerships at zero additional cost to you.
        </p>
        <p>
          Affiliate relationships never determine product ranking or &ldquo;Lowest
          Verified Total&rdquo; badges. Offers are ordered strictly by verified total
          known purchase cost for equivalent hardware variants.
        </p>
      </div>
    </div>
  );
}
