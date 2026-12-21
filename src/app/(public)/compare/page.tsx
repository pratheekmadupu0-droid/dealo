import React from "react";
import Link from "next/link";
import { getPublishedProducts } from "@/lib/catalog/queries";
import { CompareClient } from "@/components/catalog/CompareClient";
import { PageHeaderHero } from "@/components/ui/PageHeaderHero";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Compare Products & Prices — Research Laboratory",
  description:
    "Side-by-side specification and multi-retailer TruePrice comparison with exact variant protection and DealScore breakdowns.",
};

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ products?: string }>;
}) {
  const sp = await searchParams;
  const initialSlugs = (sp.products || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const { data: allProducts } = await getPublishedProducts({ limit: 48 });

  return (
    <div className="bg-porcelain pb-20">
      <PageHeaderHero
        eyebrow="Dealo Compare · Research Laboratory"
        title="Precision Variant &"
        accentText="Offer Matrix."
        description="Compare exact manufacturer-verified hardware specifications, DealScores, warranties, and total payable TruePrices across Indian retailers."
        rightSlot={
          <Link
            href="/connect"
            className="rounded-full bg-violet px-5 py-2.5 text-xs font-bold text-pure hover:bg-violet/90 transition-colors"
          >
            Request Custom Deal
          </Link>
        }
      />

      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <CompareClient allProducts={allProducts} initialSlugs={initialSlugs} />
      </div>
    </div>
  );
}
