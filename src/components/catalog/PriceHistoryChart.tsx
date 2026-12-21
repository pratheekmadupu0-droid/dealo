"use client";

import React, { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { formatInr } from "@/lib/catalog/comparison";

export interface PriceHistoryPoint {
  date: string;
  retailerName: string;
  price: number;
  totalCost: number;
}

export function PriceHistoryChart({ points }: { points: PriceHistoryPoint[] }) {
  const [range, setRange] = useState<"7D" | "30D" | "ALL">("30D");

  const { chartData, currentPrice, lowestRecorded } = useMemo(() => {
    const byDate = new Map<string, { date: string; totalCost: number; retailerName: string }>();
    for (const pt of points) {
      const existing = byDate.get(pt.date);
      if (!existing || pt.totalCost < existing.totalCost) {
        byDate.set(pt.date, {
          date: pt.date,
          totalCost: pt.totalCost,
          retailerName: pt.retailerName,
        });
      }
    }

    const sorted = Array.from(byDate.values()).sort((a, b) =>
      a.date.localeCompare(b.date)
    );

    const sliced =
      range === "7D"
        ? sorted.slice(-7)
        : range === "30D"
        ? sorted.slice(-30)
        : sorted;

    const current = sliced[sliced.length - 1]?.totalCost ?? null;
    const lowest =
      sorted.length > 0 ? Math.min(...sorted.map((s) => s.totalCost)) : null;

    return {
      chartData: sliced,
      currentPrice: current,
      lowestRecorded: lowest,
    };
  }, [points, range]);

  if (points.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-porcelain p-8 text-center text-sm text-muted">
        Authorized price history for this variant will populate once scheduled sync runs
        record observations.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-5 text-xs">
          <div>
            <span className="text-muted">Latest Observation: </span>
            <strong className="text-obsidian">
              {currentPrice !== null ? formatInr(currentPrice) : "—"}
            </strong>
          </div>
          <div>
            <span className="text-muted">Lowest Recorded: </span>
            <strong className="text-savings">
              {lowestRecorded !== null ? formatInr(lowestRecorded) : "—"}
            </strong>
          </div>
        </div>

        <div className="inline-flex rounded-xl border border-border bg-porcelain p-1 text-[11px] font-bold">
          {(["7D", "30D", "ALL"] as const).map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setRange(opt)}
              className={`rounded-lg px-2.5 py-1 transition-colors cursor-pointer ${
                range === opt
                  ? "bg-violet text-pure"
                  : "text-muted hover:text-obsidian"
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      <div className="h-60 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 16, left: 8, bottom: 4 }}>
            <defs>
              <linearGradient id="dealoPriceFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6500FF" stopOpacity={0.18} />
                <stop offset="95%" stopColor="#6500FF" stopOpacity={0.01} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 11, fill: "#667085" }}
              tickLine={false}
              axisLine={{ stroke: "#E5E7EB" }}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "#667085" }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(val) => `₹${Math.round(Number(val) / 1000)}k`}
              domain={["auto", "auto"]}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#080811",
                border: "1px solid rgba(194,167,255,0.25)",
                borderRadius: "12px",
                color: "#F7F7FA",
                fontSize: "12px",
              }}
              formatter={(val) => [formatInr(Number(val)), "Recorded Price"]}
            />
            <Area
              type="monotone"
              dataKey="totalCost"
              stroke="#6500FF"
              strokeWidth={2.4}
              fill="url(#dealoPriceFill)"
              isAnimationActive={true}
              animationDuration={650}
              dot={{ r: 3, fill: "#080811", stroke: "#C2A7FF", strokeWidth: 2 }}
              activeDot={{ r: 5, fill: "#16A34A", stroke: "#FFFFFF", strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
