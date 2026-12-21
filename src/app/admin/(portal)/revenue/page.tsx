import React from "react";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { formatInr } from "@/lib/catalog/comparison";

export const dynamic = "force-dynamic";

export default async function AdminRevenuePage() {
  if (!isDatabaseConfigured()) {
    return (
      <div className="rounded-3xl border border-border bg-pure p-8 text-sm text-muted">
        PostgreSQL connection required for affiliate transaction and payout reports.
      </div>
    );
  }

  const [txRows, payoutRows] = await Promise.all([
    prisma.affiliateTransaction.findMany({
      include: {
        program: { select: { name: true } },
        retailer: { select: { name: true } },
      },
      orderBy: { occurredAt: "desc" },
      take: 50,
    }),
    prisma.commissionPayout.findMany({
      include: { program: { select: { name: true } } },
      orderBy: { periodEnd: "desc" },
      take: 25,
    }),
  ]);

  const sumByStatus = (status: string) =>
    txRows
      .filter((t) => t.status === status)
      .reduce((acc, t) => acc + Number(t.commissionAmount), 0);

  const actualPaidTotal = payoutRows
    .filter((p) => p.status === "PAID")
    .reduce((acc, p) => acc + Number(p.amount), 0);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-obsidian">
          Revenue Dashboard
        </h1>
        <p className="text-xs text-muted">
          Distinguishes estimated/pending affiliate reports from confirmed approved and
          actually settled payouts.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-border bg-pure p-5">
          <p className="text-xs font-semibold text-muted">Pending (Estimated)</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-amber-700">
            {formatInr(sumByStatus("PENDING"))}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-pure p-5">
          <p className="text-xs font-semibold text-muted">Approved Commissions</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-emerald">
            {formatInr(sumByStatus("APPROVED"))}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-pure p-5">
          <p className="text-xs font-semibold text-muted">Rejected / Cancelled</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-obsidian">
            {formatInr(sumByStatus("REJECTED"))}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-obsidian p-5 text-porcelain">
          <p className="text-xs font-semibold text-lavender">Actual Paid Payouts</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-pure">
            {formatInr(actualPaidTotal)}
          </p>
        </div>
      </div>

      <div className="rounded-3xl border border-border bg-pure overflow-hidden">
        <div className="border-b border-border px-6 py-4">
          <h2 className="font-display text-base font-bold text-obsidian">
            Reported Network Transactions
          </h2>
        </div>
        <table className="w-full text-left text-xs">
          <thead className="border-b border-border bg-ivory/50 uppercase text-muted font-bold">
            <tr>
              <th className="p-4">External TX</th>
              <th className="p-4">Program / Retailer</th>
              <th className="p-4">Order Amount</th>
              <th className="p-4">Commission</th>
              <th className="p-4">Classification</th>
              <th className="p-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {txRows.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-6 text-center text-muted">
                  No affiliate network transactions reported yet.
                </td>
              </tr>
            ) : (
              txRows.map((tx) => (
                <tr key={tx.id}>
                  <td className="p-4 font-mono">{tx.externalTxId}</td>
                  <td className="p-4">
                    {tx.program.name} · {tx.retailer?.name || "—"}
                  </td>
                  <td className="p-4">{formatInr(Number(tx.orderAmount))}</td>
                  <td className="p-4 font-bold">
                    {formatInr(Number(tx.commissionAmount))}
                  </td>
                  <td className="p-4">
                    {tx.isEstimated ? "Estimated Report" : "Confirmed Settlement"}
                  </td>
                  <td className="p-4 font-mono">{tx.status}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
