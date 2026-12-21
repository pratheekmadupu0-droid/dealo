"use client";

import React, { useState } from "react";
import { Send } from "lucide-react";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (res.ok) {
        setStatus({ ok: true, text: "Thank you — your message has been recorded." });
        setForm({ name: "", email: "", subject: "", message: "" });
      } else {
        setStatus({ ok: false, text: json.error || "Submission failed." });
      }
    } catch {
      setStatus({ ok: false, text: "Network error submitting form." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold text-obsidian">Contact Dealo</h1>
        <p className="mt-2 text-sm text-muted">
          Report a pricing discrepancy, inquire about authorized merchant feeds, or request
          data privacy support.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-border bg-pure p-6 sm:p-8 space-y-4"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-obsidian mb-1">Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-xl border border-border bg-ivory/60 px-3.5 py-2.5 text-sm focus:border-obsidian focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-obsidian mb-1">Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-xl border border-border bg-ivory/60 px-3.5 py-2.5 text-sm focus:border-obsidian focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-obsidian mb-1">Subject</label>
          <input
            type="text"
            required
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            className="w-full rounded-xl border border-border bg-ivory/60 px-3.5 py-2.5 text-sm focus:border-obsidian focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-obsidian mb-1">Message</label>
          <textarea
            rows={5}
            required
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className="w-full rounded-xl border border-border bg-ivory/60 px-3.5 py-2.5 text-sm focus:border-obsidian focus:outline-none"
          />
        </div>

        {status && (
          <div
            className={`rounded-xl px-4 py-2.5 text-xs font-medium ${
              status.ok
                ? "bg-emerald/10 text-emerald border border-emerald/25"
                : "bg-red-50 text-red-700 border border-red-200"
            }`}
          >
            {status.text}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-xl bg-violet px-6 py-3 text-sm font-bold text-pure hover:bg-violet/90 disabled:opacity-50 cursor-pointer"
        >
          <Send className="h-4 w-4 text-pure" />
          {submitting ? "Sending..." : "Send Message"}
        </button>
      </form>
    </div>
  );
}
