"use client";

import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

export function ClicksBarChart({
  data,
}: {
  data: Array<{ label: string; clicks: number }>;
}) {
  if (data.length === 0) {
    return (
      <div className="flex h-56 items-center justify-center rounded-2xl border border-border bg-ivory/40 text-xs text-muted">
        No outbound clicks recorded yet.
      </div>
    );
  }

  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E4E4DC" />
          <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#4A5560" }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#4A5560" }} />
          <Tooltip
            contentStyle={{
              backgroundColor: "#101820",
              border: "none",
              borderRadius: "10px",
              color: "#F5F5F0",
              fontSize: "12px",
            }}
          />
          <Bar dataKey="clicks" fill="#167D55" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
