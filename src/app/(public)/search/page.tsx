import React from "react";
import Link from "next/link";
import { Search, Link2 } from "lucide-react";
import {
  getCategories,
  getFeaturedBrands,
  getPublishedProducts,
} from "@/lib/catalog/queries";
import { parseUniversalSearchQuery } from "@/lib/catalog/url-search";
import { ProductCard } from "@/components/catalog/ProductCard";
import { PageHeaderHero } from "@/components/ui/PageHeaderHero";

export const dynamic = "force-dynamic";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; brand?: string; maxPrice?: string }>;
}) {
  const sp = await searchParams;
  const q = (sp.q || "").trim();
  const categorySlug = sp.category?.trim() || undefined;
  const brandSlug = sp.brand?.trim() || undefined;
  const maxPrice = sp.maxPrice ? Number(sp.maxPrice) : undefined;

  const parsed = parseUniversalSearchQuery(q);

  const [{ data: products }, categories, brands] = await Promise.all([
    getPublishedProducts({
      search: q || undefined,
      categorySlug,
      brandSlug,
      maxPrice: maxPrice && Number.isFinite(maxPrice) ? maxPrice : undefined,
      limit: 48,
    }),
    getCategories(),
    getFeaturedBrands(),
  ]);

  return (
    <div className="bg-porcelain pb-20">
      <PageHeaderHero
        eyebrow="Dealo Universal Search"
        title={q ? "Results for" : "Explore Verified"}
        accentText={q ? `“${q}”` : "Hardware Catalog."}
        description="Search by product name, brand, model identifier, category, or pasted Indian retailer product URL."
      />

      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8 space-y-8">
        <div className="rounded-3xl border border-border bg-pure p-6 sm:p-8 space-y-4">
          {parsed.isUrl && (
            <div className="inline-flex items-center gap-2 rounded-xl bg-savings/10 px-3.5 py-2 text-xs font-semibold text-savings">
              <Link2 className="h-4 w-4" />
              Parsed retailer URL{parsed.extractedId ? ` · Identifier: ${parsed.extractedId}` : ""}
            </div>
          )}

          <form method="GET" action="/search" className="grid gap-3 md:grid-cols-12">
            <div className="relative md:col-span-5">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="search"
                name="q"
                defaultValue={q}
                placeholder="Name, brand, model number, or retailer URL"
                className="w-full rounded-xl border border-border bg-porcelain py-2.5 pl-9 pr-3 text-sm text-obsidian focus:border-violet focus:outline-none"
              />
            </div>

            <select
              name="category"
              defaultValue={categorySlug || ""}
              aria-label="Filter by category"
              className="md:col-span-3 rounded-xl border border-border bg-porcelain px-3 py-2.5 text-sm text-obsidian focus:border-violet focus:outline-none"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>

            <select
              name="brand"
              defaultValue={brandSlug || ""}
              aria-label="Filter by brand"
              className="md:col-span-2 rounded-xl border border-border bg-porcelain px-3 py-2.5 text-sm text-obsidian focus:border-violet focus:outline-none"
            >
              <option value="">All Brands</option>
              {brands.map((b) => (
                <option key={b.slug} value={b.slug}>
                  {b.name}
                </option>
              ))}
            </select>

            <button
              type="submit"
              className="md:col-span-2 rounded-xl bg-violet px-4 py-2.5 text-sm font-semibold text-pure hover:bg-violet/90 cursor-pointer"
            >
              Apply Filters
            </button>
          </form>
        </div>

        {products.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-border bg-pure p-12 text-center space-y-3">
            <p className="font-display text-lg font-bold text-obsidian">
              No matching verified products found
            </p>
            <p className="text-sm text-muted max-w-md mx-auto">
              Try searching by brand name, model code, or clearing active filters.
            </p>
            <Link
              href="/search"
              className="inline-block rounded-xl bg-obsidian px-5 py-2.5 text-xs font-semibold text-pure hover:bg-violet transition-colors"
            >
              Reset Search
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
