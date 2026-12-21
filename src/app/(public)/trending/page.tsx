import React from "react";
import Link from "next/link";
import { getPublishedProducts } from "@/lib/catalog/queries";
import { ProductCard } from "@/components/catalog/ProductCard";
import { PageHeaderHero } from "@/components/ui/PageHeaderHero";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Trending Products",
  description: "Most tracked and actively compared products on Dealo.",
};

export default async function TrendingPage() {
  const { data: products } = await getPublishedProducts({ trendingOnly: true, limit: 24 });

  return (
    <div className="bg-porcelain pb-20">
      <PageHeaderHero
        eyebrow="Dealo Discover · High Demand"
        title="Trending Across"
        accentText="India."
        description="Verified hardware SKUs with active multi-retailer comparison and price observation logs."
        rightSlot={
          <Link
            href="/discover"
            className="rounded-full border border-pure/20 bg-pure/5 px-5 py-2.5 text-xs font-bold text-pure hover:border-lavender/50 transition-colors"
          >
            Editorial Magazine
          </Link>
        }
      />

      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </div>
  );
}
