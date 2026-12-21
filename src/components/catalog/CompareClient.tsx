"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import {
  CheckCircle2,
  ExternalLink,
  Filter,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Truck,
  X,
} from "lucide-react";
import type { CatalogProductView } from "@/lib/catalog/queries";
import { formatInr } from "@/lib/catalog/comparison";
import { MOTION_EASE } from "@/lib/motion/tokens";

export function CompareClient({
  allProducts,
  initialSlugs,
}: {
  allProducts: CatalogProductView[];
  initialSlugs: string[];
}) {
  const defaultSlugs =
    initialSlugs.length > 0
      ? initialSlugs.slice(0, 3)
      : allProducts.slice(0, 2).map((p) => p.slug);

  const [selectedSlugs, setSelectedSlugs] = useState<string[]>(defaultSlugs);
  const [searchTerm, setSearchTerm] = useState("");
  const [diffOnly, setDiffOnly] = useState(false);

  const selectedProducts = useMemo(
    () =>
      selectedSlugs
        .map((s) => allProducts.find((p) => p.slug === s))
        .filter((p): p is CatalogProductView => Boolean(p)),
    [allProducts, selectedSlugs]
  );

  const filteredCandidates = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return allProducts.filter((p) => {
      if (selectedSlugs.includes(p.slug)) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.brand.name.toLowerCase().includes(q) ||
        (p.modelNumber?.toLowerCase().includes(q) ?? false) ||
        p.category.name.toLowerCase().includes(q)
      );
    });
  }, [allProducts, selectedSlugs, searchTerm]);

  const specRows = useMemo(() => {
    const keys = new Set<string>();
    for (const prod of selectedProducts) {
      for (const [group, attrs] of Object.entries(prod.specs)) {
        for (const attrName of Object.keys(attrs)) {
          keys.add(`${group} · ${attrName}`);
        }
      }
    }
    return Array.from(keys).map((compositeKey) => {
      const [group, attr] = compositeKey.split(" · ");
      const values = selectedProducts.map((p) => p.specs?.[group]?.[attr] || "—");
      const nonEmpty = new Set(values.map((v) => v.trim().toLowerCase()));
      const isDifferent = selectedProducts.length > 1 && nonEmpty.size > 1;
      return { compositeKey, group, attr, values, isDifferent };
    });
  }, [selectedProducts]);

  const visibleSpecRows = diffOnly
    ? specRows.filter((row) => row.isDifferent)
    : specRows;

  function addProduct(slug: string) {
    if (!slug || selectedSlugs.includes(slug) || selectedSlugs.length >= 3) return;
    setSelectedSlugs((prev) => [...prev, slug]);
    setSearchTerm("");
  }

  function removeProduct(slug: string) {
    setSelectedSlugs((prev) => prev.filter((s) => s !== slug));
  }

  return (
    <div className="space-y-8">
      {/* Research Lab Controls */}
      <div className="rounded-3xl border border-border bg-pure p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-muted">
              Active Bench ({selectedProducts.length}/3):
            </span>
            <AnimatePresence mode="popLayout">
              {selectedProducts.map((p) => (
                <motion.span
                  layout
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.2, ease: MOTION_EASE.out }}
                  key={p.slug}
                  className="inline-flex items-center gap-2 rounded-full bg-porcelain border border-border px-3.5 py-1.5 text-xs font-semibold text-obsidian"
                >
                  <span className="h-2 w-2 rounded-full bg-violet" />
                  {p.brand.name} {p.name}
                  <button
                    type="button"
                    onClick={() => removeProduct(p.slug)}
                    aria-label={`Remove ${p.name}`}
                    className="text-muted hover:text-obsidian cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </motion.span>
              ))}
            </AnimatePresence>
          </div>

          <button
            type="button"
            onClick={() => setDiffOnly((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              diffOnly
                ? "bg-violet text-pure"
                : "border border-border bg-porcelain text-obsidian hover:border-violet"
            }`}
          >
            <Filter className="h-3.5 w-3.5" />
            {diffOnly ? "Showing Differences Only" : "Highlight Differences"}
          </button>
        </div>

        {selectedProducts.length < 3 && (
          <div className="grid gap-3 md:grid-cols-12 items-center border-t border-border pt-4">
            <div className="md:col-span-5 relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Filter hardware by model, brand, category..."
                className="w-full rounded-xl border border-border bg-porcelain py-2 pl-9 pr-3 text-xs text-obsidian placeholder:text-muted focus:border-violet focus:outline-none"
              />
            </div>

            <div className="md:col-span-7 flex items-center gap-2">
              <Plus className="h-4 w-4 text-violet shrink-0" />
              <select
                value=""
                onChange={(e) => addProduct(e.target.value)}
                aria-label="Add product to compare"
                className="w-full rounded-xl border border-border bg-porcelain px-3 py-2 text-xs font-semibold text-obsidian focus:border-violet focus:outline-none"
              >
                <option value="">
                  Add matching product to laboratory ({filteredCandidates.length} available)...
                </option>
                {filteredCandidates.map((p) => (
                  <option key={p.slug} value={p.slug}>
                    {p.brand.name} {p.name} — {p.variants[0]?.variantName}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>

      {selectedProducts.length === 0 ? (
        <div className="rounded-3xl border border-border bg-pure p-14 text-center space-y-3">
          <p className="font-display text-lg font-bold text-obsidian">
            No products currently loaded on the comparison bench.
          </p>
          <p className="text-sm text-muted">
            Select up to 3 hardware variants above to compare exact specifications,
            DealScores, and TruePrice retailer costs.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-border bg-pure shadow-xs">
          <table className="w-full min-w-[740px] text-left border-collapse">
            <thead>
              <tr className="border-b border-border bg-[#080811] text-pure">
                <th className="w-56 p-6 text-xs font-bold uppercase tracking-[0.16em] text-lavender align-top">
                  Hardware Matrix
                </th>
                {selectedProducts.map((prod) => {
                  const v = prod.variants[0];
                  return (
                    <th key={prod.slug} className="p-6 align-top">
                      <motion.div layout transition={{ duration: 0.25, ease: MOTION_EASE.out }}>
                        <Link
                          href={`/products/${prod.slug}`}
                          className="block space-y-3 group"
                        >
                          <div className="h-40 rounded-2xl bg-pure/95 p-4 flex items-center justify-center">
                            <img
                              src={prod.primaryImageUrl}
                              alt={prod.name}
                              className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                            />
                          </div>
                          <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-lavender">
                              {prod.brand.name} · {prod.category.name}
                            </span>
                            <p className="mt-1 font-display text-base font-extrabold text-pure group-hover:text-lavender transition-colors">
                              {prod.name}
                            </p>
                            {v && (
                              <p className="mt-0.5 text-xs font-normal text-porcelain/70">
                                {v.variantName}
                              </p>
                            )}
                          </div>
                        </Link>
                      </motion.div>
                    </th>
                  );
                })}
              </tr>
            </thead>

            <tbody className="divide-y divide-border text-sm">
              {/* TruePrice Summary Row */}
              <tr className="bg-porcelain/40">
                <td className="p-5 font-bold text-obsidian align-top">
                  Effective TruePrice
                  <p className="mt-1 text-[11px] font-normal text-muted">
                    Base + shipping + fees − instant discounts
                  </p>
                </td>
                {selectedProducts.map((prod) => {
                  const lowest = prod.variants[0]?.lowestOffer;
                  return (
                    <td key={prod.slug} className="p-5 align-top">
                      <p className="font-display text-2xl font-extrabold text-obsidian">
                        {lowest?.truePrice.displayEffectivePayable ??
                          lowest?.displayPrice ??
                          "Check Price"}
                      </p>
                      {lowest && (
                        <div className="mt-2 space-y-1 text-xs">
                          {lowest.isLowestPrice && (
                            <span className="inline-flex items-center gap-1 font-bold text-savings">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Verified Lowest · {lowest.retailerName}
                            </span>
                          )}
                          <p className="text-[11px] text-muted">
                            Base: {lowest.price !== null ? formatInr(lowest.price) : "N/A"} ·
                            Shipping:{" "}
                            {lowest.shippingCost !== null
                              ? lowest.shippingCost === 0
                                ? "Free"
                                : formatInr(lowest.shippingCost)
                              : "Check"}
                          </p>
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>

              {/* DealScore Row */}
              <tr>
                <td className="p-5 font-semibold text-muted align-top">
                  <span className="inline-flex items-center gap-1.5 text-obsidian font-bold">
                    <Sparkles className="h-4 w-4 text-violet" />
                    Dealo DealScore
                  </span>
                </td>
                {selectedProducts.map((prod) => {
                  const ds = prod.variants[0]?.lowestOffer?.dealScore;
                  return (
                    <td key={prod.slug} className="p-5 align-top">
                      {ds?.score !== null && ds?.score !== undefined ? (
                        <div className="space-y-1.5">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-violet/10 px-3 py-1 font-display text-sm font-extrabold text-violet">
                            {ds.score} / 100
                          </span>
                          <p className="text-[11px] text-muted">{ds.verdict}</p>
                        </div>
                      ) : (
                        <span className="text-xs text-muted">
                          {ds?.verdict ?? "Insufficient data for full DealScore"}
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>

              {/* Warranty & Delivery Row */}
              <tr>
                <td className="p-5 font-semibold text-muted align-top">
                  Warranty &amp; Delivery
                </td>
                {selectedProducts.map((prod) => {
                  const low = prod.variants[0]?.lowestOffer;
                  return (
                    <td key={prod.slug} className="p-5 align-top space-y-1.5 text-xs">
                      <div className="flex items-start gap-1.5 text-obsidian">
                        <ShieldCheck className="h-3.5 w-3.5 text-savings shrink-0 mt-0.5" />
                        <span>{low?.warrantyDetails || "Standard brand warranty"}</span>
                      </div>
                      <div className="flex items-start gap-1.5 text-muted">
                        <Truck className="h-3.5 w-3.5 text-violet shrink-0 mt-0.5" />
                        <span>{low?.deliveryEstimate || "Verify ETA at retailer"}</span>
                      </div>
                    </td>
                  );
                })}
              </tr>

              {/* Authorized Retailers */}
              <tr>
                <td className="p-5 font-semibold text-muted align-top">
                  Authorized Retailers
                </td>
                {selectedProducts.map((prod) => {
                  const offers = prod.variants[0]?.offers ?? [];
                  return (
                    <td key={prod.slug} className="p-5 align-top space-y-2">
                      {offers.length > 0 ? (
                        offers.map((o) => (
                          <div
                            key={o.id}
                            className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs ${
                              o.isLowestPrice
                                ? "border-savings/40 bg-savings/5"
                                : "border-border bg-porcelain/40"
                            }`}
                          >
                            <div className="min-w-0">
                              <span className="font-semibold text-obsidian block truncate">
                                {o.retailerName}
                              </span>
                              <span className="text-[10px] text-muted">
                                {o.stockStatus.replace("_", " ")}
                              </span>
                            </div>
                            <a
                              href={`/api/out/${encodeURIComponent(o.id)}`}
                              target="_blank"
                              rel="noopener noreferrer sponsored"
                              className="inline-flex items-center gap-1 font-bold text-savings hover:underline shrink-0"
                            >
                              {o.truePrice.displayEffectivePayable}
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          </div>
                        ))
                      ) : (
                        <span className="text-xs text-muted">
                          No live retailer offers listed.
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>

              {/* Exact Variant Identifiers */}
              <tr>
                <td className="p-5 font-semibold text-muted">Model / GTIN</td>
                {selectedProducts.map((prod) => {
                  const v = prod.variants[0];
                  return (
                    <td key={prod.slug} className="p-5 font-mono text-xs text-obsidian">
                      <div>{prod.modelNumber || "—"}</div>
                      {v?.gtin && <div className="text-muted mt-0.5">{v.gtin}</div>}
                    </td>
                  );
                })}
              </tr>

              {/* Specification Rows */}
              {visibleSpecRows.map((row) => (
                <tr
                  key={row.compositeKey}
                  className={row.isDifferent ? "bg-violet/[0.03]" : undefined}
                >
                  <td className="p-4 text-xs font-semibold text-muted">
                    <span className="flex items-center gap-2">
                      {row.isDifferent && (
                        <span
                          className="h-1.5 w-1.5 rounded-full bg-violet shrink-0"
                          title="Specification differs across compared items"
                        />
                      )}
                      {row.compositeKey}
                    </span>
                  </td>
                  {selectedProducts.map((prod, idx) => (
                    <td
                      key={prod.slug}
                      className={`p-4 text-xs ${
                        row.isDifferent ? "font-bold text-obsidian" : "font-medium text-muted"
                      }`}
                    >
                      {row.values[idx]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
