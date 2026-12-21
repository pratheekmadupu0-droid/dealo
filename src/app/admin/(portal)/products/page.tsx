"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2, CheckCircle2, EyeOff } from "lucide-react";

interface AdminProductRow {
  id: string;
  name: string;
  slug: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  isTrending: boolean;
  brand: { id: string; name: string };
  category: { id: string; name: string };
  variants: Array<{ id: string; offers: Array<{ id: string }> }>;
}

interface SelectOption {
  id: string;
  name: string;
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<AdminProductRow[]>([]);
  const [brands, setBrands] = useState<SelectOption[]>([]);
  const [categories, setCategories] = useState<SelectOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    slug: "",
    subtitle: "",
    description: "",
    brandId: "",
    categoryId: "",
    modelNumber: "",
    primaryImageUrl: "/images/products/smartphone-pro.svg",
    variantName: "Standard",
    gtin: "",
    status: "DRAFT" as "DRAFT" | "PUBLISHED",
  });

  async function loadAll() {
    setLoading(true);
    try {
      const [pRes, cRes] = await Promise.all([
        fetch("/api/admin/products"),
        fetch("/api/admin/categories"),
      ]);
      if (pRes.ok) {
        const pJson = await pRes.json();
        setProducts(pJson.products || []);
      }
      if (cRes.ok) {
        const cJson = await cRes.json();
        setBrands(cJson.brands || []);
        setCategories(cJson.categories || []);
        setForm((prev) => ({
          ...prev,
          brandId: prev.brandId || cJson.brands?.[0]?.id || "",
          categoryId: prev.categoryId || cJson.categories?.[0]?.id || "",
        }));
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    Promise.all([fetch("/api/admin/products"), fetch("/api/admin/categories")]).then(
      async ([pRes, cRes]) => {
        if (!active) return;
        if (pRes.ok) {
          const pJson = await pRes.json();
          setProducts(pJson.products || []);
        }
        if (cRes.ok) {
          const cJson = await cRes.json();
          setBrands(cJson.brands || []);
          setCategories(cJson.categories || []);
          setForm((prev) => ({
            ...prev,
            brandId: prev.brandId || cJson.brands?.[0]?.id || "",
            categoryId: prev.categoryId || cJson.categories?.[0]?.id || "",
          }));
        }
        setLoading(false);
      }
    );
    return () => {
      active = false;
    };
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    const res = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const json = await res.json();
    if (res.ok) {
      setMessage(`Created product "${json.product.name}".`);
      setForm((prev) => ({
        ...prev,
        name: "",
        slug: "",
        subtitle: "",
        description: "",
        modelNumber: "",
        gtin: "",
      }));
      await loadAll();
    } else {
      setMessage(json.error || "Failed to create product.");
    }
  }

  async function toggleStatus(p: AdminProductRow) {
    const nextStatus = p.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    const res = await fetch("/api/admin/products", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: p.id, status: nextStatus }),
    });
    if (res.ok) await loadAll();
  }

  async function deleteProduct(id: string) {
    const res = await fetch(`/api/admin/products?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) await loadAll();
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-obsidian">
          Product Manager
        </h1>
        <p className="text-xs text-muted">
          Create, publish, unpublish, and manage exact product variants in PostgreSQL.
        </p>
      </div>

      {message && (
        <div className="rounded-xl border border-emerald/25 bg-emerald/10 px-4 py-2.5 text-xs font-semibold text-obsidian">
          {message}
        </div>
      )}

      <form
        onSubmit={handleCreate}
        className="rounded-3xl border border-border bg-pure p-6 space-y-4"
      >
        <h2 className="font-display text-base font-bold text-obsidian flex items-center gap-2">
          <Plus className="h-4 w-4 text-emerald" />
          Add New Product
        </h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <input
            required
            placeholder="Product Name"
            value={form.name}
            onChange={(e) =>
              setForm({
                ...form,
                name: e.target.value,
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
            placeholder="Model Number"
            value={form.modelNumber}
            onChange={(e) => setForm({ ...form, modelNumber: e.target.value })}
            className="rounded-xl border border-border bg-ivory/60 px-3 py-2 text-xs"
          />
          <select
            value={form.brandId}
            onChange={(e) => setForm({ ...form, brandId: e.target.value })}
            className="rounded-xl border border-border bg-ivory/60 px-3 py-2 text-xs"
          >
            {brands.map((b) => (
              <option key={b.id} value={b.id}>
                Brand: {b.name}
              </option>
            ))}
          </select>
          <select
            value={form.categoryId}
            onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
            className="rounded-xl border border-border bg-ivory/60 px-3 py-2 text-xs"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                Category: {c.name}
              </option>
            ))}
          </select>
          <input
            placeholder="Initial Variant (e.g. 256GB · Black)"
            value={form.variantName}
            onChange={(e) => setForm({ ...form, variantName: e.target.value })}
            className="rounded-xl border border-border bg-ivory/60 px-3 py-2 text-xs"
          />
          <input
            placeholder="GTIN / EAN (optional)"
            value={form.gtin}
            onChange={(e) => setForm({ ...form, gtin: e.target.value })}
            className="rounded-xl border border-border bg-ivory/60 px-3 py-2 text-xs font-mono"
          />
          <input
            required
            placeholder="Image Path or HTTPS URL"
            value={form.primaryImageUrl}
            onChange={(e) => setForm({ ...form, primaryImageUrl: e.target.value })}
            className="rounded-xl border border-border bg-ivory/60 px-3 py-2 text-xs"
          />
          <select
            value={form.status}
            onChange={(e) =>
              setForm({ ...form, status: e.target.value as "DRAFT" | "PUBLISHED" })
            }
            className="rounded-xl border border-border bg-ivory/60 px-3 py-2 text-xs"
          >
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
          </select>
        </div>
        <textarea
          required
          rows={2}
          placeholder="Verified product description..."
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full rounded-xl border border-border bg-ivory/60 px-3 py-2 text-xs"
        />
        <button
          type="submit"
          className="rounded-xl bg-obsidian px-5 py-2.5 text-xs font-bold text-pure hover:bg-obsidian/90 cursor-pointer"
        >
          Save Product
        </button>
      </form>

      <div className="overflow-x-auto rounded-3xl border border-border bg-pure">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-border bg-ivory/50 font-bold uppercase text-muted">
            <tr>
              <th className="p-4">Product</th>
              <th className="p-4">Brand / Category</th>
              <th className="p-4">Variants</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {loading ? (
              <tr>
                <td colSpan={5} className="p-6 text-center text-muted">
                  Loading products...
                </td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-6 text-center text-muted">
                  No products in database yet.
                </td>
              </tr>
            ) : (
              products.map((p) => (
                <tr key={p.id}>
                  <td className="p-4">
                    <p className="font-bold text-obsidian">{p.name}</p>
                    <p className="font-mono text-[11px] text-muted">{p.slug}</p>
                  </td>
                  <td className="p-4">
                    {p.brand.name} · {p.category.name}
                  </td>
                  <td className="p-4">{p.variants.length}</td>
                  <td className="p-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        p.status === "PUBLISHED"
                          ? "bg-emerald/15 text-emerald"
                          : "bg-ivory text-muted"
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="p-4 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => toggleStatus(p)}
                      className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1 font-semibold hover:border-obsidian cursor-pointer"
                    >
                      {p.status === "PUBLISHED" ? (
                        <>
                          <EyeOff className="h-3 w-3" /> Unpublish
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="h-3 w-3 text-emerald" /> Publish
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteProduct(p.id)}
                      aria-label={`Delete ${p.name}`}
                      className="inline-flex items-center rounded-lg border border-border p-1.5 text-muted hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
