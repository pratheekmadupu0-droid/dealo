import React from "react";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminClicksPage() {
  if (!isDatabaseConfigured()) {
    return (
      <div className="rounded-3xl border border-border bg-pure p-8 text-sm text-muted">
        PostgreSQL connection required for outbound click analytics.
      </div>
    );
  }

  const [recentClicks, byRetailer, byProduct] = await Promise.all([
    prisma.outboundClick.findMany({
      include: {
        retailer: { select: { name: true } },
        product: { select: { name: true } },
      },
      orderBy: { clickedAt: "desc" },
      take: 40,
    }),
    prisma.outboundClick.groupBy({
      by: ["retailerId"],
      _count: { id: true },
    }),
    prisma.outboundClick.groupBy({
      by: ["productId"],
      _count: { id: true },
    }),
  ]);

  const [retailers, products] = await Promise.all([
    prisma.retailer.findMany({ select: { id: true, name: true } }),
    prisma.product.findMany({ select: { id: true, name: true } }),
  ]);

  const rMap = new Map(retailers.map((r) => [r.id, r.name]));
  const pMap = new Map(products.map((p) => [p.id, p.name]));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-obsidian">
          Click Analytics
        </h1>
        <p className="text-xs text-muted">
          Track outbound merchant redirects, popular products, and affiliate monetization
          coverage.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-3xl border border-border bg-pure p-6 space-y-3">
          <h2 className="font-display text-base font-bold text-obsidian">
            Clicks by Retailer
          </h2>
          {byRetailer.length === 0 ? (
            <p className="text-xs text-muted">No outbound clicks logged yet.</p>
          ) : (
            <ul className="divide-y divide-border text-xs">
              {byRetailer.map((row) => (
                <li key={row.retailerId} className="py-2 flex justify-between">
                  <span className="font-semibold text-obsidian">
                    {rMap.get(row.retailerId) || row.retailerId}
                  </span>
                  <span className="font-mono font-bold">{row._count.id}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-3xl border border-border bg-pure p-6 space-y-3">
          <h2 className="font-display text-base font-bold text-obsidian">
            Top Clicked Products
          </h2>
          {byProduct.length === 0 ? (
            <p className="text-xs text-muted">No product click data yet.</p>
          ) : (
            <ul className="divide-y divide-border text-xs">
              {byProduct.map((row, idx) => (
                <li key={row.productId || idx} className="py-2 flex justify-between">
                  <span className="font-semibold text-obsidian">
                    {(row.productId && pMap.get(row.productId)) || "Direct Offer"}
                  </span>
                  <span className="font-mono font-bold">{row._count.id}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="overflow-x-auto rounded-3xl border border-border bg-pure">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-border bg-ivory/50 uppercase text-muted font-bold">
            <tr>
              <th className="p-4">Timestamp</th>
              <th className="p-4">Product</th>
              <th className="p-4">Retailer</th>
              <th className="p-4">Monetized</th>
              <th className="p-4">Traffic Source</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {recentClicks.map((c) => (
              <tr key={c.id}>
                <td className="p-4 text-muted">
                  {new Date(c.clickedAt).toLocaleString("en-IN")}
                </td>
                <td className="p-4 font-semibold">{c.product?.name || "—"}</td>
                <td className="p-4">{c.retailer.name}</td>
                <td className="p-4">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      c.wasMonetized ? "bg-emerald/15 text-emerald" : "bg-ivory text-muted"
                    }`}
                  >
                    {c.wasMonetized ? "Affiliated" : "Normal Link"}
                  </span>
                </td>
                <td className="p-4 font-mono text-[11px] truncate max-w-[200px]">
                  {c.trafficSource || "Direct"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
