import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { evaluateVariantOffers, type EvaluatedOffer } from "./comparison";
import { calculateTruePrice, type TruePriceBreakdown } from "./trueprice";
import { computeDealScore, type DealScoreResult } from "./dealscore";
import {
  DEMO_BRANDS,
  DEMO_BUYING_GUIDES,
  DEMO_CATEGORIES,
  DEMO_PRODUCTS,
  DEMO_RETAILERS,
} from "./demo-data";
import { parseUniversalSearchQuery } from "./url-search";

export interface CatalogOfferView {
  id: string;
  retailerId: string;
  retailerName: string;
  retailerSlug: string;
  destinationUrl: string;
  displayPrice: string;
  price: number | null;
  mrp: number | null;
  shippingCost: number | null;
  platformFeeInr: number;
  totalKnownCost: number | null;
  verifiedDiscountPct: number | null;
  stockStatus: string;
  verificationStatus: string;
  isPriceVerified: boolean;
  isComparable: boolean;
  isLowestPrice: boolean;
  isSponsored: boolean;
  warrantyDetails: string | null;
  deliveryEstimate: string | null;
  sellerReliability: number | null;
  truePrice: TruePriceBreakdown;
  dealScore: DealScoreResult;
  lastVerifiedAt: string | null;
  cardDiscounts: Array<{ bank: string; description: string; discountAmount: number }>;
  exchangeOffer: string | null;
  membershipOffer: string | null;
}

export interface CatalogVariantView {
  id: string;
  slug: string;
  sku: string | null;
  variantName: string;
  gtin: string | null;
  ean: string | null;
  upc: string | null;
  asin: string | null;
  flipkartFsn: string | null;
  mpn: string | null;
  color: string | null;
  storage: string | null;
  ram: string | null;
  size: string | null;
  condition: string;
  imageUrl: string;
  offers: CatalogOfferView[];
  lowestOffer: CatalogOfferView | null;
}

export interface CatalogProductView {
  id: string;
  slug: string;
  name: string;
  subtitle: string | null;
  description: string;
  brand: { id: string; name: string; slug: string };
  category: { id: string; name: string; slug: string };
  modelNumber: string | null;
  manufacturerPartNo: string | null;
  primaryImageUrl: string;
  galleryUrls: string[];
  highlights: string[];
  specs: Record<string, Record<string, string>>;
  isTrending: boolean;
  isFeatured: boolean;
  variants: CatalogVariantView[];
}

export interface CatalogResult<T> {
  data: T;
  isDemoFallback: boolean;
}

function allowDemoFallback(): boolean {
  return process.env.DEALO_ALLOW_DEMO_FALLBACK === "true";
}

