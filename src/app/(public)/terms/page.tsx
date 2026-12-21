import React from "react";

export const metadata = {
  title: "Terms & Conditions",
  description: "Terms of service for using the Dealo price comparison platform.",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 space-y-6">
      <h1 className="font-display text-3xl font-extrabold text-obsidian">
        Terms &amp; Conditions
      </h1>
      <div className="rounded-3xl border border-border bg-pure p-6 sm:p-8 space-y-4 text-sm leading-relaxed text-obsidian/90">
        <p>
          Dealo provides product discovery and price comparison across authorized online
          retailers in India. Final checkout, payment, shipping, warranty, and returns are
          governed solely by the destination merchant.
        </p>
        <h2 className="font-display text-lg font-bold text-obsidian pt-2">
          Pricing &amp; Availability
        </h2>
        <p>
          Retailer prices and stock availability can change at any time. Always confirm
          the final total price, shipping fee, and conditional bank terms on the
          merchant&apos;s checkout page before placing an order.
        </p>
      </div>
    </div>
  );
}
