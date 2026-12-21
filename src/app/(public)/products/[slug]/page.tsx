import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getProductBySlug,
  getPublishedProducts,
  getVariantPriceHistory,
} from "@/lib/catalog/queries";
import { ProductDetailClient } from "@/components/catalog/ProductDetailClient";
import type { PriceHistoryPoint } from "@/components/catalog/PriceHistoryChart";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { data: product } = await getProductBySlug(slug);
  if (!product) {
    return { title: "Product Not Found" };
  }

  return {
    title: `${product.name} — Compare Prices & Specs`,
    description:
      product.subtitle ||
      `Compare verified Indian retail prices, exact variants, and specifications for ${product.name}.`,
    alternates: {
      canonical: `/products/${product.slug}`,
    },
    openGraph: {
      title: `${product.name} | Dealo`,
      description: product.subtitle || product.description,
      images: [product.primaryImageUrl],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { data: product } = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const historyEntries = await Promise.all(
    product.variants.map(async (v) => ({
      id: v.id,
      points: await getVariantPriceHistory(v.id),
    }))
  );
  const historyByVariant: Record<string, PriceHistoryPoint[]> = {};
  for (const entry of historyEntries) {
    historyByVariant[entry.id] = entry.points;
  }

  const { data: categoryProducts } = await getPublishedProducts({
    categorySlug: product.category.slug,
    limit: 5,
  });
  const relatedProducts = categoryProducts.filter((p) => p.slug !== product.slug).slice(0, 4);

  // Structured data strictly from actual displayed verified offers
  const primaryVariant = product.variants[0];
  const verifiedOffers =
    primaryVariant?.offers.filter((o) => o.isPriceVerified && o.price !== null) ?? [];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.primaryImageUrl,
    brand: {
      "@type": "Brand",
      name: product.brand.name,
    },
    ...(product.modelNumber ? { model: product.modelNumber } : {}),
    ...(primaryVariant?.gtin ? { gtin13: primaryVariant.gtin } : {}),
    ...(verifiedOffers.length > 0
      ? {
          offers: {
            "@type": "AggregateOffer",
            priceCurrency: "INR",
            lowPrice: Math.min(...verifiedOffers.map((o) => o.price as number)),
            highPrice: Math.max(...verifiedOffers.map((o) => o.price as number)),
            offerCount: verifiedOffers.length,
          },
        }
      : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetailClient
        product={product}
        historyByVariant={historyByVariant}
        relatedProducts={relatedProducts}
      />
    </>
  );
}
