"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, AlertCircle, Link2 } from "lucide-react";

interface CredentialCheck {
  networkType: string;
  configured: boolean;
  websiteApproved: boolean;
  missingEnvVars: string[];
  summary: string;
}

interface ProgramRow {
  id: string;
  name: string;
  networkType: string;
  isEnabled: boolean;
  isWebsiteApproved: boolean;
  credentialStatus: string;
}

interface CampaignRow {
  id: string;
  name: string;
  externalCampaign: string;
  approvalStatus: string;
  isActive: boolean;
  program: { name: string };
  retailer: { name: string } | null;
}

interface RetailerOption {
  id: string;
  name: string;
}

export default function AdminAffiliatesPage() {
  const [checks, setChecks] = useState<CredentialCheck[]>([]);
  const [programs, setPrograms] = useState<ProgramRow[]>([]);
  const [campaigns, setCampaigns] = useState<CampaignRow[]>([]);
  const [retailers, setRetailers] = useState<RetailerOption[]>([]);
  const [testRetailerId, setTestRetailerId] = useState("");
  const [testUrl, setTestUrl] = useState("https://www.amazon.in/dp/B0DGJ7R9YQ");
  const [testResult, setTestResult] = useState<Record<string, unknown> | null>(null);

  async function load() {
    const [affRes, retRes] = await Promise.all([
      fetch("/api/admin/affiliates"),
      fetch("/api/admin/retailers"),
    ]);
    if (affRes.ok) {
      const j = await affRes.json();
      setChecks(j.credentialChecks || []);
      setPrograms(j.programs || []);
      setCampaigns(j.campaigns || []);
    }
    if (retRes.ok) {
      const rj = await retRes.json();
      setRetailers(rj.retailers || []);
      if (rj.retailers?.[0]?.id) {
        setTestRetailerId((prev) => prev || rj.retailers[0].id);
      }
    }
  }

  useEffect(() => {
    let active = true;
    Promise.all([fetch("/api/admin/affiliates"), fetch("/api/admin/retailers")]).then(
      async ([affRes, retRes]) => {
        if (!active) return;
        if (affRes.ok) {
          const j = await affRes.json();
          setChecks(j.credentialChecks || []);
          setPrograms(j.programs || []);
          setCampaigns(j.campaigns || []);
        }
        if (retRes.ok) {
          const rj = await retRes.json();
          setRetailers(rj.retailers || []);
          if (rj.retailers?.[0]?.id) {
            setTestRetailerId((prev) => prev || rj.retailers[0].id);
          }
        }
      }
    );
    return () => {
      active = false;
    };
  }, []);

  async function toggleProgram(p: ProgramRow, field: "isEnabled" | "isWebsiteApproved") {
    await fetch("/api/admin/affiliates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "UPDATE_PROGRAM",
        programId: p.id,
        isEnabled: field === "isEnabled" ? !p.isEnabled : p.isEnabled,
        isWebsiteApproved:
          field === "isWebsiteApproved" ? !p.isWebsiteApproved : p.isWebsiteApproved,
      }),
    });
    await load();
  }

  async function runTestLink(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/affiliates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "TEST_LINK",
        retailerId: testRetailerId,
        destinationUrl: testUrl,
      }),
    });
    const json = await res.json();
    setTestResult(json.result || json);
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-obsidian">
          Affiliate Center
        </h1>
        <p className="text-xs text-muted">
          Server-side credential validation, website approvals, campaign controls, and
          conflict-free link testing.
        </p>
      </div>

      {/* Server-side Env Credential Checks */}
      <div className="grid gap-4 md:grid-cols-3">
        {checks.map((c) => (
          <div
            key={c.networkType}
            className="rounded-2xl border border-border bg-pure p-5 space-y-2"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-obsidian">
                {c.networkType}
              </span>
              {c.configured ? (
                <CheckCircle2 className="h-4 w-4 text-emerald" />
              ) : (
                <AlertCircle className="h-4 w-4 text-amber-600" />
              )}
            </div>
            <p className="text-xs text-muted">{c.summary}</p>
            {c.missingEnvVars.length > 0 && (
              <p className="font-mono text-[10px] text-obsidian/70">
                Env required: {c.missingEnvVars.join(", ")}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Programs */}
      <div className="rounded-3xl border border-border bg-pure overflow-hidden">
        <div className="border-b border-border px-6 py-4">
          <h2 className="font-display text-base font-bold text-obsidian">
            Configured Affiliate Programs
          </h2>
        </div>
        <table className="w-full text-left text-xs">
          <thead className="border-b border-border bg-ivory/40 uppercase text-muted font-bold">
            <tr>
              <th className="p-4">Program</th>
              <th className="p-4">Network</th>
              <th className="p-4">Enabled</th>
              <th className="p-4">Website Approved</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {programs.map((p) => (
              <tr key={p.id}>
                <td className="p-4 font-bold text-obsidian">{p.name}</td>
                <td className="p-4 font-mono text-[11px]">{p.networkType}</td>
                <td className="p-4">
                  <button
                    type="button"
                    onClick={() => toggleProgram(p, "isEnabled")}
                    className={`rounded-full px-3 py-1 text-[11px] font-bold cursor-pointer ${
                      p.isEnabled ? "bg-emerald/15 text-emerald" : "bg-ivory text-muted"
                    }`}
                  >
                    {p.isEnabled ? "Enabled" : "Disabled"}
                  </button>
                </td>
                <td className="p-4">
                  <button
                    type="button"
                    onClick={() => toggleProgram(p, "isWebsiteApproved")}
                    className={`rounded-full px-3 py-1 text-[11px] font-bold cursor-pointer ${
                      p.isWebsiteApproved
                        ? "bg-savings text-pure"
                        : "bg-porcelain text-muted"
                    }`}
                  >
                    {p.isWebsiteApproved ? "Approved" : "Pending Approval"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Link Resolution Tester */}
      <form
        onSubmit={runTestLink}
        className="rounded-3xl border border-border bg-pure p-6 space-y-4"
      >
        <h2 className="font-display text-base font-bold text-obsidian flex items-center gap-2">
          <Link2 className="h-4 w-4 text-emerald" />
          Test Affiliate Link Resolution
        </h2>
        <div className="grid gap-3 sm:grid-cols-4">
          <select
            value={testRetailerId}
            onChange={(e) => setTestRetailerId(e.target.value)}
            className="rounded-xl border border-border bg-ivory/60 px-3 py-2 text-xs"
          >
            {retailers.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
          <input
            type="url"
            required
            value={testUrl}
            onChange={(e) => setTestUrl(e.target.value)}
            className="sm:col-span-2 rounded-xl border border-border bg-ivory/60 px-3 py-2 text-xs font-mono"
          />
          <button
            type="submit"
            className="rounded-xl bg-obsidian px-4 py-2 text-xs font-bold text-pure cursor-pointer"
          >
            Resolve Link
          </button>
        </div>

        {testResult && (
          <pre className="overflow-x-auto rounded-2xl bg-obsidian p-4 text-[11px] text-lavender">
            {JSON.stringify(testResult, null, 2)}
          </pre>
        )}
      </form>

      {/* Campaigns */}
      <div className="rounded-3xl border border-border bg-pure p-6 space-y-3">
        <h2 className="font-display text-base font-bold text-obsidian">
          Merchant Campaigns ({campaigns.length})
        </h2>
        {campaigns.length === 0 ? (
          <p className="text-xs text-muted">
            No active affiliate campaigns configured yet. Unapproved campaigns serve normal
            non-monetized retailer links.
          </p>
        ) : (
          <ul className="divide-y divide-border text-xs">
            {campaigns.map((c) => (
              <li key={c.id} className="py-3 flex justify-between">
                <div>
                  <p className="font-bold text-obsidian">{c.name}</p>
                  <p className="text-muted">
                    {c.program.name} · {c.retailer?.name || "All"}
                  </p>
                </div>
                <span className="font-mono text-[11px]">{c.approvalStatus}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
