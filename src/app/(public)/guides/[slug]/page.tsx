import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Clock } from "lucide-react";
import { getPublishedGuides } from "@/lib/catalog/queries";

export const dynamic = "force-dynamic";

export default async function GuideDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guides = await getPublishedGuides();
  const guide = guides.find((g) => g.slug === slug);

  if (!guide) {
    notFound();
  }

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 space-y-6">
      <Link href="/guides" className="text-xs font-semibold text-emerald hover:underline">
        ← All Buying Guides
      </Link>

      <div className="space-y-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald">
          <Clock className="h-3.5 w-3.5" />
          {guide.readMinutes} min read
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-obsidian leading-tight">
          {guide.title}
        </h1>
        <p className="text-base text-muted">{guide.excerpt}</p>
      </div>

      {guide.coverImage && (
        <div className="overflow-hidden rounded-3xl border border-border bg-[#F9F9F6]">
          <img
            src={guide.coverImage}
            alt={guide.title}
            className="max-h-80 w-full object-cover"
          />
        </div>
      )}

      <div className="rounded-3xl border border-border bg-pure p-6 sm:p-8 space-y-4 text-sm sm:text-base leading-relaxed text-obsidian whitespace-pre-line">
        {guide.content}
      </div>
    </article>
  );
}
