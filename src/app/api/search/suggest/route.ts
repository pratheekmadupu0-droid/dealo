import { NextResponse } from "next/server";
import { getPublishedProducts, getCategories } from "@/lib/catalog/queries";
import { parseUniversalSearchQuery } from "@/lib/catalog/url-search";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").trim();

  if (!q) {
    return NextResponse.json({
      parsed: null,
      products: [],
      categories: [],
    });
  }

  const parsed = parseUniversalSearchQuery(q);
  const [{ data: products }, categories] = await Promise.all([
    getPublishedProducts({ search: q, limit: 6 }),
    getCategories(),
  ]);

  const matchedCategories = categories
    .filter((c) => c.name.toLowerCase().includes(parsed.textQuery.toLowerCase()))
    .slice(0, 3);

  return NextResponse.json({
    parsed,
    products: products.map((p) => {
      const lowest = p.variants[0]?.lowestOffer;
      return {
        slug: p.slug,
        name: p.name,
        brandName: p.brand.name,
        categoryName: p.category.name,
        modelNumber: p.modelNumber,
        imageUrl: p.primaryImageUrl,
        displayPrice: lowest?.displayPrice ?? "Check Price",
        retailerName: lowest?.retailerName ?? null,
      };
    }),
    categories: matchedCategories,
  });
}
