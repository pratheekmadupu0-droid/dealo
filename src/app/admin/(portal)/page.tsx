import React from "react";
import Link from "next/link";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { formatInr } from "@/lib/catalog/comparison";
import { ClicksBarChart } from "@/components/admin/DashboardCharts";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  if (!isDatabaseConfigured()) {
    return (
      <div className="rounded-3xl border border-border bg-pure p-8 space-y-2">
        <h1 className="font-display text-2xl font-bold text-obsidian">
          PostgreSQL Connection Required
        </h1>
        <p className="text-sm text-muted">
          Set <code className="font-mono">DATABASE_URL</code> and run migrations to view
          live catalog, click, transaction, and revenue analytics.
        </p>
      </div>
    );
  }

  const [
    totalProducts,
    publishedProducts,
    activeMerchants,
    visitorAgg,
    totalClicks,
    transactionsCount,
    confirmedRevenueAgg,
    estimatedRevenueAgg,
    clicksByRetailer,
    recentLogs,
  ] = await Promise.all([
    prisma.product.count(),
    prisma.product.count({ where: { status: "PUBLISHED" } }),
    prisma.retailer.count({ where: { isActive: true, isAuthorized: true } }),
    prisma.visitorMetric.aggregate({ _sum: { pageViews: true } }),
    prisma.outboundClick.count(),
    prisma.affiliateTransaction.count(),
    prisma.affiliateTransaction.aggregate({
      where: { status: { in: ["APPROVED", "PAID"] } },
      _sum: { commissionAmount: true },
    }),
    prisma.affiliateTransaction.aggregate({
      where: { status: "PENDING" },
      _sum: { commissionAmount: true },
    }),
    prisma.outboundClick.groupBy({
      by: ["retailerId"],
      _count: { id: true },
    }),
    prisma.adminAuditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
  ]);

  const retailers = await prisma.retailer.findMany({
    select: { id: true, name: true },
  });
  const retailerNames = new Map(retailers.map((r) => [r.id, r.name]));
  const chartData = clicksByRetailer.map((g) => ({
    label: retailerNames.get(g.retailerId) || "Retailer",
    clicks: g._count.id,
  }));

  const confirmedRevenue = Number(confirmedRevenueAgg._sum.commissionAmount ?? 0);
  const estimatedPending = Number(estimatedRevenueAgg._sum.commissionAmount ?? 0);

  const kpis = [
    { label: "Total Products", value: String(totalProducts) },
    { label: "Published Products", value: String(publishedProducts) },
    { label: "Authorized Merchants", value: String(activeMerchants) },
    { label: "Tracked Visitors", value: String(visitorAgg._sum.pageViews ?? 0) },
    { label: "Affiliate Clicks", value: String(totalClicks) },
    { label: "Reported Transactions", value: String(transactionsCount) },
    {
      label: "Confirmed Revenue",
      value: formatInr(confirmedRevenue),
      sub: `Estimated pending: ${formatInr(estimatedPending)}`,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-obsidian">
            Overview Dashboard
          </h1>
          <p className="text-xs text-muted">
            Live metrics sourced strictly from PostgreSQL operations tables.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/admin/products"
            className="rounded-xl bg-obsidian px-4 py-2 text-xs font-bold text-pure"
          >
            Manage Products
          </Link>
          <Link
            href="/admin/feeds"
            className="rounded-xl bg-violet px-4 py-2 text-xs font-bold text-pure hover:bg-violet/90"
          >
            Run Feed Import
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl border border-border bg-pure p-5 space-y-1"
          >
            <p className="text-xs font-semibold text-muted">{kpi.label}</p>
            <p className="font-display text-2xl font-extrabold text-obsidian">
              {kpi.value}
            </p>
            {kpi.sub && <p className="text-[11px] text-emerald font-medium">{kpi.sub}</p>}
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-3xl border border-border bg-pure p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-obsidian">
            Outbound Clicks by Retailer
          </h2>
          <ClicksBarChart data={chartData} />
        </div>

        <div className="lg:col-span-5 rounded-3xl border border-border bg-pure p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-obsidian">
              Recent Admin Activity
            </h2>
            <Link href="/admin/logs" className="text-xs font-semibold text-emerald">
              All logs →
            </Link>
          </div>
          {recentLogs.length === 0 ? (
            <p className="text-xs text-muted">No admin audit logs recorded yet.</p>
          ) : (
            <ul className="divide-y divide-border text-xs">
              {recentLogs.map((log) => (
                <li key={log.id} className="py-2.5">
                  <p className="font-semibold text-obsidian">{log.summary}</p>
                  <p className="text-[11px] text-muted">
                    {log.action} · {new Date(log.createdAt).toLocaleString("en-IN")}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
