import type { ConditionType, OfferVerificationStatus, StockStatus } from "@prisma/client";

export interface ComparableVariantIdentity {
  brandSlug: string;
  modelNumber?: string | null;
  gtin?: string | null;
  ean?: string | null;
  upc?: string | null;
  mpn?: string | null;
  storage?: string | null;
  ram?: string | null;
  size?: string | null;
  color?: string | null;
  condition: ConditionType;
}

export interface OfferCostInput {
  id: string;
  retailerId: string;
  retailerName: string;
  price: number | null;
  mrp: number | null;
  shippingCost: number | null;
  stockStatus: StockStatus;
  verificationStatus: OfferVerificationStatus;
  isPriceVerified: boolean;
  isComparable: boolean;
  expiresAt?: Date | string | null;
}

export interface EvaluatedOffer {
  id: string;
  retailerId: string;
  retailerName: string;
  displayPrice: string;
  price: number | null;
  shippingCost: number | null;
  totalKnownCost: number | null;
  verifiedDiscountPct: number | null;
  isLowestPrice: boolean;
  isExpired: boolean;
  isValidForComparison: boolean;
  reason?: string;
}

export function formatInr(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Checks whether two product variants are strictly comparable.
 * Prevents comparing mismatched storage, RAM, size, condition, or manufacturer IDs.
 */
export function areVariantsEquivalent(
  a: ComparableVariantIdentity,
  b: ComparableVariantIdentity
): { equivalent: boolean; reason?: string } {
  if (a.brandSlug.toLowerCase() !== b.brandSlug.toLowerCase()) {
    return { equivalent: false, reason: "Brand mismatch." };
  }

  if (a.condition !== b.condition) {
    return { equivalent: false, reason: `Condition mismatch (${a.condition} vs ${b.condition}).` };
  }

  // Exact hardware identifier match when present on both
  if (a.gtin && b.gtin && a.gtin !== b.gtin) {
    return { equivalent: false, reason: "GTIN mismatch." };
  }
  if (a.ean && b.ean && a.ean !== b.ean) {
    return { equivalent: false, reason: "EAN mismatch." };
  }
  if (a.upc && b.upc && a.upc !== b.upc) {
    return { equivalent: false, reason: "UPC mismatch." };
  }

  const norm = (v?: string | null) => (v ? v.trim().toLowerCase().replace(/\s+/g, "") : null);

  if (norm(a.modelNumber) && norm(b.modelNumber) && norm(a.modelNumber) !== norm(b.modelNumber)) {
    return { equivalent: false, reason: "Model number mismatch." };
  }
  if (norm(a.storage) !== norm(b.storage)) {
    return { equivalent: false, reason: "Storage variant mismatch." };
  }
  if (norm(a.ram) !== norm(b.ram)) {
    return { equivalent: false, reason: "RAM variant mismatch." };
  }
  if (norm(a.size) !== norm(b.size)) {
    return { equivalent: false, reason: "Size variant mismatch." };
  }

  return { equivalent: true };
}

/**
 * Evaluates a set of retailer offers for a single verified variant:
 * - Unverified or null prices render as "Check Price" (never fabricated).
 * - Total known cost = price + (shippingCost ?? 0) only when price is verified and shipping known/free.
 * - Lowest price badge is granted ONLY when offer is verified, comparable, in stock/limited stock, and not expired.
 */
export function evaluateVariantOffers(
  offers: OfferCostInput[],
  now: Date = new Date()
): EvaluatedOffer[] {
  const evaluated = offers.map((offer): EvaluatedOffer => {
    const isExpired = offer.expiresAt ? new Date(offer.expiresAt) <= now : false;
    const isAvailable =
      offer.stockStatus === "IN_STOCK" || offer.stockStatus === "LIMITED_STOCK";

    const hasVerifiedPrice =
      offer.isPriceVerified &&
      offer.verificationStatus === "VERIFIED" &&
      offer.price !== null &&
      Number.isFinite(offer.price) &&
      offer.price > 0 &&
      !isExpired;

    const totalKnownCost =
      hasVerifiedPrice && offer.price !== null
        ? Number((offer.price + (offer.shippingCost ?? 0)).toFixed(2))
        : null;

    const verifiedDiscountPct =
      hasVerifiedPrice &&
      offer.price !== null &&
      offer.mrp !== null &&
      offer.mrp > offer.price
        ? Number((((offer.mrp - offer.price) / offer.mrp) * 100).toFixed(1))
        : null;

    const isValidForComparison = Boolean(
      hasVerifiedPrice && offer.isComparable && isAvailable && totalKnownCost !== null
    );

    return {
      id: offer.id,
      retailerId: offer.retailerId,
      retailerName: offer.retailerName,
      displayPrice:
        hasVerifiedPrice && offer.price !== null ? formatInr(offer.price) : "Check Price",
      price: hasVerifiedPrice ? offer.price : null,
      shippingCost: offer.shippingCost,
      totalKnownCost,
      verifiedDiscountPct,
      isLowestPrice: false,
      isExpired,
      isValidForComparison,
      reason: !hasVerifiedPrice
        ? isExpired
          ? "Offer expired"
          : "Price awaiting verification"
        : !offer.isComparable
        ? "Variant comparability unconfirmed"
        : !isAvailable
        ? "Currently out of stock"
        : undefined,
    };
  });

  const comparableCosts = evaluated
    .filter((o) => o.isValidForComparison && o.totalKnownCost !== null)
    .map((o) => o.totalKnownCost as number);

  if (comparableCosts.length > 0) {
    const minCost = Math.min(...comparableCosts);
    for (const item of evaluated) {
      if (item.isValidForComparison && item.totalKnownCost === minCost) {
        item.isLowestPrice = true;
      }
    }
  }

  return evaluated.sort((a, b) => {
    if (a.totalKnownCost !== null && b.totalKnownCost !== null) {
      return a.totalKnownCost - b.totalKnownCost;
    }
    if (a.totalKnownCost !== null) return -1;
    if (b.totalKnownCost !== null) return 1;
    return 0;
  });
}
