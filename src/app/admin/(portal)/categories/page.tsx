"use client";

import React, { useEffect, useState } from "react";

interface RowItem {
  id: string;
  name: string;
  slug: string;
  description: string | null;
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<RowItem[]>([]);
  const [brands, setBrands] = useState<RowItem[]>([]);
  const [kind, setKind] = useState<"CATEGORY" | "BRAND">("CATEGORY");
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/admin/categories");
    if (res.ok) {
      const json = await res.json();
      setCategories(json.categories || []);
      setBrands(json.brands || []);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/categories").then(async (res) => {
      if (!active || !res.ok) return;
      const json = await res.json();
      setCategories(json.categories || []);
      setBrands(json.brands || []);
    });
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, name, slug, description, isFeatured: true }),
    });
    const json = await res.json();
    if (res.ok) {
      setFeedback(`Added ${kind.toLowerCase()} "${name}".`);
      setName("");
      setSlug("");
      setDescription("");
      await load();
    } else {
      setFeedback(json.error || "Failed to save.");
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-obsidian">
          Categories &amp; Brands
        </h1>
        <p className="text-xs text-muted">
          Manage structured catalog taxonomy and featured manufacturer brands.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-border bg-pure p-6 space-y-4"
      >
        <div className="grid gap-3 sm:grid-cols-4">
          <select
            value={kind}
            onChange={(e) => setKind(e.target.value as "CATEGORY" | "BRAND")}
            className="rounded-xl border border-border bg-ivory/60 px-3 py-2 text-xs font-semibold"
          >
            <option value="CATEGORY">New Category</option>
            <option value="BRAND">New Brand</option>
          </select>
          <input
            required
            placeholder="Name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setSlug(
                e.target.value
                  .toLowerCase()
                  .replace(/[^a-z0-9]+/g, "-")
                  .replace(/^-+|-+$/g, "")
              );
            }}
            className="rounded-xl border border-border bg-ivory/60 px-3 py-2 text-xs"
          />
          <input
            required
            placeholder="Slug"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="rounded-xl border border-border bg-ivory/60 px-3 py-2 text-xs font-mono"
          />
          <input
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="rounded-xl border border-border bg-ivory/60 px-3 py-2 text-xs"
          />
        </div>
        {feedback && <p className="text-xs font-semibold text-emerald">{feedback}</p>}
        <button
          type="submit"
          className="rounded-xl bg-obsidian px-5 py-2 text-xs font-bold text-pure cursor-pointer"
        >
          Create {kind === "CATEGORY" ? "Category" : "Brand"}
        </button>
      </form>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-3xl border border-border bg-pure p-6 space-y-3">
          <h2 className="font-display text-base font-bold text-obsidian">
            Categories ({categories.length})
          </h2>
          <ul className="divide-y divide-border text-xs">
            {categories.map((c) => (
              <li key={c.id} className="py-2.5 flex justify-between">
                <span className="font-semibold text-obsidian">{c.name}</span>
                <span className="font-mono text-muted">{c.slug}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-3xl border border-border bg-pure p-6 space-y-3">
          <h2 className="font-display text-base font-bold text-obsidian">
            Brands ({brands.length})
          </h2>
          <ul className="divide-y divide-border text-xs">
            {brands.map((b) => (
              <li key={b.id} className="py-2.5 flex justify-between">
                <span className="font-semibold text-obsidian">{b.name}</span>
                <span className="font-mono text-muted">{b.slug}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
