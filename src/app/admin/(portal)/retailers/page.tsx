"use client";

import React, { useEffect, useState } from "react";

interface RetailerRow {
  id: string;
  name: string;
  slug: string;
  domain: string;
  allowedDomains: string[];
  websiteUrl: string;
  isActive: boolean;
  isAuthorized: boolean;
  _count: { offers: number; campaigns: number; outboundClicks: number };
}

export default function AdminRetailersPage() {
  const [retailers, setRetailers] = useState<RetailerRow[]>([]);
  const [form, setForm] = useState({
    name: "",
    slug: "",
    domain: "",
    websiteUrl: "https://",
    allowedDomainsText: "",
  });
  const [msg, setMsg] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/admin/retailers");
    if (res.ok) {
      const json = await res.json();
      setRetailers(json.retailers || []);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/retailers").then(async (res) => {
      if (!active || !res.ok) return;
      const json = await res.json();
      setRetailers(json.retailers || []);
    });
    return () => {
      active = false;
    };
  }, []);

  async function createRetailer(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const allowedDomains = form.allowedDomainsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const res = await fetch("/api/admin/retailers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.name,
        slug: form.slug,
        domain: form.domain,
        websiteUrl: form.websiteUrl,
        allowedDomains: allowedDomains.length > 0 ? allowedDomains : [form.domain],
      }),
    });
    const json = await res.json();
    if (res.ok) {
      setMsg(`Added authorized retailer "${json.retailer.name}".`);
      setForm({ name: "", slug: "", domain: "", websiteUrl: "https://", allowedDomainsText: "" });
      await load();
    } else {
      setMsg(json.error || "Could not add retailer.");
    }
  }

  async function toggleActive(r: RetailerRow) {
    await fetch("/api/admin/retailers", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: r.id, isActive: !r.isActive }),
    });
    await load();
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-obsidian">
          Retailer Manager
        </h1>
        <p className="text-xs text-muted">
          Manage authorized Indian merchants and strict redirect domain allowlists.
        </p>
      </div>

      <form
        onSubmit={createRetailer}
        className="rounded-3xl border border-border bg-pure p-6 space-y-4"
      >
        <div className="grid gap-3 sm:grid-cols-5">
          <input
            required
            placeholder="Retailer Name"
            value={form.name}
            onChange={(e) =>
              setForm({
                ...form,
                name: e.target.value,
                slug: e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
              })
            }
            className="rounded-xl border border-border bg-ivory/60 px-3 py-2 text-xs"
          />
          <input
            required
            placeholder="Slug"
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: e.target.value })}
            className="rounded-xl border border-border bg-ivory/60 px-3 py-2 text-xs font-mono"
          />
          <input
            required
            placeholder="Primary Domain (e.g. croma.com)"
            value={form.domain}
            onChange={(e) => setForm({ ...form, domain: e.target.value })}
            className="rounded-xl border border-border bg-ivory/60 px-3 py-2 text-xs font-mono"
          />
          <input
            required
            placeholder="https://www.croma.com"
            value={form.websiteUrl}
            onChange={(e) => setForm({ ...form, websiteUrl: e.target.value })}
            className="rounded-xl border border-border bg-ivory/60 px-3 py-2 text-xs"
          />
          <input
            placeholder="Allowed domains (comma-sep)"
            value={form.allowedDomainsText}
            onChange={(e) => setForm({ ...form, allowedDomainsText: e.target.value })}
            className="rounded-xl border border-border bg-ivory/60 px-3 py-2 text-xs"
          />
        </div>
        {msg && <p className="text-xs font-semibold text-emerald">{msg}</p>}
        <button
          type="submit"
          className="rounded-xl bg-obsidian px-5 py-2 text-xs font-bold text-pure cursor-pointer"
        >
          Add Retailer
        </button>
      </form>

      <div className="overflow-x-auto rounded-3xl border border-border bg-pure">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-border bg-ivory/50 uppercase text-muted font-bold">
            <tr>
              <th className="p-4">Retailer</th>
              <th className="p-4">Allowed Domains</th>
              <th className="p-4">Offers</th>
              <th className="p-4">Clicks</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {retailers.map((r) => (
              <tr key={r.id}>
                <td className="p-4">
                  <p className="font-bold text-obsidian">{r.name}</p>
                  <p className="text-[11px] text-muted">{r.websiteUrl}</p>
                </td>
                <td className="p-4 font-mono text-[11px]">
                  {r.allowedDomains.join(", ")}
                </td>
                <td className="p-4">{r._count.offers}</td>
                <td className="p-4">{r._count.outboundClicks}</td>
                <td className="p-4">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      r.isActive ? "bg-emerald/15 text-emerald" : "bg-ivory text-muted"
                    }`}
                  >
                    {r.isActive ? "Active" : "Paused"}
                  </span>
                </td>
                <td className="p-4 text-right">
                  <button
                    type="button"
                    onClick={() => toggleActive(r)}
                    className="rounded-lg border border-border px-3 py-1 font-semibold hover:border-obsidian cursor-pointer"
                  >
                    {r.isActive ? "Pause" : "Activate"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
