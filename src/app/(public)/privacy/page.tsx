import React from "react";

export const metadata = {
  title: "Privacy Policy",
  description: "Dealo privacy policy covering PostgreSQL catalog data, Firebase Authentication, and user consent.",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 space-y-6">
      <h1 className="font-display text-3xl font-extrabold text-obsidian">Privacy Policy</h1>
      <div className="rounded-3xl border border-border bg-pure p-6 sm:p-8 space-y-4 text-sm leading-relaxed text-obsidian/90">
        <p>
          Dealo respects visitor privacy. Anonymous visitors can browse products, search
          retailers, and compare verified offers without creating an account.
        </p>
        <h2 className="font-display text-lg font-bold text-obsidian pt-2">
          1. Account &amp; Personal Data
        </h2>
        <p>
          When you sign in using Google via Firebase Authentication, your profile
          metadata, saved wishlist items, price drop alerts, and optional push notification
          tokens are stored in Cloud Firestore under strict user-owned security rules.
        </p>
        <h2 className="font-display text-lg font-bold text-obsidian pt-2">
          2. Analytics &amp; Outbound Clicks
        </h2>
        <p>
          Firebase Analytics loads only when you opt in via our consent controls. Outbound
          clicks to partner retailers record anonymized click tokens and hashed network
          identifiers for affiliate attribution and fraud prevention.
        </p>
      </div>
    </div>
  );
}
