import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bell,
  BookOpen,
  Building2,
  Camera,
  GitCompareArrows,
  Heart,
  LineChart,
  MapPin,
  ShieldCheck,
  Store,
} from "lucide-react";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import {
  getCategories,
  getPublishedGuides,
  getPublishedProducts,
  getVariantPriceHistory,
} from "@/lib/catalog/queries";
import { CinematicHero, type HeroHighlightItem } from "@/components/home/CinematicHero";
import { ScrollStoryBand } from "@/components/home/ScrollStoryBand";
import { EditorialCategories, type EditorialCategoryItem } from "@/components/home/EditorialCategories";
import { CinematicReveal } from "@/components/ui/CinematicReveal";
import { ProductCard } from "@/components/catalog/ProductCard";
import { DealoConnectShowcase } from "@/components/connect/DealoConnectShowcase";
import { TruePriceShowcase } from "@/components/catalog/TruePriceShowcase";
import { HomeAiPreview } from "@/components/home/HomeAiPreview";
import { PriceHistoryChart } from "@/components/catalog/PriceHistoryChart";
import { formatInr } from "@/lib/catalog/comparison";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [productsRes, categories, guides, localStores, liveQuotedRequest] =
    await Promise.all([
      getPublishedProducts({ limit: 12 }),
      getCategories(),
      getPublishedGuides(),
      isDatabaseConfigured()
        ? prisma.merchantLocation
            .findMany({
              where: { isActive: true, merchant: { status: "APPROVED" } },
              include: { merchant: { select: { businessName: true, reliability: true } } },
              take: 3,
            })
            .catch(() => [])
        : Promise.resolve([]),
      isDatabaseConfigured()
        ? prisma.dealRequest
            .findFirst({
              where: { quotes: { some: {} } },
              include: {
                quotes: {
                  include: { merchant: { select: { businessName: true } } },
                  orderBy: { quotedPriceInr: "asc" },
                  take: 3,
                },
              },
              orderBy: { createdAt: "desc" },
            })
            .catch(() => null)
        : Promise.resolve(null),
    ]);

  const products = productsRes.data;
  const spotlightProduct = products[0];
  const featuredEditorial = products[1] ?? products[0];
  const sideEditorial = products.slice(2, 5);
  const trendingProducts = products.filter((p) => p.isTrending).slice(0, 4);

  const heroHighlights: HeroHighlightItem[] = products.slice(0, 3).map((p) => {
    const lowest = p.variants[0]?.lowestOffer;
    return {
      label: p.name,
      priceInr: lowest?.truePrice.effectivePayableInr ?? lowest?.price ?? null,
      retailerName: lowest?.retailerName ?? "Verify Store",
      href: `/products/${p.slug}`,
    };
  });

  const featuredHistoryProduct = products[0];
  const featuredHistoryPoints = featuredHistoryProduct?.variants[0]
    ? await getVariantPriceHistory(featuredHistoryProduct.variants[0].id)
    : [];

  const editorialCategories: EditorialCategoryItem[] = categories.map((cat) => {
    const matching = products.filter((p) => p.category.slug === cat.slug);
    const prices = matching
      .map((p) => p.variants[0]?.lowestOffer?.truePrice.effectivePayableInr ?? p.variants[0]?.lowestOffer?.price ?? null)
      .filter((v): v is number => v !== null && v > 0);
    return {
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      description: cat.description,
      productImage: matching[0]?.primaryImageUrl ?? null,
      productCount: matching.length,
      startingPriceInr: prices.length > 0 ? Math.min(...prices) : null,
    };
  });

  const liveConnectData =
    liveQuotedRequest && liveQuotedRequest.quotes.length > 0
      ? {
          productTitle: liveQuotedRequest.productTitle,
          targetBudgetInr: Number(liveQuotedRequest.targetBudgetInr),
          city: liveQuotedRequest.city,
          quotes: liveQuotedRequest.quotes.map((q, idx) => ({
            merchantName: q.merchant.businessName,
            payableInr: Number(q.quotedPriceInr) + Number(q.deliveryFeeInr),
            deliveryLabel: q.deliveryTerms,
            isBest: idx === 0,
          })),
        }
      : null;

  return (
    <div className="pb-20 bg-porcelain">
      {productsRes.isDemoFallback && (
        <div className="border-b border-amber-300 bg-amber-50 px-4 py-2 text-center text-xs font-medium text-obsidian">
          Demonstration Mode: PostgreSQL is currently unavailable. Verify{" "}
          <code className="font-mono">DATABASE_URL</code> and PostgreSQL service status for
          live database persistence.
        </div>
      )}

      {/* 1. Full-Screen Cinematic 3D Hero */}
      <CinematicHero highlights={heroHighlights} />

      {/* 2. Scroll-Driven Transition Bridge (Dark Studio -> Porcelain Discovery) */}
      <ScrollStoryBand spotlightProduct={spotlightProduct} />

      {/* 3. Section A — Editorial Category Discovery */}
      <EditorialCategories categories={editorialCategories} />

      {/* 4. Section B — Verified Deals & Asymmetric Editorial Discovery */}
      {featuredEditorial && (
        <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
          <CinematicReveal>
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-savings">
                Verified Discovery
              </p>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-obsidian">
                Editorial Flagship Spotlight
              </h2>
            </div>
            <Link
              href="/deals"
              className="inline-flex items-center gap-1 text-sm font-semibold text-violet hover:underline"
            >
              View verified deals
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Large Asymmetric Feature */}
            <Link
              href={`/products/${featuredEditorial.slug}`}
              className="lg:col-span-6 group rounded-3xl border border-border bg-pure p-7 flex flex-col justify-between hover:shadow-lg transition-shadow"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold uppercase tracking-wider text-violet">
                  {featuredEditorial.brand.name} · {featuredEditorial.category.name}
                </span>
                {featuredEditorial.variants[0]?.lowestOffer?.verifiedDiscountPct && (
                  <span className="rounded-full bg-savings px-2.5 py-0.5 text-[11px] font-bold text-pure">
                    {featuredEditorial.variants[0].lowestOffer.verifiedDiscountPct}% verified
                    off
                  </span>
                )}
              </div>

              <div className="my-6 flex items-center justify-center rounded-2xl bg-porcelain p-8">
                <img
                  src={featuredEditorial.primaryImageUrl}
                  alt={featuredEditorial.name}
                  className="h-56 w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>

              <div className="flex items-end justify-between gap-4">
                <div>
                  <h3 className="font-display text-2xl font-extrabold text-obsidian group-hover:text-violet transition-colors">
                    {featuredEditorial.name}
                  </h3>
                  <p className="mt-1 text-xs text-muted">
                    {featuredEditorial.variants[0]?.variantName}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-[11px] text-muted">TruePrice</p>
                  <p className="font-display text-2xl font-extrabold text-savings">
                    {featuredEditorial.variants[0]?.lowestOffer?.truePrice
                      .displayEffectivePayable ?? "Check Price"}
                  </p>
                </div>
              </div>
            </Link>

            {/* Compact Editorial Stack */}
            <div className="lg:col-span-6 flex flex-col justify-between gap-4">
              {sideEditorial.map((item) => {
                const low = item.variants[0]?.lowestOffer;
                return (
                  <Link
                    key={item.id}
                    href={`/products/${item.slug}`}
                    className="group flex items-center justify-between gap-4 rounded-2xl border border-border bg-pure p-4 hover:border-violet transition-colors"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <img
                        src={item.primaryImageUrl}
                        alt={item.name}
                        className="h-20 w-20 rounded-xl bg-porcelain p-2 object-contain shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-violet">
                          {item.brand.name}
                        </p>
                        <p className="truncate font-display text-base font-bold text-obsidian group-hover:text-violet">
                          {item.name}
                        </p>
                        <p className="truncate text-xs text-muted">
                          {item.variants[0]?.variantName}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-display text-lg font-extrabold text-obsidian">
                        {low?.truePrice.effectivePayableInr !== null &&
                        low?.truePrice.effectivePayableInr !== undefined
                          ? formatInr(low.truePrice.effectivePayableInr)
                          : low?.displayPrice ?? "Check Price"}
                      </p>
                      {low?.retailerName && (
                        <p className="text-[11px] font-semibold text-savings">
                          {low.retailerName}
                        </p>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
          </CinematicReveal>
        </section>
      )}

      {/* 5. Dealo Connect — Signature Reverse Marketplace Showcase */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <DealoConnectShowcase liveRequest={liveConnectData} />
      </section>

      {/* 6. Dealo TruePrice Interactive Breakdown */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <TruePriceShowcase product={spotlightProduct} />
      </section>

      {/* 7. Dealo AI — Abstract 3D Violet Identity */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <HomeAiPreview />
      </section>

      {/* 8. Price History & Smart Purchase Timing */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-border bg-pure p-6 sm:p-8 grid gap-8 lg:grid-cols-12 items-center">
          <div className="lg:col-span-5 space-y-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-savings">
              <LineChart className="h-4 w-4" />
              Dealo Track · Analytical History
            </span>
            <h2 className="font-display text-2xl font-bold text-obsidian">
              Price History &amp; Smart Purchase Timing
            </h2>
            <p className="text-sm text-muted leading-relaxed">
              Every chart plots actual stored observations from PostgreSQL—never
              fabricated projections. Compare current TruePrice against recorded lows
              before deciding to buy or set a target alert.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/price-history"
                className="rounded-xl bg-obsidian px-4 py-2.5 text-xs font-bold text-pure hover:bg-violet transition-colors"
              >
                Explore Price History
              </Link>
              <Link
                href="/alerts"
                className="inline-flex items-center gap-1.5 rounded-xl border border-border px-4 py-2.5 text-xs font-bold text-obsidian hover:border-violet"
              >
                <Bell className="h-3.5 w-3.5 text-violet" />
                Set Price Drop Alert
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            {featuredHistoryProduct && (
              <p className="mb-2 text-xs font-semibold text-muted">
                Recorded observations: {featuredHistoryProduct.name} (
                {featuredHistoryProduct.variants[0]?.variantName})
              </p>
            )}
            <PriceHistoryChart points={featuredHistoryPoints} />
          </div>
        </div>
      </section>

      {/* 9. Trending Catalog Grid */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-obsidian">
              Trending Across India
            </h2>
            <p className="mt-1 text-sm text-muted">
              Verified variants actively compared across online and local merchants.
            </p>
          </div>
          <Link
            href="/trending"
            className="inline-flex items-center gap-1 text-sm font-semibold text-violet hover:underline"
          >
            View trending
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {(trendingProducts.length > 0 ? trendingProducts : products.slice(0, 4)).map(
            (product) => (
              <ProductCard key={product.id} product={product} />
            )
          )}
        </div>
      </section>

      {/* 10. Online & Local Retailers (Hyderabad+) */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-border bg-pure p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-violet">
                <MapPin className="h-4 w-4" />
                Dealo Local · Hyderabad &amp; Expanding
              </span>
              <h2 className="mt-1 font-display text-2xl font-bold text-obsidian">
                Online &amp; Local Store Offers
              </h2>
            </div>
            <Link
              href="/local"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-violet hover:underline"
            >
              Browse Local Stores
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {localStores.length > 0 ? (
              localStores.map((loc) => (
                <div
                  key={loc.id}
                  className="rounded-2xl border border-border bg-porcelain p-5 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-savings">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      {loc.city} · {loc.pinCode}
                    </span>
                    <Store className="h-4 w-4 text-muted" />
                  </div>
                  <p className="font-display text-base font-bold text-obsidian">
                    {loc.merchant.businessName}
                  </p>
                  <p className="text-xs text-muted">{loc.branchName}</p>
                  <p className="text-[11px] text-obsidian font-medium">{loc.addressLine}</p>
                </div>
              ))
            ) : (
              <div className="md:col-span-3 rounded-2xl bg-porcelain p-6 text-xs text-muted">
                Verified local stores load directly from PostgreSQL{" "}
                <code>merchant_locations</code>. Explore{" "}
                <Link href="/local" className="font-semibold text-violet underline">
                  Hyderabad participating stores
                </Link>
                .
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 11. Dealo Lens & Customer Savings Preview */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-border bg-pure p-7 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-violet">
                <Camera className="h-4 w-4" />
                Dealo Lens · Visual Search
              </span>
              <h2 className="font-display text-2xl font-bold text-obsidian">
                Search by Product Photograph
              </h2>
              <p className="text-sm text-muted leading-relaxed">
                Upload any product image to separate exact verified matches from
                visually similar alternatives—analyzed in memory with zero permanent
                photo retention.
              </p>
            </div>
            <div>
              <Link
                href="/lens"
                className="inline-flex items-center gap-2 rounded-xl bg-violet px-5 py-2.5 text-xs font-bold text-pure hover:bg-violet/90"
              >
                Launch Dealo Lens
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="rounded-3xl border border-border bg-pure p-7 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-savings">
                <Heart className="h-4 w-4" />
                Personal Savings Workspace
              </span>
              <h2 className="font-display text-2xl font-bold text-obsidian">
                Wishlists, Alerts &amp; Exact Comparisons
              </h2>
              <p className="text-sm text-muted leading-relaxed">
                Sync saved hardware variants across devices, configure target INR drop
                notifications, and compare GTIN-matched offers side-by-side.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link
                href="/wishlist"
                className="inline-flex items-center gap-1.5 rounded-xl bg-obsidian px-4 py-2.5 text-xs font-bold text-pure hover:bg-violet transition-colors"
              >
                <Heart className="h-3.5 w-3.5" />
                My Wishlist
              </Link>
              <Link
                href="/compare"
                className="inline-flex items-center gap-1.5 rounded-xl border border-border px-4 py-2.5 text-xs font-bold text-obsidian hover:border-violet"
              >
                <GitCompareArrows className="h-3.5 w-3.5 text-violet" />
                Compare Variants
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 12. Merchant Partnership Invitation + 13. Buying Guides */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8 space-y-16">
        <div className="rounded-3xl bg-[#080811] p-8 sm:p-10 text-pure flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-lavender">
              <Building2 className="h-4 w-4" />
              Dealo Business
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-pure">
              Partner with Dealo. Quote High-Intent Shoppers Directly.
            </h2>
            <p className="text-sm text-porcelain/75">
              Register your store for verification, upload authorized feeds, respond to
              Dealo Connect buyer requests, and run transparent CPC or sales campaigns.
            </p>
          </div>
          <Link
            href="/business"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-violet px-6 py-3.5 text-sm font-bold text-pure hover:bg-violet/90 shrink-0"
          >
            Open Merchant Portal
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div>
          <div className="flex items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-violet">
                <BookOpen className="h-4 w-4" />
                Editorial Research
              </span>
              <h2 className="mt-1 font-display text-2xl font-bold text-obsidian">
                Buying Guides
              </h2>
            </div>
            <Link
              href="/guides"
              className="text-sm font-semibold text-violet hover:underline"
            >
              All guides
            </Link>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {guides.slice(0, 3).map((guide) => (
              <Link
                key={guide.slug}
                href={`/guides/${guide.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-pure hover:shadow-md transition-shadow"
              >
                {guide.coverImage && (
                  <img
                    src={guide.coverImage}
                    alt={guide.title}
                    className="h-44 w-full bg-porcelain object-cover"
                  />
                )}
                <div className="flex flex-1 flex-col p-5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-violet">
                    {guide.readMinutes} min read
                  </span>
                  <h3 className="mt-1.5 font-display text-base font-bold text-obsidian group-hover:text-violet transition-colors">
                    {guide.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-muted line-clamp-2">
                    {guide.excerpt}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
