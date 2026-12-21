"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  GitCompareArrows,
  Heart,
  Info,
  RefreshCw,
  ShieldCheck,
  Tag,
} from "lucide-react";
import type { CatalogProductView } from "@/lib/catalog/queries";
import { formatInr } from "@/lib/catalog/comparison";
import { useAuth } from "@/components/providers/AuthProvider";
import { PriceHistoryChart, type PriceHistoryPoint } from "./PriceHistoryChart";
import { TruePriceCalculator } from "./TruePriceCalculator";
import { DealScoreBadge } from "./DealScoreBadge";

interface ProductDetailClientProps {
  product: CatalogProductView;
  historyByVariant: Record<string, PriceHistoryPoint[]>;
  relatedProducts: CatalogProductView[];
}

export function ProductDetailClient({
  product,
  historyByVariant,
  relatedProducts,
}: ProductDetailClientProps) {
  const router = useRouter();
  const { user, isInWishlist, toggleWishlist, savePriceAlert } = useAuth();
  const [selectedVariantId, setSelectedVariantId] = useState(
    product.variants[0]?.id ?? ""
  );
  const [alertTarget, setAlertTarget] = useState<string>("");
  const [alertFeedback, setAlertFeedback] = useState<string | null>(null);

  const variant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];

  if (!variant) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center text-muted">
        No published variants available for this product.
      </div>
    );
  }

  const wishlisted = isInWishlist(variant.id);
  const historyPoints = historyByVariant[variant.id] ?? [];

  async function handleWishlist() {
    if (!user) {
      router.push(`/login?next=/products/${product.slug}`);
      return;
    }
    await toggleWishlist({
      productId: product.id,
      variantId: variant.id,
      productSlug: product.slug,
      productName: product.name,
      variantName: variant.variantName,
      imageUrl: variant.imageUrl,
      brandName: product.brand.name,
    });
  }

  async function handleCreateAlert(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      router.push(`/login?next=/products/${product.slug}`);
      return;
    }
    const targetNum = Number(alertTarget);
    if (!Number.isFinite(targetNum) || targetNum <= 0) {
      setAlertFeedback("Enter a valid target price in INR.");
      return;
    }
    const saved = await savePriceAlert({
      productId: product.id,
      variantId: variant.id,
      productSlug: product.slug,
      productName: product.name,
      variantName: variant.variantName,
      targetPriceInr: targetNum,
      isActive: true,
    });
    if (saved) {
      setAlertFeedback(`Alert saved: we will notify you if total verified cost drops to ${formatInr(targetNum)} or lower.`);
      setAlertTarget("");
    } else {
      setAlertFeedback("Unable to save alert right now. Check Firebase configuration.");
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-muted">
        <Link href="/" className="hover:text-obsidian">
          Home
        </Link>
        <span>/</span>
        <Link href={`/categories/${product.category.slug}`} className="hover:text-obsidian">
          {product.category.name}
        </Link>
        <span>/</span>
        <span className="font-semibold text-obsidian truncate">{product.name}</span>
      </nav>

      {/* Main Overview */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Studio Gallery */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-3xl border border-border bg-[#F9F9F6] p-8 flex items-center justify-center aspect-square">
            <img
              src={variant.imageUrl || product.primaryImageUrl}
              alt={`${product.name} — ${variant.variantName}`}
              className="h-full w-full object-contain"
            />
          </div>
        </div>

        {/* Details + Variant Selector + Offers */}
        <div className="lg:col-span-7 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-bold uppercase tracking-wider text-emerald">
                {product.brand.name}
              </span>
              {product.modelNumber && (
                <span className="rounded-md border border-border bg-pure px-2 py-0.5 font-mono text-[11px] text-muted">
                  Model: {product.modelNumber}
                </span>
              )}
              {variant.gtin && (
                <span className="rounded-md border border-border bg-pure px-2 py-0.5 font-mono text-[11px] text-muted">
                  GTIN: {variant.gtin}
                </span>
              )}
              <span className="rounded-md bg-obsidian/5 px-2 py-0.5 font-semibold text-obsidian">
                Condition: {variant.condition}
              </span>
            </div>

            <h1 className="mt-2 font-display text-3xl font-extrabold text-obsidian">
              {product.name}
            </h1>
            <p className="mt-1 text-sm font-medium text-muted">
              Exact Variant: <span className="text-obsidian font-semibold">{variant.variantName}</span>
            </p>
            {product.subtitle && (
              <p className="mt-2 text-sm text-muted">{product.subtitle}</p>
            )}
          </div>

          {/* Variant Selector */}
          {product.variants.length > 1 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                Select Exact Variant (Prevents Mismatched Comparisons)
              </p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVariantId(v.id)}
                    className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      v.id === variant.id
                        ? "border-obsidian bg-obsidian text-pure"
                        : "border-border bg-pure text-obsidian hover:border-obsidian"
                    }`}
                  >
                    {v.variantName}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Action Row */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleWishlist}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors cursor-pointer ${
                wishlisted
                  ? "border-emerald bg-emerald text-pure"
                  : "border-border bg-pure text-obsidian hover:bg-ivory"
              }`}
            >
              <Heart className={`h-4 w-4 ${wishlisted ? "fill-current" : ""}`} />
              {wishlisted ? "Saved in Wishlist" : "Save to Wishlist"}
            </button>

            <Link
              href={`/compare?products=${encodeURIComponent(product.slug)}`}
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-pure px-4 py-2.5 text-sm font-semibold text-obsidian hover:bg-ivory transition-colors"
            >
              <GitCompareArrows className="h-4 w-4" />
              Compare Specs
            </Link>

            <Link
              href={`/connect?product=${encodeURIComponent(product.name)}&slug=${encodeURIComponent(product.slug)}`}
              className="inline-flex items-center gap-2 rounded-xl bg-violet px-4 py-2.5 text-sm font-semibold text-pure hover:bg-violet/90 transition-colors"
            >
              Request Custom Deal
            </Link>
          </div>

          {/* Dealo TruePrice Calculator & DealScore */}
          <TruePriceCalculator offer={variant.lowestOffer} />
          {variant.lowestOffer && <DealScoreBadge dealScore={variant.lowestOffer.dealScore} />}

          {/* Authorized Retailer Offers */}
          <div className="rounded-3xl border border-border bg-pure p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold text-obsidian">
                  Authorized Retailer Offers
                </h2>
                <p className="text-xs text-muted">
                  Ranked by total known cost (item price + verified shipping) for this exact
                  variant.
                </p>
              </div>
              <Link
                href="/affiliate-disclosure"
                className="inline-flex items-center gap-1 text-[11px] font-medium text-muted hover:text-obsidian underline"
              >
                <Info className="h-3.5 w-3.5" />
                Affiliate disclosure
              </Link>
            </div>

            <div className="divide-y divide-border">
              {variant.offers.map((offer) => (
                <div key={offer.id} className="py-4 first:pt-1 last:pb-1 space-y-3">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-base font-bold text-obsidian">
                          {offer.retailerName}
                        </span>
                        {offer.isLowestPrice && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-savings px-2.5 py-0.5 text-[11px] font-bold text-pure">
                            <CheckCircle2 className="h-3 w-3 text-pure" />
                            Lowest Verified Total
                          </span>
                        )}
                        {offer.verifiedDiscountPct && offer.verifiedDiscountPct > 0 ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald/10 px-2 py-0.5 text-[11px] font-semibold text-emerald">
                            <Tag className="h-3 w-3" />
                            {offer.verifiedDiscountPct}% off MRP
                          </span>
                        ) : null}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                        <span>
                          Stock:{" "}
                          <strong className="text-obsidian">
                            {offer.stockStatus.replace(/_/g, " ")}
                          </strong>
                        </span>
                        <span>
                          Shipping:{" "}
                          <strong className="text-obsidian">
                            {offer.shippingCost === null
                              ? "Verify at checkout"
                              : offer.shippingCost === 0
                              ? "Free"
                              : formatInr(offer.shippingCost)}
                          </strong>
                        </span>
                        {offer.lastVerifiedAt && (
                          <span className="inline-flex items-center gap-1">
                            <RefreshCw className="h-3 w-3" />
                            Verified {new Date(offer.lastVerifiedAt).toLocaleDateString("en-IN")}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4">
                      <div className="text-left sm:text-right">
                        <p className="font-display text-xl font-extrabold text-obsidian">
                          {offer.displayPrice}
                        </p>
                        {offer.mrp && offer.price && offer.mrp > offer.price && (
                          <p className="text-xs text-muted line-through">
                            MRP {formatInr(offer.mrp)}
                          </p>
                        )}
                      </div>

                      <a
                        href={`/api/out/${encodeURIComponent(offer.id)}`}
                        target="_blank"
                        rel="noopener noreferrer sponsored"
                        className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition-colors shrink-0 ${
                          offer.isLowestPrice
                            ? "bg-violet text-pure hover:bg-violet/90"
                            : "bg-porcelain text-obsidian border border-border hover:border-violet"
                        }`}
                      >
                        {offer.isPriceVerified ? "Go to Store" : "Check Price"}
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>

                  {/* Conditional Offers Displayed Separately */}
                  {(offer.cardDiscounts.length > 0 ||
                    offer.exchangeOffer ||
                    offer.membershipOffer) && (
                    <div className="flex flex-wrap gap-2 rounded-xl bg-ivory/70 px-3 py-2 text-[11px] text-obsidian/80">
                      {offer.cardDiscounts.map((cd, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1 font-medium"
                        >
                          <CreditCard className="h-3 w-3 text-emerald" />
                          Conditional ({cd.bank}): {cd.description} (up to{" "}
                          {formatInr(cd.discountAmount)})
                        </span>
                      ))}
                      {offer.exchangeOffer && (
                        <span className="font-medium">· {offer.exchangeOffer}</span>
                      )}
                      {offer.membershipOffer && (
                        <span className="font-medium">· {offer.membershipOffer}</span>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Price Drop Subscription */}
          <form
            onSubmit={handleCreateAlert}
            className="rounded-2xl border border-border bg-pure p-5 space-y-3"
          >
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-emerald" />
              <h3 className="font-display text-sm font-bold text-obsidian">
                Subscribe to Price Drop Alerts
              </h3>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="number"
                min={100}
                step={100}
                value={alertTarget}
                onChange={(e) => setAlertTarget(e.target.value)}
                placeholder={
                  variant.lowestOffer?.price
                    ? `Target price below ${formatInr(variant.lowestOffer.price)}`
                    : "Enter target price in ₹"
                }
                className="flex-1 rounded-xl border border-border bg-ivory/60 px-3.5 py-2 text-sm text-obsidian focus:border-obsidian focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-xl bg-emerald px-5 py-2 text-xs font-bold text-pure hover:bg-emerald/90 transition-colors cursor-pointer"
              >
                {user ? "Set Price Alert" : "Sign in to Set Alert"}
              </button>
            </div>
            {alertFeedback && (
              <p className="text-xs font-medium text-emerald">{alertFeedback}</p>
            )}
          </form>
        </div>
      </div>

      {/* Price History & Specifications */}
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6 rounded-3xl border border-border bg-pure p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-obsidian">
                Authorized Price History
              </h2>
              <p className="text-xs text-muted">
                Lowest verified daily cost tracked for {variant.variantName}
              </p>
            </div>
            <ShieldCheck className="h-5 w-5 text-emerald" />
          </div>
          <PriceHistoryChart points={historyPoints} />
        </div>

        <div className="lg:col-span-6 rounded-3xl border border-border bg-pure p-6 space-y-5">
          <div>
            <h2 className="font-display text-lg font-bold text-obsidian">
              Verified Specifications
            </h2>
            <p className="text-xs text-muted">{product.description}</p>
          </div>

          {product.highlights.length > 0 && (
            <ul className="grid gap-2 text-xs text-obsidian">
              {product.highlights.map((hl, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 text-emerald shrink-0" />
                  <span>{hl}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="space-y-4">
            {Object.entries(product.specs).map(([group, entries]) => (
              <div key={group} className="rounded-2xl border border-border overflow-hidden">
                <div className="bg-ivory px-4 py-2 text-xs font-bold uppercase tracking-wider text-obsidian">
                  {group}
                </div>
                <dl className="divide-y divide-border text-xs">
                  {Object.entries(entries).map(([k, v]) => (
                    <div key={k} className="grid grid-cols-3 gap-2 px-4 py-2.5">
                      <dt className="font-medium text-muted">{k}</dt>
                      <dd className="col-span-2 font-semibold text-obsidian">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold text-obsidian">
            Related in {product.category.name}
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((rel) => (
              <Link
                key={rel.id}
                href={`/products/${rel.slug}`}
                className="rounded-2xl border border-border bg-pure p-4 hover:shadow-md transition-shadow"
              >
                <img
                  src={rel.primaryImageUrl}
                  alt={rel.name}
                  className="h-32 w-full object-contain bg-[#F9F9F6] rounded-xl p-3"
                />
                <p className="mt-3 text-xs font-semibold text-emerald">{rel.brand.name}</p>
                <p className="mt-0.5 font-display text-sm font-bold text-obsidian">
                  {rel.name}
                </p>
                <p className="mt-1 text-sm font-extrabold text-obsidian">
                  {rel.variants[0]?.lowestOffer?.displayPrice ?? "Check Price"}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