function buildDemoProducts(): CatalogProductView[] {
  return DEMO_PRODUCTS.map((p, pIdx) => {
    const brand = DEMO_BRANDS.find((b) => b.slug === p.brandSlug)!;
    const category = DEMO_CATEGORIES.find((c) => c.slug === p.categorySlug)!;

    const variants: CatalogVariantView[] = p.variants.map((v, vIdx) => {
      const evaluated: EvaluatedOffer[] = evaluateVariantOffers(
        v.offers.map((o, oIdx) => {
          const retailer = DEMO_RETAILERS.find((r) => r.slug === o.retailerSlug)!;
          return {
            id: `demo-offer-${pIdx}-${vIdx}-${oIdx}`,
            retailerId: `demo-ret-${o.retailerSlug}`,
            retailerName: retailer.name,
            price: o.price,
            mrp: o.mrp,
            shippingCost: o.shippingCost,
            stockStatus: o.stockStatus,
            verificationStatus: o.isPriceVerified ? "VERIFIED" : "UNVERIFIED",
            isPriceVerified: o.isPriceVerified,
            isComparable: o.isComparable,
          };
        })
      );

      const comparablePrices = evaluated
        .filter((e) => e.isValidForComparison && e.totalKnownCost !== null)
        .map((e) => e.totalKnownCost as number);
      const minComp = comparablePrices.length > 0 ? Math.min(...comparablePrices) : null;
      const maxComp = comparablePrices.length > 0 ? Math.max(...comparablePrices) : null;

      const offers: CatalogOfferView[] = evaluated.map((ev) => {
        const raw = v.offers.find((o) => {
          const r = DEMO_RETAILERS.find((ret) => ret.slug === o.retailerSlug)!;
          return r.name === ev.retailerName;
        })!;
        const platformFeeInr = raw.retailerSlug === "flipkart" ? 99 : 0;
        const truePrice = calculateTruePrice({
          basePrice: ev.price,
          mandatoryDeliveryFee: ev.shippingCost,
          mandatoryPlatformFee: platformFeeInr,
          immediateDiscount: 0,
          cardOffers: raw.cardDiscounts ?? [],
          exchangeOffer: raw.exchangeOffer ?? null,
          membershipOffer: raw.membershipOffer ?? null,
        });
        const dealScore = computeDealScore({
          offerEffectivePrice: truePrice.effectivePayableInr,
          lowestComparablePrice: minComp,
          highestComparablePrice: maxComp,
          historicalLowPrice: minComp,
          historicalAveragePrice: raw.mrp,
          retailerReliabilityOutOf5: 4.7,
          hasOfficialWarranty: true,
          deliveryDays: raw.retailerSlug === "amazon-in" ? 1 : 2,
        });
        return {
          id: ev.id,
          retailerId: ev.retailerId,
          retailerName: ev.retailerName,
          retailerSlug: raw.retailerSlug,
          destinationUrl: raw.destinationUrl,
          displayPrice: ev.displayPrice,
          price: ev.price,
          mrp: raw.mrp,
          shippingCost: ev.shippingCost,
          platformFeeInr,
          totalKnownCost: ev.totalKnownCost,
          verifiedDiscountPct: ev.verifiedDiscountPct,
          stockStatus: raw.stockStatus,
          verificationStatus: raw.isPriceVerified ? "VERIFIED" : "UNVERIFIED",
          isPriceVerified: raw.isPriceVerified,
          isComparable: raw.isComparable,
          isLowestPrice: ev.isLowestPrice,
          isSponsored: false,
          warrantyDetails: "1 Year Official Brand Warranty (India)",
          deliveryEstimate: raw.retailerSlug === "amazon-in" ? "1-2 days" : "2-3 days",
          sellerReliability: 4.7,
          truePrice,
          dealScore,
          lastVerifiedAt: raw.isPriceVerified ? new Date().toISOString() : null,
          cardDiscounts: raw.cardDiscounts ?? [],
          exchangeOffer: raw.exchangeOffer ?? null,
          membershipOffer: raw.membershipOffer ?? null,
        };
      });

      const lowestOffer = offers.find((o) => o.isLowestPrice) ?? offers[0] ?? null;

      return {
        id: `demo-var-${pIdx}-${vIdx}`,
        slug: v.slug,
        sku: v.sku,
        variantName: v.variantName,
        gtin: v.gtin,
        ean: v.ean,
        upc: null,
        asin: v.asin ?? null,
        flipkartFsn: v.flipkartFsn ?? null,
        mpn: v.mpn,
        color: v.color,
        storage: v.storage ?? null,
        ram: v.ram ?? null,
        size: v.size ?? null,
        condition: v.condition,
        imageUrl: v.imageUrl,
        offers,
        lowestOffer,
      };
    });

    return {
      id: `demo-prod-${pIdx}`,
      slug: p.slug,
      name: p.name,
      subtitle: p.subtitle,
      description: p.description,
      brand: { id: `demo-brand-${brand.slug}`, name: brand.name, slug: brand.slug },
      category: {
        id: `demo-cat-${category.slug}`,
        name: category.name,
        slug: category.slug,
      },
      modelNumber: p.modelNumber,
      manufacturerPartNo: p.manufacturerPartNo,
      primaryImageUrl: p.primaryImageUrl,
      galleryUrls: [p.primaryImageUrl],
      highlights: p.highlights,
      specs: p.specs,
      isTrending: p.isTrending,
      isFeatured: p.isFeatured,
      variants,
    };
  });
}

