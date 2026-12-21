import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, BookOpen, Flame, Sparkles, Tag, TrendingDown } from "lucide-react";
import {
  getCategories,
  getPublishedGuides,
  getPublishedProducts,
} from "@/lib/catalog/queries";
import { PageHeaderHero } from "@/components/ui/PageHeaderHero";
import { CinematicReveal } from "@/components/ui/CinematicReveal";
import { EditorialCategories, type EditorialCategoryItem } from "@/components/home/EditorialCategories";
import { ProductCard } from "@/components/catalog/ProductCard";
import { formatInr } from "@/lib/catalog/comparison";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Discover — Editorial Shopping Magazine",
  description:
    "Explore trending hardware, verified price drops, budget picks, category collections, and editorial buying guides on Dealo.",
};

export default async function DiscoverPage() {
  const [allRes, trendingRes, dealsRes, categories, guides] = await Promise.all([
    getPublishedProducts({ limit: 24 }),
    getPublishedProducts({ trendingOnly: true, limit: 8 }),
    getPublishedProducts({ dealsOnly: true, limit: 8 }),
    getCategories(),
    getPublishedGuides(),
  ]);

  const products = allRes.data;
  const leadFeature = products[0];
  const secondaryFeatures = products.slice(1, 3);
  const newlyListed = products.slice(0, 4);

  const under30k = products
    .filter((p) => {
      const price =
        p.variants[0]?.lowestOffer?.truePrice.effectivePayableInr ??
        p.variants[0]?.lowestOffer?.price ??
        null;
      return price !== null && price <= 30000;
    })
    .slice(0, 3);

  const under60k = products
    .filter((p) => {
      const price =
        p.variants[0]?.lowestOffer?.truePrice.effectivePayableInr ??
        p.variants[0]?.lowestOffer?.price ??
        null;
      return price !== null && price > 30000 && price <= 65000;
    })
    .slice(0, 3);

  const under120k = products
    .filter((p) => {
      const price =
        p.variants[0]?.lowestOffer?.truePrice.effectivePayableInr ??
        p.variants[0]?.lowestOffer?.price ??
        null;
      return price !== null && price > 65000;
    })
    .slice(0, 3);

  const editorialCategories: EditorialCategoryItem[] = categories.map((cat) => {
    const matching = products.filter((p) => p.category.slug === cat.slug);
    const prices = matching
      .map(
        (p) =>
          p.variants[0]?.lowestOffer?.truePrice.effectivePayableInr ??
          p.variants[0]?.lowestOffer?.price ??
          null
      )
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

  return (
    <div className="bg-porcelain pb-20">
      <PageHeaderHero
        eyebrow="Dealo Discover · Editorial Magazine"
        title="The Art of"
        accentText="Intelligent Discovery."
        description="Asymmetric editorial spreads, verified price drops, budget hardware tiers, and live Indian retailer pricing from PostgreSQL."
        rightSlot={
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/deals"
              className="rounded-full bg-violet px-5 py-2.5 text-xs font-bold text-pure hover:bg-violet/90 transition-colors"
            >
              Verified Deals
            </Link>
            <Link
              href="/lens"
              className="rounded-full border border-pure/20 bg-pure/5 px-5 py-2.5 text-xs font-bold text-pure hover:border-lavender/50 transition-colors"
            >
              Visual Search
            </Link>
          </div>
        }
      />

      {/* Magazine Lead Asymmetric Spread */}
      {leadFeature && (
        <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
          <CinematicReveal>
            <div className="grid gap-6 lg:grid-cols-12">
              <Link
                href={`/products/${leadFeature.slug}`}
                className="lg:col-span-7 group relative flex flex-col justify-between overflow-hidden rounded-3xl bg-[#080811] p-7 sm:p-9 text-pure"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold uppercase tracking-[0.2em] text-lavender">
                    Cover Story · {leadFeature.brand.name}
                  </span>
                  <span className="rounded-full bg-savings px-3 py-1 text-[11px] font-bold text-pure">
                    {leadFeature.variants[0]?.lowestOffer?.retailerName ?? "Verified Catalog"}
                  </span>
                </div>

                <div className="my-8 flex items-center justify-center rounded-2xl bg-pure/95 p-8">
                  <img
                    src={leadFeature.primaryImageUrl}
                    alt={leadFeature.name}
                    className="h-64 w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>

                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-pure group-hover:text-lavender transition-colors">
                      {leadFeature.name}
                    </h2>
                    <p className="mt-1 text-sm text-porcelain/70">
                      {leadFeature.variants[0]?.variantName} · Compare verified Indian retailers
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] uppercase tracking-wider text-porcelain/60">
                      Lowest TruePrice
                    </p>
                    <p className="font-display text-2xl sm:text-3xl font-extrabold text-savings">
                      {leadFeature.variants[0]?.lowestOffer?.truePrice
                        .displayEffectivePayable ?? "Check Price"}
                    </p>
                  </div>
                </div>
              </Link>

              <div className="lg:col-span-5 flex flex-col gap-6">
                {secondaryFeatures.map((item) => {
                  const low = item.variants[0]?.lowestOffer;
                  return (
                    <Link
                      key={item.id}
                      href={`/products/${item.slug}`}
                      className="group flex flex-1 flex-col justify-between rounded-3xl border border-border bg-pure p-6 hover:border-violet transition-colors"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <span className="text-[11px] font-bold uppercase tracking-wider text-violet">
                            {item.category.name} · {item.brand.name}
                          </span>
                          <h3 className="mt-1 font-display text-xl font-bold text-obsidian group-hover:text-violet transition-colors">
                            {item.name}
                          </h3>
                          <p className="mt-1 text-xs text-muted">
                            {item.variants[0]?.variantName}
                          </p>
                        </div>
                        <img
                          src={item.primaryImageUrl}
                          alt={item.name}
                          className="h-24 w-24 shrink-0 rounded-2xl bg-porcelain p-2 object-contain"
                        />
                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-border pt-4 text-xs">
                        <span className="font-display text-lg font-extrabold text-obsidian">
                          {low?.truePrice.effectivePayableInr
                            ? formatInr(low.truePrice.effectivePayableInr)
                            : low?.displayPrice ?? "Check Price"}
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold text-violet">
                          Inspect offers
                          <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </CinematicReveal>
        </section>
      )}

      {/* Editorial Category Collections */}
      <EditorialCategories categories={editorialCategories} />

      {/* Verified Price Drops */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <CinematicReveal>
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-savings">
                <TrendingDown className="h-4 w-4" />
                Verified Price Drops
              </span>
              <h2 className="mt-1 font-display text-2xl font-bold text-obsidian">
                Genuine Verified Markdowns
              </h2>
            </div>
            <Link
              href="/deals"
              className="inline-flex items-center gap-1 text-sm font-semibold text-violet hover:underline"
            >
              All verified deals
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {(dealsRes.data.length > 0 ? dealsRes.data : products.slice(0, 4))
              .slice(0, 4)
              .map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
          </div>
        </CinematicReveal>
      </section>

      {/* Budget Collections */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <CinematicReveal>
          <div className="mb-6">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-violet">
              <Tag className="h-4 w-4" />
              Budget-Based Recommendations
            </span>
            <h2 className="mt-1 font-display text-2xl font-bold text-obsidian">
              Curated by Effective Payable Tier
            </h2>
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            {[
              {
                tier: "Under ₹30,000",
                subtitle: "Essential audio, cameras & everyday wearables",
                items: under30k,
                badge: "Value Tier",
              },
              {
                tier: "₹30,001 – ₹65,000",
                subtitle: "Performance laptops & flagship smartphones",
                items: under60k,
                badge: "Mid-Range Tier",
              },
              {
                tier: "Above ₹65,000",
                subtitle: "Pro ultrabooks, flagship OLED & mirrorless rigs",
                items: under120k,
                badge: "Flagship Tier",
              },
            ].map((bucket) => (
              <div
                key={bucket.tier}
                className="rounded-3xl border border-border bg-pure p-6 flex flex-col justify-between space-y-4"
              >
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-violet">
                    {bucket.badge}
                  </span>
                  <h3 className="mt-1 font-display text-xl font-bold text-obsidian">
                    {bucket.tier}
                  </h3>
                  <p className="mt-1 text-xs text-muted">{bucket.subtitle}</p>
                </div>

                <div className="space-y-2.5">
                  {bucket.items.length > 0 ? (
                    bucket.items.map((p) => {
                      const low = p.variants[0]?.lowestOffer;
                      return (
                        <Link
                          key={p.id}
                          href={`/products/${p.slug}`}
                          className="flex items-center justify-between gap-3 rounded-2xl bg-porcelain p-3 hover:bg-lavender/15 transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={p.primaryImageUrl}
                              alt={p.name}
                              className="h-11 w-11 rounded-lg bg-pure p-1 object-contain shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="truncate text-xs font-bold text-obsidian">
                                {p.name}
                              </p>
                              <p className="truncate text-[11px] text-muted">
                                {low?.retailerName ?? p.brand.name}
                              </p>
                            </div>
                          </div>
                          <span className="font-display text-xs font-bold text-savings shrink-0">
                            {low?.truePrice.effectivePayableInr
                              ? formatInr(low.truePrice.effectivePayableInr)
                              : "Check Price"}
                          </span>
                        </Link>
                      );
                    })
                  ) : (
                    <p className="rounded-2xl bg-porcelain p-4 text-xs text-muted">
                      No published items currently in this price tier.
                    </p>
                  )}
                </div>

                <Link
                  href="/assistant"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-violet hover:underline"
                >
                  Ask Dealo AI for this budget
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </CinematicReveal>
      </section>

      {/* Trending + Newly Listed */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8 space-y-16">
        <CinematicReveal>
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-violet">
                <Flame className="h-4 w-4" />
                Most Compared
              </span>
              <h2 className="mt-1 font-display text-2xl font-bold text-obsidian">
                Trending Hardware
              </h2>
            </div>
            <Link
              href="/trending"
              className="text-sm font-semibold text-violet hover:underline"
            >
              View all trending
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {(trendingRes.data.length > 0 ? trendingRes.data : products.slice(0, 4))
              .slice(0, 4)
              .map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
          </div>
        </CinematicReveal>

        <CinematicReveal>
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-violet">
                <Sparkles className="h-4 w-4" />
                Fresh in Catalog
              </span>
              <h2 className="mt-1 font-display text-2xl font-bold text-obsidian">
                Newly Added Comparisons
              </h2>
            </div>
            <Link
              href="/search"
              className="text-sm font-semibold text-violet hover:underline"
            >
              Search catalog
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {newlyListed.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </CinematicReveal>

        {/* Buying Guides */}
        <CinematicReveal>
          <div className="flex items-end justify-between gap-4 mb-6">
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

          <div className="grid gap-5 md:grid-cols-3">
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
        </CinematicReveal>
      </section>
    </div>
  );
}
