import React from "react";
import Link from "next/link";
import { Clock } from "lucide-react";
import { getPublishedGuides } from "@/lib/catalog/queries";
import { PageHeaderHero } from "@/components/ui/PageHeaderHero";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Buying Guides",
  description: "Independent hardware and specification buying guides from Dealo.",
};

export default async function GuidesPage() {
  const guides = await getPublishedGuides();

  return (
    <div className="bg-porcelain pb-20">
      <PageHeaderHero
        eyebrow="Dealo Editorial · Buying Intelligence"
        title="Independent"
        accentText="Buying Guides."
        description="Research-backed guidance on SKU selection, Indian warranty coverage, and evaluating genuine retailer discounts."
      />

      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          {guides.map((g) => (
            <Link
              key={g.slug}
              href={`/guides/${g.slug}`}
              className="group flex flex-col overflow-hidden rounded-3xl border border-border bg-pure hover:border-violet hover:shadow-md transition-all"
            >
              {g.coverImage && (
                <img
                  src={g.coverImage}
                  alt={g.title}
                  className="h-48 w-full bg-porcelain object-cover"
                />
              )}
              <div className="flex flex-1 flex-col p-6">
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-violet">
                  <Clock className="h-3.5 w-3.5" />
                  {g.readMinutes} min read
                </span>
                <h2 className="mt-2 font-display text-lg font-bold text-obsidian group-hover:text-violet transition-colors">
                  {g.title}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-muted">{g.excerpt}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
