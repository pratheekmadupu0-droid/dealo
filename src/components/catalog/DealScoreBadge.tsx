"use client";

import React, { useState } from "react";
import { Award, ChevronDown, ChevronUp } from "lucide-react";
import type { DealScoreResult } from "@/lib/catalog/dealscore";

export function DealScoreBadge({
  dealScore,
  compact = false,
}: {
  dealScore: DealScoreResult;
  compact?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);

  if (compact) {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
          dealScore.score !== null && dealScore.score >= 80
            ? "bg-savings/12 text-savings"
            : dealScore.score !== null
            ? "bg-violet/10 text-violet"
            : "bg-ivory text-muted"
        }`}
        title={dealScore.verdict}
      >
        <Award className="h-3 w-3" />
        {dealScore.score !== null ? `DealScore ${dealScore.score}/100` : "Data Pending"}
      </span>
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-ivory/70 p-4 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span
            className={`inline-flex h-10 w-10 items-center justify-center rounded-xl font-display text-sm font-extrabold ${
              dealScore.score !== null && dealScore.score >= 80
                ? "bg-savings text-pure"
                : dealScore.score !== null
                ? "bg-violet text-pure"
                : "bg-border text-muted"
            }`}
          >
            {dealScore.score !== null ? dealScore.score : "—"}
          </span>
          <div>
            <p className="text-xs font-bold text-navy">
              Dealo DealScore ({dealScore.confidence.replace(/_/g, " ")})
            </p>
            <p className="text-[11px] text-muted">{dealScore.verdict}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="inline-flex items-center gap-1 rounded-lg border border-border bg-pure px-2.5 py-1 text-[11px] font-semibold text-navy hover:border-violet cursor-pointer"
        >
          Breakdown
          {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>
      </div>

      {expanded && (
        <div className="space-y-2 border-t border-border pt-3 text-xs">
          {dealScore.factors.map((f) => (
            <div key={f.key} className="space-y-1">
              <div className="flex justify-between font-semibold text-navy">
                <span>
                  {f.label} ({f.weightPct}% weight)
                </span>
                <span>
                  {f.scoreOutOf100 !== null ? `${f.scoreOutOf100}/100` : "Insufficient data"}
                </span>
              </div>
              <p className="text-[11px] text-muted">{f.explanation}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
