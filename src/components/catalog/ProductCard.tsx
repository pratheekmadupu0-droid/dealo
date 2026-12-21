"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ArrowUpRight, GitCompareArrows, Heart, ShieldCheck } from "lucide-react";
import type { CatalogProductView } from "@/lib/catalog/queries";
import { useAuth } from "@/components/providers/AuthProvider";
import { DealScoreBadge } from "./DealScoreBadge";

interface ProductCardProps {
  product: CatalogProductView;
}

export function ProductCard({ product }: ProductCardProps) {
  const router = useRouter();
  const { user, isInWishlist, toggleWishlist } = useAuth();
  const primaryVariant = product.variants[0];
  const lowest = primaryVariant?.lowestOffer;
  const verifiedOffersCount =
    primaryVariant?.offers.filter((o) => o.isPriceVerified && o.price !== null).length ?? 0;

  const wishlisted = primaryVariant ? isInWishlist(primaryVariant.id) : false;

  async function handleWishlistClick(e: React.MouseEvent) {
    e.preventDefault();
    if (!primaryVariant) return;
    if (!user) {
      router.push("/login?next=/wishlist");
      return;
    }
    await toggleWishlist({
      productId: product.id,
      variantId: primaryVariant.id,
      productSlug: product.slug,
      productName: product.name,
      variantName: primaryVariant.variantName,
      imageUrl: primaryVariant.imageUrl || product.primaryImageUrl,
      brandName: product.brand.name,
    });
  }

  return (
    <motion.article
      whileHover={{ y: -3 }}
      transition={{ duration: 0.18, ease: "easeOut" }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-pure transition-shadow hover:shadow-lg"
    >
      <Link
        href={`/products/${product.slug}`}
        className="relative flex aspect-[4/3] items-center justify-center bg-ivory p-6"
      >
        <img
          src={primaryVariant?.imageUrl || product.primaryImageUrl}
          alt={product.name}
          className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
        />

        {lowest?.verifiedDiscountPct && lowest.verifiedDiscountPct > 0 ? (
          <span className="absolute left-3 top-3 rounded-full bg-savings px-2.5 py-1 text-[11px] font-bold text-pure">
            {lowest.verifiedDiscountPct}% verified off
          </span>
        ) : null}

        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          onClick={handleWishlistClick}
          aria-label={wishlisted ? "Remove from wishlist" : "Save to wishlist"}
          className={`absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors cursor-pointer ${
            wishlisted
              ? "border-violet bg-violet text-pure"
              : "border-border bg-pure/95 text-navy hover:border-violet"
          }`}
        >
          <Heart className={`h-4 w-4 ${wishlisted ? "fill-current" : ""}`} />
        </motion.button>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-muted">
          <span className="font-bold uppercase tracking-wider text-violet">
            {product.brand.name}
          </span>
          {lowest && <DealScoreBadge dealScore={lowest.dealScore} compact />}
        </div>

        <Link
          href={`/products/${product.slug}`}
          className="mt-2 font-display text-base font-bold leading-snug text-navy hover:text-violet transition-colors"
        >
          {product.name}
        </Link>

        {primaryVariant && (
          <p className="mt-1 text-xs text-muted line-clamp-1">
            {primaryVariant.variantName}
          </p>
        )}

        <div className="mt-4 pt-4 border-t border-border flex items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-medium text-muted">
              {lowest?.isLowestPrice ? "Lowest TruePrice" : "Verified price"}
            </p>
            <p className="font-display text-xl font-extrabold text-navy">
              {lowest?.truePrice.displayEffectivePayable ?? lowest?.displayPrice ?? "Check Price"}
            </p>
            <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-muted">
              <ShieldCheck className="h-3.5 w-3.5 text-savings" />
              {verifiedOffersCount > 0
                ? `${verifiedOffersCount} verified ${
                    verifiedOffersCount === 1 ? "offer" : "offers"
                  }`
                : "Price verification pending"}
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            <Link
              href={`/compare?products=${encodeURIComponent(product.slug)}`}
              aria-label={`Compare ${product.name}`}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-ivory text-navy hover:border-violet hover:text-violet transition-colors"
              title="Add to comparison"
            >
              <GitCompareArrows className="h-4 w-4" />
            </Link>
            <Link
              href={`/products/${product.slug}`}
              className="inline-flex h-9 items-center gap-1 rounded-xl bg-violet px-3 text-xs font-semibold text-pure hover:bg-violet/90 transition-colors"
            >
              Compare
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