function mapPrismaProduct(record: {
  id: string;
  slug: string;
  name: string;
  subtitle: string | null;
  description: string;
  modelNumber: string | null;
  manufacturerPartNo: string | null;
  primaryImageUrl: string;
  galleryUrls: string[];
  highlights: string[];
  specs: unknown;
  isTrending: boolean;
  isFeatured: boolean;
  brand: { id: string; name: string; slug: string };
  category: { id: string; name: string; slug: string };
  variants: Array<{
    id: string;
    slug: string;
    sku: string | null;
    variantName: string;
    gtin: string | null;
    ean: string | null;
    upc: string | null;
    asin: string | null;
    flipkartFsn: string | null;
    mpn: string | null;
    color: string | null;
    storage: string | null;
    ram: string | null;
    size: string | null;
    condition: string;
    imageUrl: string | null;
    offers: Array<{
      id: string;
      retailerId: string;
      destinationUrl: string;
      price: unknown;
      mrp: unknown;
      shippingCost: unknown;
      platformFeeInr?: unknown;
      instantDiscountInr?: unknown;
      stockStatus: string;
      verificationStatus: string;
      isPriceVerified: boolean;
      isComparable: boolean;
      isSponsored?: boolean;
      warrantyDetails?: string | null;
      deliveryEstimate?: string | null;
      sellerReliability?: unknown;
      lastVerifiedAt: Date | null;
      expiresAt: Date | null;
      cardDiscounts: unknown;
      exchangeOffer: string | null;
      membershipOffer: string | null;
      retailer: { id: string; name: string; slug: string };
    }>;
  }>;
}): CatalogProductView {
  const variants: CatalogVariantView[] = record.variants.map((v) => {
    const evaluated = evaluateVariantOffers(
      v.offers.map((o) => ({
        id: o.id,
        retailerId: o.retailerId,
        retailerName: o.retailer.name,
        price: o.price !== null && o.price !== undefined ? Number(o.price) : null,
        mrp: o.mrp !== null && o.mrp !== undefined ? Number(o.mrp) : null,
        shippingCost:
          o.shippingCost !== null && o.shippingCost !== undefined
            ? Number(o.shippingCost)
            : null,
        stockStatus: o.stockStatus as "IN_STOCK" | "OUT_OF_STOCK" | "LIMITED_STOCK" | "PREORDER" | "UNKNOWN",
        verificationStatus: o.verificationStatus as
          | "VERIFIED"
          | "UNVERIFIED"
          | "EXPIRED"
          | "CONFLICTING"
          | "UNAVAILABLE",
        isPriceVerified: o.isPriceVerified,
        isComparable: o.isComparable,
        expiresAt: o.expiresAt,
      }))
    );

    const comparablePrices = evaluated
      .filter((e) => e.isValidForComparison && e.totalKnownCost !== null)
      .map((e) => e.totalKnownCost as number);
    const minComp = comparablePrices.length > 0 ? Math.min(...comparablePrices) : null;
    const maxComp = comparablePrices.length > 0 ? Math.max(...comparablePrices) : null;

    const offers: CatalogOfferView[] = evaluated.map((ev) => {
      const raw = v.offers.find((o) => o.id === ev.id)!;
      const platformFeeInr =
        raw.platformFeeInr !== null && raw.platformFeeInr !== undefined
          ? Number(raw.platformFeeInr)
          : 0;
      const immediateDiscount =
        raw.instantDiscountInr !== null && raw.instantDiscountInr !== undefined
          ? Number(raw.instantDiscountInr)
          : 0;
      const cards = Array.isArray(raw.cardDiscounts)
        ? (raw.cardDiscounts as Array<{
            bank: string;
            description: string;
            discountAmount: number;
          }>)
        : [];
      const sellerReliability =
        raw.sellerReliability !== null && raw.sellerReliability !== undefined
          ? Number(raw.sellerReliability)
          : null;
      const mrpNum = raw.mrp !== null && raw.mrp !== undefined ? Number(raw.mrp) : null;

      const truePrice = calculateTruePrice({
        basePrice: ev.price,
        mandatoryDeliveryFee: ev.shippingCost,
        mandatoryPlatformFee: platformFeeInr,
        immediateDiscount,
        cardOffers: cards,
        exchangeOffer: raw.exchangeOffer,
        membershipOffer: raw.membershipOffer,
      });

      const deliveryDaysMatch = raw.deliveryEstimate?.match(/\d+/);
      const deliveryDays = deliveryDaysMatch ? Number(deliveryDaysMatch[0]) : null;

      const dealScore = computeDealScore({
        offerEffectivePrice: truePrice.effectivePayableInr,
        lowestComparablePrice: minComp,
        highestComparablePrice: maxComp,
        historicalLowPrice: minComp,
        historicalAveragePrice: mrpNum,
        retailerReliabilityOutOf5: sellerReliability,
        hasOfficialWarranty: Boolean(raw.warrantyDetails),
        deliveryDays,
      });

      return {
        id: raw.id,
        retailerId: raw.retailerId,
        retailerName: raw.retailer.name,
        retailerSlug: raw.retailer.slug,
        destinationUrl: raw.destinationUrl,
        displayPrice: ev.displayPrice,
        price: ev.price,
        mrp: mrpNum,
        shippingCost: ev.shippingCost,
        platformFeeInr,
        totalKnownCost: ev.totalKnownCost,
        verifiedDiscountPct: ev.verifiedDiscountPct,
        stockStatus: raw.stockStatus,
        verificationStatus: raw.verificationStatus,
        isPriceVerified: raw.isPriceVerified,
        isComparable: raw.isComparable,
        isLowestPrice: ev.isLowestPrice,
        isSponsored: Boolean(raw.isSponsored),
        warrantyDetails: raw.warrantyDetails ?? null,
        deliveryEstimate: raw.deliveryEstimate ?? null,
        sellerReliability,
        truePrice,
        dealScore,
        lastVerifiedAt: raw.lastVerifiedAt ? raw.lastVerifiedAt.toISOString() : null,
        cardDiscounts: cards,
        exchangeOffer: raw.exchangeOffer,
        membershipOffer: raw.membershipOffer,
      };
    });

    const lowestOffer = offers.find((o) => o.isLowestPrice) ?? offers[0] ?? null;

    return {
      id: v.id,
      slug: v.slug,
      sku: v.sku,
      variantName: v.variantName,
      gtin: v.gtin,
      ean: v.ean,
      upc: v.upc,
      asin: v.asin,
      flipkartFsn: v.flipkartFsn,
      mpn: v.mpn,
      color: v.color,
      storage: v.storage,
      ram: v.ram,
      size: v.size,
      condition: v.condition,
      imageUrl: v.imageUrl || record.primaryImageUrl,
      offers,
      lowestOffer,
    };
  });

  return {
    id: record.id,
    slug: record.slug,
    name: record.name,
    subtitle: record.subtitle,
    description: record.description,
    brand: record.brand,
    category: record.category,
    modelNumber: record.modelNumber,
    manufacturerPartNo: record.manufacturerPartNo,
    primaryImageUrl: record.primaryImageUrl,
    galleryUrls:
      record.galleryUrls.length > 0 ? record.galleryUrls : [record.primaryImageUrl],
    highlights: record.highlights,
    specs: (record.specs as Record<string, Record<string, string>>) || {},
    isTrending: record.isTrending,
    isFeatured: record.isFeatured,
    variants,
  };
}

