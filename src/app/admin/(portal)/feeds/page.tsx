"use client";

import React, { useEffect, useState } from "react";

interface RetailerOption {
  id: string;
  name: string;
}

interface ImportJobRow {
  id: string;
  name: string;
  sourceType: string;
  status: string;
  totalRows: number;
  createdCount: number;
  updatedCount: number;
  skippedCount: number;
  failedCount: number;
  createdAt: string;
  retailer: { name: string } | null;
}

const SAMPLE_CSV = `external_id,title,brand,category,model,gtin,variant,storage,ram,price,mrp,shipping,stock,url,image
DEMO-CSV-01,Sony WF-1000XM5 Wireless Earbuds,Sony,audio,WF1000XM5,4548736143463,Black,,,21990,24990,0,IN_STOCK,https://www.amazon.in/dp/B0C33XXS56,/images/products/headphones-anc.svg`;

export default function AdminFeedsPage() {
  const [retailers, setRetailers] = useState<RetailerOption[]>([]);
  const [jobs, setJobs] = useState<ImportJobRow[]>([]);
  const [sourceType, setSourceType] = useState<
    "CSV_FEED" | "XML_FEED" | "MANUAL_JSON"
  >("CSV_FEED");
  const [retailerId, setRetailerId] = useState("");
  const [jobName, setJobName] = useState("Authorized Catalog Batch");
  const [payloadText, setPayloadText] = useState(SAMPLE_CSV);
  const [publishNew, setPublishNew] = useState(false);
  const [output, setOutput] = useState<Record<string, unknown> | null>(null);

  async function load() {
    const [fRes, rRes] = await Promise.all([
      fetch("/api/admin/feeds"),
      fetch("/api/admin/retailers"),
    ]);
    if (fRes.ok) {
      const fj = await fRes.json();
      setJobs(fj.jobs || []);
    }
    if (rRes.ok) {
      const rj = await rRes.json();
      setRetailers(rj.retailers || []);
      if (rj.retailers?.[0]?.id) {
        setRetailerId((prev) => prev || rj.retailers[0].id);
      }
    }
  }

  useEffect(() => {
    let active = true;
    Promise.all([fetch("/api/admin/feeds"), fetch("/api/admin/retailers")]).then(
      async ([fRes, rRes]) => {
        if (!active) return;
        if (fRes.ok) {
          const fj = await fRes.json();
          setJobs(fj.jobs || []);
        }
        if (rRes.ok) {
          const rj = await rRes.json();
          setRetailers(rj.retailers || []);
          if (rj.retailers?.[0]?.id) {
            setRetailerId((prev) => prev || rj.retailers[0].id);
          }
        }
      }
    );
    return () => {
      active = false;
    };
  }, []);

  async function runFeed(mode: "PREVIEW" | "EXECUTE") {
    setOutput(null);
    const res = await fetch("/api/admin/feeds", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode,
        name: jobName,
        sourceType,
        retailerId,
        payloadText,
        publishNewProducts: publishNew,
      }),
    });
    const json = await res.json();
    setOutput(json);
    if (mode === "EXECUTE" && res.ok) {
      await load();
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-obsidian">
          Data Feed Manager
        </h1>
        <p className="text-xs text-muted">
          Preview and execute normalized CSV, XML, and API product imports with exact
          variant deduplication.
        </p>
      </div>

      <div className="rounded-3xl border border-border bg-pure p-6 space-y-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <input
            value={jobName}
            onChange={(e) => setJobName(e.target.value)}
            placeholder="Import Job Name"
            className="rounded-xl border border-border bg-ivory/60 px-3 py-2 text-xs"
          />
          <select
            value={sourceType}
            onChange={(e) =>
              setSourceType(e.target.value as "CSV_FEED" | "XML_FEED" | "MANUAL_JSON")
            }
            className="rounded-xl border border-border bg-ivory/60 px-3 py-2 text-xs"
          >
            <option value="CSV_FEED">CSV Feed Adapter</option>
            <option value="XML_FEED">XML Feed Adapter (XXE Protected)</option>
            <option value="MANUAL_JSON">JSON / API Normalized Batch</option>
          </select>
          <select
            value={retailerId}
            onChange={(e) => setRetailerId(e.target.value)}
            className="rounded-xl border border-border bg-ivory/60 px-3 py-2 text-xs"
          >
            {retailers.map((r) => (
              <option key={r.id} value={r.id}>
                Retailer: {r.name}
              </option>
            ))}
          </select>
        </div>

        <textarea
          rows={6}
          value={payloadText}
          onChange={(e) => setPayloadText(e.target.value)}
          className="w-full rounded-2xl border border-border bg-ivory/60 p-3 font-mono text-xs"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-obsidian">
            <input
              type="checkbox"
              checked={publishNew}
              onChange={(e) => setPublishNew(e.target.checked)}
            />
            Auto-publish newly created products (otherwise saved as Draft)
          </label>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => runFeed("PREVIEW")}
              className="rounded-xl border border-border px-4 py-2 text-xs font-bold text-obsidian hover:border-obsidian cursor-pointer"
            >
              Preview Import
            </button>
            <button
              type="button"
              onClick={() => runFeed("EXECUTE")}
              className="rounded-xl bg-violet px-5 py-2 text-xs font-bold text-pure hover:bg-violet/90 cursor-pointer"
            >
              Execute Bulk Import
            </button>
          </div>
        </div>

        {output && (
          <pre className="overflow-x-auto rounded-2xl bg-obsidian p-4 text-[11px] text-lavender">
            {JSON.stringify(output, null, 2)}
          </pre>
        )}
      </div>

      <div className="overflow-x-auto rounded-3xl border border-border bg-pure">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-border bg-ivory/50 uppercase text-muted font-bold">
            <tr>
              <th className="p-4">Job</th>
              <th className="p-4">Source / Retailer</th>
              <th className="p-4">Status</th>
              <th className="p-4">Counts (C / U / S / F)</th>
              <th className="p-4">Created</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {jobs.map((j) => (
              <tr key={j.id}>
                <td className="p-4 font-bold text-obsidian">{j.name}</td>
                <td className="p-4">
                  {j.sourceType} · {j.retailer?.name || "—"}
                </td>
                <td className="p-4 font-mono">{j.status}</td>
                <td className="p-4 font-mono">
                  {j.createdCount} / {j.updatedCount} / {j.skippedCount} / {j.failedCount}
                </td>
                <td className="p-4 text-muted">
                  {new Date(j.createdAt).toLocaleString("en-IN")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
