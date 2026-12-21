import { prisma } from "@/lib/prisma";
import type { NormalizedFeedItem } from "./types";

export interface VariantMatchResult {
  matched: boolean;
  productId?: string;
  variantId?: string;
  confidence: number;
  method: "EXACT_GTIN" | "EXACT_RETAILER_ID" | "BRAND_MODEL_ATTRIBUTES" | "UNMATCHED";
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/**
 * Matches an incoming normalized feed item to an existing exact ProductVariant
 * using GTIN/EAN/UPC, retailer identifiers (ASIN/FSN), or strict brand+model+variant attributes.
 * Prevents linking to wrong storage/RAM/size/condition variants.
 */
export async function findExactVariantMatch(
  retailerId: string,
  item: NormalizedFeedItem
): Promise<VariantMatchResult> {
  // 1. Existing source mapping for this retailer + externalId
  const existingMapping = await prisma.productSourceMapping.findUnique({
    where: {
      retailerId_externalId: {
        retailerId,
        externalId: item.externalId,
      },
    },
    select: { productId: true, variantId: true },
  });

  if (existingMapping?.variantId && existingMapping?.productId) {
    return {
      matched: true,
      productId: existingMapping.productId,
      variantId: existingMapping.variantId,
      confidence: 100,
      method: "EXACT_RETAILER_ID",
    };
  }

  // 2. Global hardware identifier match (GTIN / EAN / UPC) + condition
  if (item.gtin || item.ean || item.upc) {
    const byBarcode = await prisma.productVariant.findFirst({
      where: {
        condition: item.condition,
        OR: [
          ...(item.gtin ? [{ gtin: item.gtin }] : []),
          ...(item.ean ? [{ ean: item.ean }] : []),
          ...(item.upc ? [{ upc: item.upc }] : []),
        ],
      },
      select: { id: true, productId: true },
    });
    if (byBarcode) {
      return {
        matched: true,
        productId: byBarcode.productId,
        variantId: byBarcode.id,
        confidence: 99,
        method: "EXACT_GTIN",
      };
    }
  }

  // 3. Retailer ASIN / Flipkart FSN match + condition
  if (item.asin || item.flipkartFsn) {
    const byPlatformId = await prisma.productVariant.findFirst({
      where: {
        condition: item.condition,
        OR: [
          ...(item.asin ? [{ asin: item.asin }] : []),
          ...(item.flipkartFsn ? [{ flipkartFsn: item.flipkartFsn }] : []),
        ],
      },
      select: { id: true, productId: true },
    });
    if (byPlatformId) {
      return {
        matched: true,
        productId: byPlatformId.productId,
        variantId: byPlatformId.id,
        confidence: 97,
        method: "EXACT_RETAILER_ID",
      };
    }
  }

  // 4. Strict Brand + Model Number + Storage/RAM/Size/Color + Condition match
  if (item.modelNumber) {
    const brandSlug = slugify(item.brandName);
    const byModelAndVariant = await prisma.productVariant.findFirst({
      where: {
        condition: item.condition,
        storage: item.storage ?? null,
        ram: item.ram ?? null,
        size: item.size ?? null,
        product: {
          modelNumber: { equals: item.modelNumber, mode: "insensitive" },
          brand: { slug: brandSlug },
        },
      },
      select: { id: true, productId: true },
    });
    if (byModelAndVariant) {
      return {
        matched: true,
        productId: byModelAndVariant.productId,
        variantId: byModelAndVariant.id,
        confidence: 92,
        method: "BRAND_MODEL_ATTRIBUTES",
      };
    }
  }

  return { matched: false, confidence: 0, method: "UNMATCHED" };
}