const PRODUCT_INCLUDE = {
  brand: { select: { id: true, name: true, slug: true } },
  category: { select: { id: true, name: true, slug: true } },
  variants: {
    where: { status: "PUBLISHED" as const },
    include: {
      offers: {
        where: { retailer: { isActive: true, isAuthorized: true } },
        include: {
          retailer: { select: { id: true, name: true, slug: true } },
        },
      },
    },
  },
};

export async function getPublishedProducts(options?: {
  categorySlug?: string;
  brandSlug?: string;
  trendingOnly?: boolean;
  dealsOnly?: boolean;
  search?: string;
  maxPrice?: number;
  limit?: number;
}): Promise<CatalogResult<CatalogProductView[]>> {
  const parsedSearch = options?.search
    ? parseUniversalSearchQuery(options.search)
    : null;

  if (isDatabaseConfigured()) {
    try {
      const q = parsedSearch?.textQuery;
      const rows = await prisma.product.findMany({
        where: {
          status: "PUBLISHED",
          ...(options?.categorySlug ? { category: { slug: options.categorySlug } } : {}),
          ...(options?.brandSlug ? { brand: { slug: options.brandSlug } } : {}),
          ...(options?.trendingOnly ? { isTrending: true } : {}),
          ...(q
            ? {
                OR: [
                  { name: { contains: q, mode: "insensitive" } },
                  { modelNumber: { contains: q, mode: "insensitive" } },
                  { manufacturerPartNo: { contains: q, mode: "insensitive" } },
                  { brand: { name: { contains: q, mode: "insensitive" } } },
                  { category: { name: { contains: q, mode: "insensitive" } } },
                  {
                    variants: {
                      some: {
                        OR: [
                          { asin: { equals: q, mode: "insensitive" } },
                          { flipkartFsn: { equals: q, mode: "insensitive" } },
                          { gtin: { equals: q } },
                          { mpn: { contains: q, mode: "insensitive" } },
                        ],
                      },
                    },
                  },
                ],
              }
            : {}),
        },
        include: PRODUCT_INCLUDE,
        orderBy: [{ isFeatured: "desc" }, { isTrending: "desc" }, { updatedAt: "desc" }],
        take: options?.limit ?? 48,
      });

      let mapped = rows.map(mapPrismaProduct);
      if (options?.dealsOnly) {
        mapped = mapped.filter((p) =>
          p.variants.some((v) =>
            v.offers.some((o) => (o.verifiedDiscountPct ?? 0) >= 5 && o.isPriceVerified)
          )
        );
      }
      if (options?.maxPrice) {
        mapped = mapped.filter((p) =>
          p.variants.some(
            (v) =>
              v.lowestOffer?.totalKnownCost !== null &&
              v.lowestOffer?.totalKnownCost !== undefined &&
              v.lowestOffer.totalKnownCost <= options.maxPrice!
          )
        );
      }

      return { data: mapped, isDemoFallback: false };
    } catch (err) {
      if (!allowDemoFallback()) {
        throw err;
      }
    }
  } else if (!allowDemoFallback()) {
    return { data: [], isDemoFallback: false };
  }

  // Clearly-labeled demonstration fallback when DEALO_ALLOW_DEMO_FALLBACK=true
  let demo = buildDemoProducts();
  if (options?.categorySlug) {
    demo = demo.filter((p) => p.category.slug === options.categorySlug);
  }
  if (options?.brandSlug) {
    demo = demo.filter((p) => p.brand.slug === options.brandSlug);
  }
  if (options?.trendingOnly) {
    demo = demo.filter((p) => p.isTrending);
  }
  if (options?.dealsOnly) {
    demo = demo.filter((p) =>
      p.variants.some((v) =>
        v.offers.some((o) => (o.verifiedDiscountPct ?? 0) >= 5 && o.isPriceVerified)
      )
    );
  }
  if (parsedSearch?.textQuery) {
    const needle = parsedSearch.textQuery.toLowerCase();
    demo = demo.filter(
      (p) =>
        p.name.toLowerCase().includes(needle) ||
        p.brand.name.toLowerCase().includes(needle) ||
        p.category.name.toLowerCase().includes(needle) ||
        (p.modelNumber?.toLowerCase().includes(needle) ?? false) ||
        p.variants.some(
          (v) =>
            v.asin?.toLowerCase() === needle ||
            v.flipkartFsn?.toLowerCase() === needle ||
            v.gtin === needle
        )
    );
  }
  if (options?.maxPrice) {
    demo = demo.filter((p) =>
      p.variants.some(
        (v) =>
          v.lowestOffer?.totalKnownCost !== null &&
          v.lowestOffer?.totalKnownCost !== undefined &&
          v.lowestOffer.totalKnownCost <= options.maxPrice!
      )
    );
  }

  return { data: demo.slice(0, options?.limit ?? 48), isDemoFallback: true };
}

