"use client";

import React, { useEffect, useState } from "react";

interface SettingRow {
  id: string;
  key: string;
  category: string;
  description: string | null;
  isPublic: boolean;
  value: Record<string, unknown>;
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SettingRow[]>([]);
  const [brandName, setBrandName] = useState("Dealo");
  const [tagline, setTagline] = useState("Shop smarter. Save bigger.");
  const [supportEmail, setSupportEmail] = useState("support@dealo.in");
  const [msg, setMsg] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/admin/settings");
    if (res.ok) {
      const json = await res.json();
      setSettings(json.settings || []);
      const site = (json.settings || []).find(
        (s: SettingRow) => s.key === "site_identity"
      );
      if (site?.value) {
        setBrandName(String(site.value.brandName || "Dealo"));
        setTagline(String(site.value.tagline || "Shop smarter. Save bigger."));
        setSupportEmail(String(site.value.supportEmail || "support@dealo.in"));
      }
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/settings").then(async (res) => {
      if (!active || !res.ok) return;
      const json = await res.json();
      setSettings(json.settings || []);
      const site = (json.settings || []).find(
        (s: SettingRow) => s.key === "site_identity"
      );
      if (site?.value) {
        setBrandName(String(site.value.brandName || "Dealo"));
        setTagline(String(site.value.tagline || "Shop smarter. Save bigger."));
        setSupportEmail(String(site.value.supportEmail || "support@dealo.in"));
      }
    });
    return () => {
      active = false;
    };
  }, []);

  async function saveIdentity(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const res = await fetch("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        key: "site_identity",
        category: "BRANDING",
        description: "Public brand metadata and tagline",
        isPublic: true,
        value: {
          brandName,
          tagline,
          supportEmail,
          currency: "INR",
        },
      }),
    });
    if (res.ok) {
      setMsg("Saved website identity settings.");
      await load();
    } else {
      setMsg("Failed to save settings.");
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-obsidian">
          Platform Settings
        </h1>
        <p className="text-xs text-muted">
          Configure public branding, site identity, and operational defaults. Private API
          secrets remain strictly in server environment variables.
        </p>
      </div>

      <form
        onSubmit={saveIdentity}
        className="rounded-3xl border border-border bg-pure p-6 space-y-4 max-w-2xl"
      >
        <h2 className="font-display text-base font-bold text-obsidian">
          Brand &amp; Site Identity
        </h2>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Brand Name</label>
            <input
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              className="w-full rounded-xl border border-border bg-ivory/60 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Tagline</label>
            <input
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              className="w-full rounded-xl border border-border bg-ivory/60 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Support Email</label>
            <input
              type="email"
              value={supportEmail}
              onChange={(e) => setSupportEmail(e.target.value)}
              className="w-full rounded-xl border border-border bg-ivory/60 px-3 py-2 text-xs"
            />
          </div>
        </div>
        {msg && <p className="text-xs font-semibold text-emerald">{msg}</p>}
        <button
          type="submit"
          className="rounded-xl bg-obsidian px-5 py-2 text-xs font-bold text-pure cursor-pointer"
        >
          Save Settings
        </button>
      </form>

      <div className="rounded-3xl border border-border bg-pure p-6 space-y-3">
        <h2 className="font-display text-base font-bold text-obsidian">
          Stored Settings Keys ({settings.length})
        </h2>
        <ul className="divide-y divide-border text-xs">
          {settings.map((s) => (
            <li key={s.id} className="py-2 flex justify-between">
              <span className="font-mono font-bold">{s.key}</span>
              <span className="text-muted">{s.category}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
