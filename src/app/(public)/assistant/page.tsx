"use client";

import React, { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  AlertCircle,
  ArrowUpRight,
  GitCompareArrows,
  History,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import { ThreeDProductScene } from "@/components/3d/ThreeDProductScene";
import { PageHeaderHero } from "@/components/ui/PageHeaderHero";
import { MOTION_EASE } from "@/lib/motion/tokens";

interface AssistantRec {
  slug: string;
  name: string;
  brand: string;
  category: string;
  variant: string;
  lowestDisplayPrice: string;
  lowestRetailer: string | null;
}

interface ConversationTurn {
  id: string;
  prompt: string;
  configured: boolean;
  message: string;
  recommendations: AssistantRec[];
  createdAt: string;
}

const SAMPLE_PROMPTS = [
  "Best laptop under ₹50,000",
  "Compare flagship smartphones in stock",
  "Find a smartphone under ₹45,000",
  "Find a cheaper alternative to MacBook Air M3",
  "Should I buy Sony WH-1000XM5 now or wait?",
];

const BUDGET_PRESETS = [
  { label: "Any budget", suffix: "" },
  { label: "Under ₹30,000", suffix: " under ₹30,000" },
  { label: "Under ₹60,000", suffix: " under ₹60,000" },
  { label: "Under ₹1,00,000", suffix: " under ₹1,00,000" },
];

const STORAGE_KEY = "dealo_ai_saved_conversations_v1";

function AssistantInner() {
  const searchParams = useSearchParams();
  const [prompt, setPrompt] = useState(searchParams.get("q") || "");
  const [selectedBudget, setSelectedBudget] = useState("");
  const [loading, setLoading] = useState(false);
  const [turns, setTurns] = useState<ConversationTurn[]>([]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as ConversationTurn[];
          if (Array.isArray(parsed)) setTurns(parsed.slice(0, 10));
        }
      } catch {
        // Ignore corrupted local history
      }
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  function saveTurns(next: ConversationTurn[]) {
    setTurns(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next.slice(0, 10)));
    } catch {
      // Ignore storage quota errors
    }
  }

  async function askAssistant(queryText: string) {
    const trimmed = queryText.trim();
    if (!trimmed) return;
    const composed =
      selectedBudget && !trimmed.toLowerCase().includes("under")
        ? `${trimmed}${selectedBudget}`
        : trimmed;

    setLoading(true);
    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: composed }),
      });
      const json = await res.json();
      const newTurn: ConversationTurn = {
        id: crypto.randomUUID(),
        prompt: composed,
        configured: Boolean(json.configured),
        message: json.message || "Catalog analysis complete.",
        recommendations: Array.isArray(json.recommendations) ? json.recommendations : [],
        createdAt: new Date().toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };
      saveTurns([newTurn, ...turns]);
    } catch {
      const errTurn: ConversationTurn = {
        id: crypto.randomUUID(),
        prompt: composed,
        configured: false,
        message: "Unable to reach the assistant endpoint right now.",
        recommendations: [],
        createdAt: new Date().toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };
      saveTurns([errTurn, ...turns]);
    } finally {
      setLoading(false);
    }
  }

  const latestTurn = turns[0] ?? null;

  return (
    <div className="bg-porcelain pb-20">
      <PageHeaderHero
        eyebrow="Dealo AI · Catalog-Grounded Intelligence"
        title="Ask Honest"
        accentText="Shopping Intelligence."
        description="Natural-language hardware discovery backed strictly by PostgreSQL records. Prices, availability, and specifications are never invented."
        rightSlot={
          <div className="h-36 w-36 sm:h-44 sm:w-44">
            <ThreeDProductScene
              mode="ai-orb"
              posterAlt="Dealo AI abstract violet intelligence sculpture"
            />
          </div>
        }
      />

      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8 grid gap-8 lg:grid-cols-12">
        {/* Saved Sessions Sidebar */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="rounded-3xl border border-border bg-pure p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-violet">
                <History className="h-4 w-4" />
                Saved Queries ({turns.length})
              </span>
              {turns.length > 0 && (
                <button
                  type="button"
                  onClick={() => saveTurns([])}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted hover:text-obsidian cursor-pointer"
                >
                  <Trash2 className="h-3 w-3" />
                  Clear
                </button>
              )}
            </div>

            {turns.length === 0 ? (
              <p className="text-xs leading-relaxed text-muted">
                Your PostgreSQL-grounded shopping sessions will appear here for quick
                reference while comparing offers.
              </p>
            ) : (
              <ul className="space-y-2">
                {turns.map((t) => (
                  <li key={t.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setPrompt(t.prompt);
                        void askAssistant(t.prompt);
                      }}
                      className="w-full rounded-2xl border border-border bg-porcelain/60 px-3.5 py-2.5 text-left hover:border-violet transition-colors cursor-pointer"
                    >
                      <p className="truncate text-xs font-semibold text-obsidian">
                        {t.prompt}
                      </p>
                      <p className="mt-0.5 text-[10px] text-muted">
                        {t.recommendations.length} matched · {t.createdAt}
                      </p>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-3xl bg-[#080811] p-6 text-pure space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-lavender">
              <ShieldCheck className="h-4 w-4 text-savings" />
              Zero-Hallucination Guarantee
            </div>
            <p className="text-xs leading-relaxed text-porcelain/75">
              Dealo AI searches verified SKUs, TruePrices, and timestamped retailer records.
              When an external LLM key is absent, deterministic PostgreSQL matching runs
              automatically.
            </p>
          </div>
        </aside>

        {/* Conversational Main Workspace */}
        <div className="lg:col-span-8 space-y-6">
          <div className="rounded-3xl border border-border bg-pure p-6 sm:p-8 space-y-5 shadow-xs">
            {/* Budget Preset Chips */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-muted mr-1">
                Budget Filter:
              </span>
              {BUDGET_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setSelectedBudget(preset.suffix)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    selectedBudget === preset.suffix
                      ? "bg-violet text-pure"
                      : "border border-border bg-porcelain text-obsidian hover:border-violet"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void askAssistant(prompt);
              }}
              className="flex flex-col sm:flex-row gap-2.5"
            >
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ask e.g. Best gaming laptop under ₹60,000 or compare Sony vs Bose ANC..."
                className="flex-1 rounded-2xl border border-border bg-porcelain px-4 py-3 text-sm text-obsidian placeholder:text-muted focus:border-violet focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-violet px-6 py-3 text-sm font-bold text-pure hover:bg-violet/90 disabled:opacity-60 cursor-pointer shrink-0"
              >
                <Send className="h-4 w-4" />
                {loading ? "Analyzing..." : "Ask Dealo AI"}
              </button>
            </form>

            <div className="flex flex-wrap gap-2">
              {SAMPLE_PROMPTS.map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => {
                    setPrompt(sample);
                    void askAssistant(sample);
                  }}
                  className="rounded-full border border-border bg-porcelain px-3 py-1.5 text-xs font-medium text-obsidian hover:border-violet transition-colors cursor-pointer"
                >
                  <Sparkles className="inline h-3 w-3 text-violet mr-1" />
                  {sample}
                </button>
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait">
            {latestTurn && (
              <motion.div
                key={latestTurn.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25, ease: MOTION_EASE.out }}
                className="space-y-6"
              >
                <div className="rounded-3xl border border-border bg-pure p-6 sm:p-8 space-y-4">
                  {!latestTurn.configured && (
                    <div className="flex items-center gap-2 text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      AI LLM Key Not Configured — Showing Deterministic PostgreSQL Catalog
                      Matches
                    </div>
                  )}

                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 font-bold uppercase tracking-wider text-savings">
                      <ShieldCheck className="h-4 w-4" />
                      Catalog-Verified Answer
                    </span>
                    <span className="text-muted">{latestTurn.createdAt}</span>
                  </div>

                  <p className="text-sm leading-relaxed text-obsidian whitespace-pre-line">
                    {latestTurn.message}
                  </p>
                </div>

                {latestTurn.recommendations.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-sm font-bold uppercase tracking-wider text-muted">
                        Matched Hardware ({latestTurn.recommendations.length})
                      </h3>
                      {latestTurn.recommendations.length >= 2 && (
                        <Link
                          href={`/compare?products=${latestTurn.recommendations
                            .slice(0, 3)
                            .map((r) => r.slug)
                            .join(",")}`}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-violet hover:underline"
                        >
                          <GitCompareArrows className="h-3.5 w-3.5" />
                          Compare all matched side-by-side
                        </Link>
                      )}
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      {latestTurn.recommendations.map((rec, idx) => (
                        <motion.div
                          key={rec.slug}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.2,
                            delay: Math.min(idx * 0.05, 0.2),
                            ease: MOTION_EASE.out,
                          }}
                        >
                          <Link
                            href={`/products/${rec.slug}`}
                            className="flex h-full items-center justify-between gap-4 rounded-2xl border border-border bg-pure p-5 hover:border-violet transition-colors"
                          >
                            <div className="min-w-0">
                              <p className="text-[11px] font-bold uppercase tracking-wider text-violet">
                                {rec.brand} · {rec.category}
                              </p>
                              <p className="mt-1 font-display text-base font-bold text-obsidian truncate">
                                {rec.name}
                              </p>
                              <p className="text-xs text-muted truncate">{rec.variant}</p>
                            </div>
                            <div className="text-right shrink-0">
                              <p className="font-display text-lg font-extrabold text-savings">
                                {rec.lowestDisplayPrice}
                              </p>
                              {rec.lowestRetailer && (
                                <p className="text-[11px] text-muted inline-flex items-center gap-0.5">
                                  {rec.lowestRetailer}
                                  <ArrowUpRight className="h-3 w-3 text-violet" />
                                </p>
                              )}
                            </div>
                          </Link>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

export default function AssistantPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 py-16 text-center text-sm text-muted">
          Loading Dealo AI Studio...
        </div>
      }
    >
      <AssistantInner />
    </Suspense>
  );
}
