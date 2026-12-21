import React from "react";
import { getCategories, getPublishedProducts } from "@/lib/catalog/queries";
import { PageHeaderHero } from "@/components/ui/PageHeaderHero";
import { EditorialCategories, type EditorialCategoryItem } from "@/components/home/EditorialCategories";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Categories",
  description: "Explore structured shopping categories on Dealo.",
};

export default async function CategoriesPage() {
  const [categories, { data: products }] = await Promise.all([
    getCategories(),
    getPublishedProducts({ limit: 48 }),
  ]);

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
        eyebrow="Dealo Taxonomy · Verified Verticals"
        title="Product"
        accentText="Categories."
        description="Browse structured electronics and hardware verticals with exact GTIN/MPN variant comparison."
      />

      <EditorialCategories categories={editorialCategories} />
    </div>
  );
}
