import type { MetadataRoute } from "next";
import { getCategories, getPublishedGuides, getPublishedProducts } from "@/lib/catalog/queries";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  const staticRoutes = [
    "",
    "/discover",
    "/search",
    "/categories",
    "/compare",
    "/connect",
    "/local",
    "/lens",
    "/business",
    "/trending",
    "/deals",
    "/price-history",
    "/guides",
    "/assistant",
    "/about",
    "/contact",
    "/privacy",
    "/terms",
    "/affiliate-disclosure",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: "daily" as const,
    priority: route === "" ? 1.0 : 0.7,
  }));

  const [{ data: products }, categories, guides] = await Promise.all([
    getPublishedProducts({ limit: 200 }),
    getCategories(),
    getPublishedGuides(),
  ]);

  const productUrls = products.map((p) => ({
    url: `${baseUrl}/products/${p.slug}`,
    changeFrequency: "daily" as const,
    priority: 0.85,
  }));

  const categoryUrls = categories.map((c) => ({
    url: `${baseUrl}/categories/${c.slug}`,
    changeFrequency: "weekly" as const,
    priority: 0.75,
  }));

  const guideUrls = guides.map((g) => ({
    url: `${baseUrl}/guides/${g.slug}`,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...productUrls, ...categoryUrls, ...guideUrls];
}
