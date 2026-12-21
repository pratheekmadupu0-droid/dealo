"use client";

import React, { useState } from "react";
import Link from "next/link";
import type { CatalogProductView } from "@/lib/catalog/queries";
import { PriceHistoryChart, type PriceHistoryPoint } from "./PriceHistoryChart";

export function PriceHistoryExplorer({
  products,
  historyMap,
}: {
  products: CatalogProductView[];
  historyMap: Record<string, PriceHistoryPoint[]>;
}) {
  const [selectedSlug, setSelectedSlug] = useState(products[0]?.slug || "");
  const activeProduct = products.find((p) => p.slug === selectedSlug) ?? products[0];
  const activeVariant = activeProduct?.variants[0];
  const points = activeVariant ? historyMap[activeVariant.id] ?? [] : [];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-pure p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <label
            htmlFor="history-product-select"
            className="block text-xs font-semibold uppercase tracking-wider text-muted"
          >
            Select Tracked Product
          </label>
          <select
            id="history-product-select"
            value={selectedSlug}
            onChange={(e) => setSelectedSlug(e.target.value)}
            className="mt-1.5 rounded-xl border border-border bg-ivory px-3.5 py-2 text-sm font-semibold text-obsidian focus:border-obsidian focus:outline-none"
          >
            {products.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.brand.name} {p.name} — {p.variants[0]?.variantName || "Standard"}
              </option>
            ))}
          </select>
        </div>

        {activeProduct && (
          <Link
            href={`/products/${activeProduct.slug}`}
            className="rounded-xl bg-obsidian px-4 py-2.5 text-xs font-bold text-pure hover:bg-obsidian/90 self-start sm:self-center"
          >
            View Live Offers ({activeVariant?.lowestOffer?.displayPrice ?? "Check Price"})
          </Link>
        )}
      </div>

      <div className="rounded-3xl border border-border bg-pure p-6 space-y-4">
        {activeProduct && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-bold text-obsidian">
                {activeProduct.name}
              </h2>
              <p className="text-xs text-muted">
                Variant: {activeVariant?.variantName} · {points.length} verified checkpoints
              </p>
            </div>
          </div>
        )}
        <PriceHistoryChart points={points} />
      </div>
    </div>
  );
}
