"use client";

import React, { useEffect, useState } from "react";
import { formatInr } from "@/lib/catalog/comparison";

interface OfferRow {
  id: string;
  price: string | null;
  verificationStatus: string;
  isPriceVerified: boolean;
  stockStatus: string;
  retailer: { name: string };
  variant: { variantName: string; product: { name: string } };
}

export default function AdminPriceMonitorPage() {
  const [offers, setOffers] = useState<OfferRow[]>([]);
  const [filter, setFilter] = useState("ALL");

  async function load() {
    const res = await fetch("/api/admin/offers");
    if (res.ok) {
      const json = await res.json();
      setOffers(json.offers || []);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/offers").then(async (res) => {
      if (!active || !res.ok) return;
      const json = await res.json();
      setOffers(json.offers || []);
    });
    return () => {
      active = false;
    };
  }, []);

  async function setStatus(
    offer: OfferRow,
    verificationStatus: "VERIFIED" | "UNVERIFIED" | "EXPIRED" | "CONFLICTING" | "UNAVAILABLE",
    isPriceVerified: boolean
  ) {
    await fetch("/api/admin/offers", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: offer.id, verificationStatus, isPriceVerified }),
    });
    await load();
  }

  const filtered =
    filter === "ALL" ? offers : offers.filter((o) => o.verificationStatus === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-obsidian">
            Price Monitor
          </h1>
          <p className="text-xs text-muted">
            Audit verified, unverified (&ldquo;Check Price&rdquo;), expired, and conflicting
            retailer offers.
          </p>
        </div>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="rounded-xl border border-border bg-pure px-3 py-2 text-xs font-semibold"
        >
          <option value="ALL">All Statuses ({offers.length})</option>
          <option value="VERIFIED">Verified</option>
          <option value="UNVERIFIED">Unverified</option>
          <option value="EXPIRED">Expired</option>
          <option value="CONFLICTING">Conflicting</option>
          <option value="UNAVAILABLE">Unavailable</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-3xl border border-border bg-pure">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-border bg-ivory/50 uppercase text-muted font-bold">
            <tr>
              <th className="p-4">Product &amp; Variant</th>
              <th className="p-4">Retailer</th>
              <th className="p-4">Price</th>
              <th className="p-4">Verification</th>
              <th className="p-4 text-right">Controls</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.map((o) => (
              <tr key={o.id}>
                <td className="p-4">
                  <p className="font-bold text-obsidian">{o.variant.product.name}</p>
                  <p className="text-muted">{o.variant.variantName}</p>
                </td>
                <td className="p-4 font-semibold">{o.retailer.name}</td>
                <td className="p-4 font-mono">
                  {o.price ? formatInr(Number(o.price)) : "Check Price"}
                </td>
                <td className="p-4">
                  <span className="rounded-full bg-ivory px-2.5 py-0.5 font-bold text-[11px]">
                    {o.verificationStatus}
                  </span>
                </td>
                <td className="p-4 text-right space-x-2">
                  <button
                    type="button"
                    onClick={() => setStatus(o, "VERIFIED", true)}
                    className="rounded-lg border border-border px-2.5 py-1 font-semibold hover:border-emerald cursor-pointer"
                  >
                    Mark Verified
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatus(o, "EXPIRED", false)}
                    className="rounded-lg border border-border px-2.5 py-1 font-semibold hover:border-obsidian cursor-pointer"
                  >
                    Expire
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
