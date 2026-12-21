"use client";

import React, { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { motion } from "motion/react";
import { Camera, Search, ShieldCheck, Upload } from "lucide-react";
import { formatInr } from "@/lib/catalog/comparison";

const ThreeDProductScene = dynamic(
  () =>
    import("@/components/3d/ThreeDProductScene").then(
      (mod) => mod.ThreeDProductScene
    ),
  { ssr: false }
);

interface LensMatch {
  productId: string;
  slug: string;
  name: string;
  brandName: string;
  categoryName: string;
  imageUrl: string;
  lowestPriceInr: number | null;
  confidence: number;
}

export function DealoLensClient() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [hint, setHint] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    detectedKeywords: string[];
    exactMatches: LensMatch[];
    visuallySimilar: LensMatch[];
    privacyNotice: string;
  } | null>(null);

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = e.target.files?.[0] || null;
    setFile(picked);
    setError(null);
    if (picked) {
      setPreviewUrl(URL.createObjectURL(picked));
    } else {
      setPreviewUrl(null);
    }
  }

  async function runVisualSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!file && !hint.trim()) {
      setError("Upload a product image or enter visual keywords to match.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const fd = new FormData();
      if (file) fd.append("image", file);
      if (hint.trim()) fd.append("hint", hint.trim());

      const res = await fetch("/api/lens/search", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Visual search failed.");
      } else {
        setResult(json);
      }
    } catch {
      setError("Network error executing visual search.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="grid gap-8 lg:grid-cols-12 items-start">
        <form
          onSubmit={runVisualSearch}
          className="lg:col-span-7 rounded-3xl border border-border bg-pure p-6 sm:p-8 space-y-5"
        >
          <div className="flex items-center gap-2">
            <Camera className="h-5 w-5 text-violet" />
            <h2 className="font-display text-xl font-bold text-obsidian">
              Upload Product Photo
            </h2>
          </div>

          <label className="relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-border bg-porcelain p-8 text-center hover:border-violet transition-colors cursor-pointer">
            {previewUrl ? (
              <div className="relative w-full flex justify-center">
                <img
                  src={previewUrl}
                  alt="Uploaded product preview"
                  className="max-h-52 rounded-xl object-contain"
                />
                {loading && (
                  <motion.div
                    initial={{ top: "0%" }}
                    animate={{ top: ["0%", "95%", "0%"] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute left-4 right-4 h-0.5 bg-violet shadow-[0_0_12px_#6500FF]"
                  />
                )}
              </div>
            ) : (
              <>
                <Upload className="h-8 w-8 text-violet mb-2" />
                <span className="text-sm font-semibold text-obsidian">
                  Choose JPEG, PNG, WebP, or AVIF photo (max 5 MB)
                </span>
                <span className="text-xs text-muted mt-1">
                  Processed in memory for privacy — never permanently stored
                </span>
              </>
            )}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={onFileChange}
              className="hidden"
            />
          </label>

          <div>
            <label className="block text-xs font-semibold text-obsidian mb-1">
              Optional Refinement Hint (brand, color, or product type)
            </label>
            <input
              value={hint}
              onChange={(e) => setHint(e.target.value)}
              placeholder="e.g. black wireless headphones or titanium smartphone"
              className="w-full rounded-xl border border-border bg-porcelain px-3.5 py-2.5 text-sm focus:border-violet focus:outline-none"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-violet px-6 py-3 text-sm font-bold text-pure hover:bg-violet/90 disabled:opacity-50 cursor-pointer"
          >
            <Search className="h-4 w-4" />
            {loading ? "Scanning Visual Features..." : "Match Products"}
          </button>
        </form>

        {/* 3D Metallic Violet Lens & Glass Studio */}
        <div className="lg:col-span-5 rounded-3xl bg-[#080811] p-6 text-pure space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-lavender">
            3D Optical Lens Studio
          </p>
          <ThreeDProductScene
            mode="lens"
            className="h-64 w-full"
            posterImageSrc="/images/hero-editorial.jpg"
          />
          <p className="text-xs text-porcelain/75 leading-relaxed">
            Dealo Lens pairs optical feature extraction with PostgreSQL product
            embeddings, keeping exact matches strictly separate from visually similar
            alternatives.
          </p>
        </div>
      </div>

      {result && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-pure px-5 py-3 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-savings">
              <ShieldCheck className="h-4 w-4" />
              {result.privacyNotice}
            </span>
            {result.detectedKeywords.length > 0 && (
              <span className="text-muted">
                Signals: {result.detectedKeywords.join(", ")}
              </span>
            )}
          </div>

          {result.exactMatches.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-display text-lg font-bold text-obsidian">
                Exact Matches
              </h3>
              <div className="grid gap-4 sm:grid-cols-3">
                {result.exactMatches.map((m) => (
                  <Link
                    key={m.productId}
                    href={`/products/${m.slug}`}
                    className="rounded-2xl border border-savings/40 bg-pure p-4 hover:shadow-md transition-shadow space-y-2"
                  >
                    <img
                      src={m.imageUrl}
                      alt={m.name}
                      className="h-32 w-full object-contain bg-porcelain rounded-xl p-3"
                    />
                    <span className="inline-block rounded-full bg-savings/10 px-2.5 py-0.5 text-[11px] font-bold text-savings">
                      {m.confidence}% match confidence
                    </span>
                    <p className="font-display text-sm font-bold text-obsidian">
                      {m.name}
                    </p>
                    <p className="text-xs font-extrabold text-obsidian">
                      {m.lowestPriceInr ? formatInr(m.lowestPriceInr) : "Check Price"}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {result.visuallySimilar.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-display text-lg font-bold text-obsidian">
                Visually Similar Alternatives
              </h3>
              <div className="grid gap-4 sm:grid-cols-4">
                {result.visuallySimilar.map((m) => (
                  <Link
                    key={m.productId}
                    href={`/products/${m.slug}`}
                    className="rounded-2xl border border-border bg-pure p-4 hover:border-violet transition-colors space-y-2"
                  >
                    <img
                      src={m.imageUrl}
                      alt={m.name}
                      className="h-28 w-full object-contain bg-porcelain rounded-xl p-3"
                    />
                    <span className="inline-block rounded-full bg-violet/10 px-2 py-0.5 text-[10px] font-bold text-violet">
                      {m.confidence}% similarity
                    </span>
                    <p className="font-display text-sm font-bold text-obsidian">
                      {m.name}
                    </p>
                    <p className="text-xs font-bold text-muted">
                      {m.lowestPriceInr ? formatInr(m.lowestPriceInr) : "Check Price"}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}
