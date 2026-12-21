"use client";

import React, { useEffect, useState } from "react";

interface SeoEntry {
  id: string;
  path: string;
  title: string;
  description: string;
  canonicalUrl: string | null;
  noIndex: boolean;
}

export default function AdminSeoPage() {
  const [entries, setEntries] = useState<SeoEntry[]>([]);
  const [form, setForm] = useState({
    path: "/",
    title: "",
    description: "",
    canonicalUrl: "",
    noIndex: false,
  });
  const [msg, setMsg] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/admin/seo");
    if (res.ok) {
      const json = await res.json();
      setEntries(json.entries || []);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/seo").then(async (res) => {
      if (!active || !res.ok) return;
      const json = await res.json();
      setEntries(json.entries || []);
    });
    return () => {
      active = false;
    };
  }, []);

  async function saveSeo(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const res = await fetch("/api/admin/seo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const json = await res.json();
    if (res.ok) {
      setMsg(`Saved SEO metadata for ${json.entry.path}`);
      await load();
    } else {
      setMsg(json.error || "Failed to update SEO metadata.");
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-obsidian">
            SEO Manager
          </h1>
          <p className="text-xs text-muted">
            Configure canonical URLs, route meta tags, and inspect generated XML sitemap.
          </p>
        </div>
        <a
          href="/sitemap.xml"
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-xl border border-border bg-pure px-4 py-2 text-xs font-bold text-obsidian hover:border-obsidian"
        >
          Inspect /sitemap.xml
        </a>
      </div>

      <form
        onSubmit={saveSeo}
        className="rounded-3xl border border-border bg-pure p-6 space-y-4"
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            required
            placeholder="Route path (e.g. /deals)"
            value={form.path}
            onChange={(e) => setForm({ ...form, path: e.target.value })}
            className="rounded-xl border border-border bg-ivory/60 px-3 py-2 text-xs font-mono"
          />
          <input
            required
            placeholder="SEO Page Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="rounded-xl border border-border bg-ivory/60 px-3 py-2 text-xs"
          />
        </div>
        <input
          required
          placeholder="Meta Description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full rounded-xl border border-border bg-ivory/60 px-3 py-2 text-xs"
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={form.noIndex}
              onChange={(e) => setForm({ ...form, noIndex: e.target.checked })}
            />
            Set noindex for this route
          </label>
          <button
            type="submit"
            className="rounded-xl bg-obsidian px-5 py-2 text-xs font-bold text-pure cursor-pointer"
          >
            Save SEO Rule
          </button>
        </div>
        {msg && <p className="text-xs font-semibold text-emerald">{msg}</p>}
      </form>

      <div className="rounded-3xl border border-border bg-pure divide-y divide-border">
        {entries.map((e) => (
          <div key={e.id} className="p-4 text-xs flex justify-between gap-4">
            <div>
              <p className="font-mono font-bold text-emerald">{e.path}</p>
              <p className="font-bold text-obsidian mt-0.5">{e.title}</p>
              <p className="text-muted">{e.description}</p>
            </div>
            <span className="font-mono text-[11px] shrink-0">
              {e.noIndex ? "noindex" : "index"}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
