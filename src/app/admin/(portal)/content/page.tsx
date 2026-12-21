"use client";

import React, { useEffect, useState } from "react";

interface GuideRow {
  id: string;
  title: string;
  slug: string;
  status: string;
  readMinutes: number;
}

interface SectionRow {
  id: string;
  title: string;
  slug: string;
  sectionType: string;
  status: string;
}

export default function AdminContentPage() {
  const [guides, setGuides] = useState<GuideRow[]>([]);
  const [sections, setSections] = useState<SectionRow[]>([]);
  const [form, setForm] = useState({
    title: "",
    slug: "",
    excerpt: "",
    content: "",
    readMinutes: 5,
  });
  const [msg, setMsg] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/admin/content");
    if (res.ok) {
      const json = await res.json();
      setGuides(json.guides || []);
      setSections(json.sections || []);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/content").then(async (res) => {
      if (!active || !res.ok) return;
      const json = await res.json();
      setGuides(json.guides || []);
      setSections(json.sections || []);
    });
    return () => {
      active = false;
    };
  }, []);

  async function saveGuide(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "GUIDE", ...form, status: "PUBLISHED" }),
    });
    const json = await res.json();
    if (res.ok) {
      setMsg(`Published buying guide "${json.guide.title}".`);
      setForm({ title: "", slug: "", excerpt: "", content: "", readMinutes: 5 });
      await load();
    } else {
      setMsg(json.error || "Failed to save guide.");
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-obsidian">
          Content Manager
        </h1>
        <p className="text-xs text-muted">
          Publish editorial buying guides and manage homepage curated merchandising
          sections.
        </p>
      </div>

      <form
        onSubmit={saveGuide}
        className="rounded-3xl border border-border bg-pure p-6 space-y-4"
      >
        <h2 className="font-display text-base font-bold text-obsidian">
          Publish / Update Buying Guide
        </h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <input
            required
            placeholder="Guide Title"
            value={form.title}
            onChange={(e) =>
              setForm({
                ...form,
                title: e.target.value,
                slug: e.target.value
                  .toLowerCase()
                  .replace(/[^a-z0-9]+/g, "-")
                  .replace(/^-+|-+$/g, ""),
              })
            }
            className="rounded-xl border border-border bg-ivory/60 px-3 py-2 text-xs"
          />
          <input
            required
            placeholder="URL Slug"
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: e.target.value })}
            className="rounded-xl border border-border bg-ivory/60 px-3 py-2 text-xs font-mono"
          />
          <input
            type="number"
            min={1}
            max={60}
            value={form.readMinutes}
            onChange={(e) => setForm({ ...form, readMinutes: Number(e.target.value) })}
            className="rounded-xl border border-border bg-ivory/60 px-3 py-2 text-xs"
          />
        </div>
        <input
          required
          placeholder="Short editorial excerpt"
          value={form.excerpt}
          onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
          className="w-full rounded-xl border border-border bg-ivory/60 px-3 py-2 text-xs"
        />
        <textarea
          required
          rows={4}
          placeholder="Full buying guide body..."
          value={form.content}
          onChange={(e) => setForm({ ...form, content: e.target.value })}
          className="w-full rounded-xl border border-border bg-ivory/60 px-3 py-2 text-xs"
        />
        {msg && <p className="text-xs font-semibold text-emerald">{msg}</p>}
        <button
          type="submit"
          className="rounded-xl bg-obsidian px-5 py-2 text-xs font-bold text-pure cursor-pointer"
        >
          Save Buying Guide
        </button>
      </form>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-3xl border border-border bg-pure p-6 space-y-3">
          <h2 className="font-display text-base font-bold text-obsidian">
            Buying Guides ({guides.length})
          </h2>
          <ul className="divide-y divide-border text-xs">
            {guides.map((g) => (
              <li key={g.id} className="py-2.5 flex justify-between">
                <span className="font-semibold text-obsidian">{g.title}</span>
                <span className="font-mono text-emerald">{g.status}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-3xl border border-border bg-pure p-6 space-y-3">
          <h2 className="font-display text-base font-bold text-obsidian">
            Curated Sections ({sections.length})
          </h2>
          <ul className="divide-y divide-border text-xs">
            {sections.map((s) => (
              <li key={s.id} className="py-2.5 flex justify-between">
                <span className="font-semibold text-obsidian">{s.title}</span>
                <span className="font-mono text-muted">{s.sectionType}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
