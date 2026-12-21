import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCategories, getPublishedProducts } from "@/lib/catalog/queries";
import { ProductCard } from "@/components/catalog/ProductCard";

export const dynamic = "force-dynamic";

export default async function CategoryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [categories, { data: products }] = await Promise.all([
    getCategories(),
    getPublishedProducts({ categorySlug: slug, limit: 48 }),
  ]);

  const category = categories.find((c) => c.slug === slug);
  if (!category) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="space-y-2">
        <Link href="/categories" className="text-xs font-semibold text-emerald hover:underline">
          ← All Categories
        </Link>
        <h1 className="font-display text-3xl font-extrabold text-obsidian">
          {category.name}
        </h1>
        {category.description && (
          <p className="max-w-2xl text-sm text-muted">{category.description}</p>
        )}
      </div>

      {products.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-border bg-pure p-12 text-center text-sm text-muted">
          No published products in {category.name} yet.
        </div>
      )}
    </div>
  );
}