export async function getProductBySlug(
  slug: string
): Promise<CatalogResult<CatalogProductView | null>> {
  if (isDatabaseConfigured()) {
    try {
      const row = await prisma.product.findFirst({
        where: { slug, status: "PUBLISHED" },
        include: PRODUCT_INCLUDE,
      });
      return { data: row ? mapPrismaProduct(row) : null, isDemoFallback: false };
    } catch (err) {
      if (!allowDemoFallback()) throw err;
    }
  } else if (!allowDemoFallback()) {
    return { data: null, isDemoFallback: false };
  }

  const found = buildDemoProducts().find((p) => p.slug === slug) ?? null;
  return { data: found, isDemoFallback: true };
}

export async function getVariantPriceHistory(variantId: string): Promise<
  Array<{
    date: string;
    retailerName: string;
    price: number;
    totalCost: number;
  }>
> {
  if (isDatabaseConfigured() && !variantId.startsWith("demo-")) {
    try {
      const rows = await prisma.priceHistory.findMany({
        where: { variantId },
        include: { retailer: { select: { name: true } } },
        orderBy: { recordedAt: "asc" },
        take: 180,
      });
      return rows.map((r) => ({
        date: r.recordedAt.toISOString().slice(0, 10),
        retailerName: r.retailer.name,
        price: Number(r.price),
        totalCost: Number(r.totalCost),
      }));
    } catch {
      if (!allowDemoFallback()) return [];
    }
  }

  if (!allowDemoFallback()) return [];

  // Map demo variant back to demo series
  const parts = variantId.split("-");
  const pIdx = Number(parts[2]);
  const vIdx = Number(parts[3]);
  const demoProd = DEMO_PRODUCTS[pIdx];
  const demoVar = demoProd?.variants[vIdx];
  if (!demoVar) return [];

  return demoVar.priceHistorySeries
    .slice()
    .sort((a, b) => b.daysAgo - a.daysAgo)
    .map((pt) => {
      const ret = DEMO_RETAILERS.find((r) => r.slug === pt.retailerSlug)!;
      const d = new Date(Date.now() - pt.daysAgo * 86400 * 1000);
      return {
        date: d.toISOString().slice(0, 10),
        retailerName: ret.name,
        price: pt.price,
        totalCost: pt.price,
      };
    });
}

