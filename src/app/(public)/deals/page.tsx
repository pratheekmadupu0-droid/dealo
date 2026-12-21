import React from "react";
import Link from "next/link";
import { getPublishedProducts } from "@/lib/catalog/queries";
import { ProductCard } from "@/components/catalog/ProductCard";
import { PageHeaderHero } from "@/components/ui/PageHeaderHero";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Verified Deals",
  description: "Verified price drops compared against MRP and recent retail history.",
};

export default async function DealsPage() {
  const { data: products } = await getPublishedProducts({ dealsOnly: true, limit: 24 });

  return (
    <div className="bg-porcelain pb-20">
      <PageHeaderHero
        eyebrow="Dealo Deals · Genuine Markdowns"
        title="Verified"
        accentText="Price Drops."
        description="Discounts validated against authorized MRP and PostgreSQL tracked history—zero inflated fake markdowns."
        rightSlot={
          <Link
            href="/compare"
            className="rounded-full bg-violet px-5 py-2.5 text-xs font-bold text-pure hover:bg-violet/90 transition-colors"
          >
            Compare Offers
          </Link>
        }
      />

      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        {products.length === 0 ? (
          <div className="rounded-3xl border border-border bg-pure p-12 text-center space-y-2">
            <p className="font-display text-lg font-bold text-obsidian">
              No verified price markdowns currently active
            </p>
            <p className="text-sm text-muted">
              Set a target budget in Dealo Connect or check back after the next feed sync.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
