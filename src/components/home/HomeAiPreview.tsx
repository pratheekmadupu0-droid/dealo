"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Send, ShieldCheck } from "lucide-react";

const ThreeDProductScene = dynamic(
  () =>
    import("@/components/3d/ThreeDProductScene").then(
      (mod) => mod.ThreeDProductScene
    ),
  { ssr: false }
);

const PRESET_QUESTIONS = [
  "Find the best laptop under ₹60,000",
  "Recommend a smartphone under ₹45,000",
  "Should I buy Sony WH-1000XM5 now?",
];

export function HomeAiPreview() {
  const [question, setQuestion] = useState(PRESET_QUESTIONS[0]);
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState<string | null>(null);
  const [recs, setRecs] = useState<
    Array<{
      slug: string;
      name: string;
      lowestDisplayPrice: string;
      lowestRetailer: string | null;
    }>
  >([]);

  async function ask(q: string) {
    setLoading(true);
    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: q }),
      });
      if (res.ok) {
        const json = await res.json();
        setAnswer(json.message);
        setRecs(json.recommendations || []);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-3xl border border-border bg-pure p-6 sm:p-8 grid gap-8 lg:grid-cols-12 items-center">
      {/* Left: Abstract 3D Violet Interconnected Identity */}
      <div className="lg:col-span-4 rounded-2xl bg-[#080811] p-4 flex flex-col items-center justify-center">
        <ThreeDProductScene
          mode="ai-orb"
          className="h-56 w-full"
          posterImageSrc="/images/hero-editorial.jpg"
        />
        <p className="mt-2 text-[11px] font-semibold uppercase tracking-widest text-lavender">
          Dealo AI Intelligence
        </p>
      </div>

      {/* Right: Conversational Assistant */}
      <div className="lg:col-span-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-violet">
              Catalog-Grounded Assistant
            </p>
            <h2 className="font-display text-2xl font-bold text-obsidian">
              Ask Natural-Language Shopping Questions
            </h2>
          </div>

          <Link
            href="/assistant"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-violet hover:underline"
          >
            Open Full Workspace
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void ask(question);
          }}
          className="flex flex-col sm:flex-row gap-2"
        >
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask about budget laptops, camera phones, or alternatives..."
            className="flex-1 rounded-xl border border-border bg-porcelain px-4 py-3 text-sm text-obsidian focus:border-violet focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet px-5 py-3 text-sm font-bold text-pure hover:bg-violet/90 disabled:opacity-50 cursor-pointer"
          >
            <Send className="h-4 w-4" />
            {loading ? "Checking Catalog..." : "Ask Dealo AI"}
          </button>
        </form>

        <div className="flex flex-wrap gap-2">
          {PRESET_QUESTIONS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => {
                setQuestion(p);
                void ask(p);
              }}
              className="rounded-full border border-border bg-porcelain px-3 py-1 text-xs font-medium text-obsidian hover:border-violet cursor-pointer"
            >
              {p}
            </button>
          ))}
        </div>

        {answer && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
            className="rounded-2xl border border-border bg-porcelain p-4 space-y-3"
          >
            <p className="inline-flex items-center gap-1.5 text-xs font-bold text-savings">
              <ShieldCheck className="h-4 w-4" />
              Grounded in PostgreSQL Catalog
            </p>
            <p className="text-xs leading-relaxed text-obsidian">{answer}</p>
            {recs.length > 0 && (
              <div className="grid gap-2 sm:grid-cols-2">
                {recs.slice(0, 2).map((r) => (
                  <Link
                    key={r.slug}
                    href={`/products/${r.slug}`}
                    className="flex items-center justify-between rounded-xl border border-border bg-pure px-3.5 py-2.5 text-xs hover:border-violet"
                  >
                    <span className="font-bold text-obsidian">{r.name}</span>
                    <span className="font-extrabold text-savings">
                      {r.lowestDisplayPrice}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