export async function getCategories(): Promise<
  Array<{ id: string; name: string; slug: string; description: string | null; iconName: string | null }>
> {
  if (isDatabaseConfigured()) {
    try {
      return await prisma.category.findMany({
        where: { status: "PUBLISHED" },
        orderBy: { sortOrder: "asc" },
        select: { id: true, name: true, slug: true, description: true, iconName: true },
      });
    } catch {
      if (!allowDemoFallback()) return [];
    }
  } else if (!allowDemoFallback()) {
    return [];
  }

  return DEMO_CATEGORIES.map((c, idx) => ({
    id: `demo-cat-${idx}`,
    name: c.name,
    slug: c.slug,
    description: c.description,
    iconName: c.iconName,
  }));
}

export async function getFeaturedBrands(): Promise<
  Array<{ id: string; name: string; slug: string; description: string | null }>
> {
  if (isDatabaseConfigured()) {
    try {
      return await prisma.brand.findMany({
        where: { status: "PUBLISHED", isFeatured: true },
        orderBy: { name: "asc" },
        select: { id: true, name: true, slug: true, description: true },
      });
    } catch {
      if (!allowDemoFallback()) return [];
    }
  } else if (!allowDemoFallback()) {
    return [];
  }

  return DEMO_BRANDS.filter((b) => b.isFeatured).map((b, idx) => ({
    id: `demo-brand-${idx}`,
    name: b.name,
    slug: b.slug,
    description: b.description,
  }));
}

export async function getPublishedGuides(): Promise<
  Array<{
    id: string;
    slug: string;
    title: string;
    excerpt: string;
    content: string;
    coverImage: string | null;
    readMinutes: number;
    publishedAt: string | null;
  }>
> {
  if (isDatabaseConfigured()) {
    try {
      const rows = await prisma.buyingGuide.findMany({
        where: { status: "PUBLISHED" },
        orderBy: { publishedAt: "desc" },
      });
      return rows.map((g) => ({
        id: g.id,
        slug: g.slug,
        title: g.title,
        excerpt: g.excerpt,
        content: g.content,
        coverImage: g.coverImage,
        readMinutes: g.readMinutes,
        publishedAt: g.publishedAt ? g.publishedAt.toISOString() : null,
      }));
    } catch {
      if (!allowDemoFallback()) return [];
    }
  } else if (!allowDemoFallback()) {
    return [];
  }

  return DEMO_BUYING_GUIDES.map((g, idx) => ({
    id: `demo-guide-${idx}`,
    slug: g.slug,
    title: g.title,
    excerpt: g.excerpt,
    content: g.content,
    coverImage: g.coverImage,
    readMinutes: g.readMinutes,
    publishedAt: new Date().toISOString(),
  }));
}
