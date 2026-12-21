import React from "react";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminLogsPage() {
  if (!isDatabaseConfigured()) {
    return (
      <div className="rounded-3xl border border-border bg-pure p-8 text-sm text-muted">
        PostgreSQL connection required for audit and failure logs.
      </div>
    );
  }

  const [auditLogs, failedJobs] = await Promise.all([
    prisma.adminAuditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 60,
    }),
    prisma.importJob.findMany({
      where: { status: { in: ["FAILED", "PARTIAL"] } },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-obsidian">
          System &amp; Audit Logs
        </h1>
        <p className="text-xs text-muted">
          Sanitized administrative audit trail and feed integration diagnostics. Secrets
          are never stored or displayed.
        </p>
      </div>

      {failedJobs.length > 0 && (
        <div className="rounded-3xl border border-amber-200 bg-amber-50 p-6 space-y-3">
          <h2 className="font-display text-base font-bold text-amber-900">
            Recent Integration / Import Failures
          </h2>
          <ul className="divide-y divide-amber-200 text-xs">
            {failedJobs.map((j) => (
              <li key={j.id} className="py-2 flex justify-between">
                <span>
                  <strong>{j.name}</strong> ({j.sourceType}) — Failed: {j.failedCount},
                  Retries: {j.retryCount}
                </span>
                <span className="font-mono">{j.status}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="overflow-x-auto rounded-3xl border border-border bg-pure">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-border bg-ivory/50 uppercase text-muted font-bold">
            <tr>
              <th className="p-4">Timestamp</th>
              <th className="p-4">Action</th>
              <th className="p-4">Entity</th>
              <th className="p-4">Summary</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {auditLogs.map((log) => (
              <tr key={log.id}>
                <td className="p-4 text-muted">
                  {new Date(log.createdAt).toLocaleString("en-IN")}
                </td>
                <td className="p-4 font-mono font-bold text-emerald">{log.action}</td>
                <td className="p-4">{log.entityType}</td>
                <td className="p-4">{log.summary}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
