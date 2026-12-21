import React from "react";
import Link from "next/link";
import { getPublishedProducts, getVariantPriceHistory } from "@/lib/catalog/queries";
import { PriceHistoryExplorer } from "@/components/catalog/PriceHistoryExplorer";
import { PageHeaderHero } from "@/components/ui/PageHeaderHero";
import type { PriceHistoryPoint } from "@/components/catalog/PriceHistoryChart";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Price History Explorer",
  description:
    "Inspect authorized historical retail pricing across verified product variants.",
};

export default async function PriceHistoryPage() {
  const { data: products } = await getPublishedProducts({ limit: 20 });

  const historyMap: Record<string, PriceHistoryPoint[]> = {};
  await Promise.all(
    products.map(async (p) => {
      const v = p.variants[0];
      if (v) {
        historyMap[v.id] = await getVariantPriceHistory(v.id);
      }
    })
  );

  return (
    <div className="bg-porcelain pb-20">
      <PageHeaderHero
        eyebrow="Dealo Track · Price Intelligence"
        title="Authorized"
        accentText="Price History."
        description="Track real stored observations from PostgreSQL to separate genuine markdowns from inflated seasonal list prices."
        rightSlot={
          <Link
            href="/alerts"
            className="rounded-full bg-violet px-5 py-2.5 text-xs font-bold text-pure hover:bg-violet/90 transition-colors"
          >
            Set Target Alert
          </Link>
        }
      />

      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <PriceHistoryExplorer products={products} historyMap={historyMap} />
      </div>
    </div>
  );
}
