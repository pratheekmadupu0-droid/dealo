"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Clock,
  Handshake,
  MapPin,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Truck,
  XCircle,
} from "lucide-react";
import { HandshakeDealAnimation } from "./HandshakeDealAnimation";
import { formatInr } from "@/lib/catalog/comparison";
import { MOTION_EASE } from "@/lib/motion/tokens";

interface QuoteView {
  id: string;
  merchantName: string;
  merchantReliability: number;
  quotedPriceInr: number;
  deliveryFeeInr: number;
  warrantyTerms: string;
  condition: string;
  availability: string;
  deliveryTerms: string;
  expiresAt: string;
  status: string;
  negotiations: Array<{
    id: string;
    senderRole: string;
    counterPrice: number | null;
    message: string;
    createdAt: string;
  }>;
}

interface DealRequestView {
  id: string;
  productTitle: string;
  desiredSpecs: string | null;
  targetBudgetInr: number;
  city: string;
  pinCode: string;
  deadlineDate: string;
  status: string;
  createdAt: string;
  quotes: QuoteView[];
}

const CONNECT_JOURNEY_STEPS = [
  "Choose product",
  "Target budget",
  "Location & deadline",
  "Submit request",
  "Receive offers",
  "Compare & negotiate",
  "Accept quotation",
];

export function DealoConnectClient({
  initialProduct,
}: {
  initialProduct?: string;
}) {
  const [requests, setRequests] = useState<DealRequestView[]>([]);
  const [formStep, setFormStep] = useState<1 | 2 | 3>(1);
  const [form, setForm] = useState(() => ({
    productTitle: initialProduct || "",
    desiredSpecs: "",
    targetBudgetInr: "",
    city: "Hyderabad",
    pinCode: "500034",
    deadlineDate: new Date(Date.now() + 5 * 86400 * 1000).toISOString().slice(0, 10),
  }));
  const [feedback, setFeedback] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [acceptedBanner, setAcceptedBanner] = useState<string | null>(null);
  const [counterDraft, setCounterDraft] = useState<Record<string, { price: string; msg: string }>>({});

  async function loadRequests() {
    const res = await fetch("/api/connect/requests");
    if (res.ok) {
      const json = await res.json();
      setRequests(json.requests || []);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/connect/requests").then(async (res) => {
      if (!active || !res.ok) return;
      const json = await res.json();
      setRequests(json.requests || []);
    });
    return () => {
      active = false;
    };
  }, []);

  async function submitRequest(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/connect/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productTitle: form.productTitle,
          desiredSpecs: form.desiredSpecs || undefined,
          targetBudgetInr: Number(form.targetBudgetInr),
          city: form.city,
          pinCode: form.pinCode,
          deadlineDate: form.deadlineDate,
        }),
      });
      const json = await res.json();
      if (res.ok) {
        setFeedback(
          `Deal request posted for "${json.request.productTitle}". Verified merchants in ${json.request.city} can now submit real quotations.`
        );
        setForm((prev) => ({
          ...prev,
          productTitle: "",
          desiredSpecs: "",
          targetBudgetInr: "",
        }));
        setFormStep(1);
        await loadRequests();
      } else {
        setFeedback(json.error || "Could not submit deal request.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function actOnQuote(
    action: "ACCEPT_QUOTE" | "REJECT_QUOTE" | "COUNTER_QUOTE",
    quote: QuoteView
  ) {
    const draft = counterDraft[quote.id];
    const body =
      action === "COUNTER_QUOTE"
        ? {
            action,
            quoteId: quote.id,
            counterPrice: Number(draft?.price || 0),
            message: draft?.msg || "Can you match this budget for immediate pickup?",
          }
        : { action, quoteId: quote.id };

    const res = await fetch("/api/connect/requests", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      if (action === "ACCEPT_QUOTE") {
        setAcceptedBanner(
          `Deal accepted with ${quote.merchantName} at ${formatInr(
            quote.quotedPriceInr + quote.deliveryFeeInr
          )}. Complete verification directly with the merchant.`
        );
      }
      await loadRequests();
    }
  }

  const activeJourneyIndex =
    acceptedBanner || requests.some((r) => r.quotes.some((q) => q.status === "ACCEPTED"))
      ? 6
      : requests.some((r) => r.quotes.length > 0)
        ? 5
        : requests.length > 0
          ? 4
          : formStep - 1;

  return (
    <div className="space-y-10">
      {/* 7-Step Journey Tracker */}
      <div className="rounded-3xl border border-border bg-pure p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-violet">
            7-Step Reverse Marketplace Journey
          </span>
          <span className="text-xs text-muted">
            Verified merchant quotations only · Zero simulated offers
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
          {CONNECT_JOURNEY_STEPS.map((label, idx) => {
            const doneOrActive = idx <= activeJourneyIndex;
            return (
              <div
                key={label}
                className={`rounded-2xl border px-3 py-2.5 text-xs transition-colors ${
                  idx === activeJourneyIndex
                    ? "border-violet bg-violet/10 text-obsidian font-bold"
                    : doneOrActive
                      ? "border-savings/30 bg-savings/5 text-obsidian font-semibold"
                      : "border-border bg-porcelain/50 text-muted"
                }`}
              >
                <span className="block text-[10px] font-bold uppercase tracking-wider text-violet">
                  Step {idx + 1}
                </span>
                <span className="mt-0.5 block leading-snug">{label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Celebratory Confirmation Banner when a real quote is accepted */}
      <AnimatePresence>
        {acceptedBanner && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.3, ease: MOTION_EASE.out }}
            className="rounded-3xl border border-savings bg-savings/10 p-6 flex flex-wrap items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-savings text-pure shrink-0">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <p className="font-display text-base font-extrabold text-obsidian">
                  Deal Locked &amp; Confirmed
                </p>
                <p className="text-sm text-obsidian/80">{acceptedBanner}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setAcceptedBanner(null)}
              className="rounded-full border border-border bg-pure px-4 py-1.5 text-xs font-semibold text-obsidian hover:border-violet cursor-pointer"
            >
              Dismiss
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <HandshakeDealAnimation />

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Step-by-Step Guided Deal Request Form */}
        <form
          onSubmit={submitRequest}
          className="lg:col-span-5 rounded-3xl border border-border bg-pure p-6 sm:p-8 space-y-5 self-start shadow-xs"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Handshake className="h-5 w-5 text-violet" />
              <h2 className="font-display text-xl font-bold text-obsidian">
                Configure Request
              </h2>
            </div>
            <span className="rounded-full bg-porcelain px-3 py-1 text-[11px] font-bold text-violet">
              Step {formStep} of 3
            </span>
          </div>

          <AnimatePresence mode="wait">
            {formStep === 1 && (
              <motion.div
                key="step-1"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 12 }}
                transition={{ duration: 0.2, ease: MOTION_EASE.out }}
                className="space-y-4"
              >
                <div>
                  <label className="block text-xs font-semibold text-obsidian mb-1.5">
                    1. Product or Exact Model
                  </label>
                  <input
                    required
                    value={form.productTitle}
                    onChange={(e) => setForm({ ...form, productTitle: e.target.value })}
                    placeholder="e.g. Apple MacBook Air 13-inch M3 16GB/256GB"
                    className="w-full rounded-xl border border-border bg-porcelain px-3.5 py-2.5 text-sm text-obsidian focus:border-violet focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-obsidian mb-1.5">
                    Preferred Variant / Color / Warranty Notes
                  </label>
                  <input
                    value={form.desiredSpecs}
                    onChange={(e) => setForm({ ...form, desiredSpecs: e.target.value })}
                    placeholder="e.g. Midnight, sealed GST invoice, Indian warranty"
                    className="w-full rounded-xl border border-border bg-porcelain px-3.5 py-2.5 text-sm text-obsidian focus:border-violet focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (form.productTitle.trim()) setFormStep(2);
                  }}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-obsidian px-5 py-3 text-sm font-bold text-pure hover:bg-violet transition-colors cursor-pointer"
                >
                  Next: Set Target Budget
                  <ArrowRight className="h-4 w-4" />
                </button>
              </motion.div>
            )}

            {formStep === 2 && (
              <motion.div
                key="step-2"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 12 }}
                transition={{ duration: 0.2, ease: MOTION_EASE.out }}
                className="space-y-4"
              >
                <div>
                  <label className="block text-xs font-semibold text-obsidian mb-1.5">
                    2. Target Budget (₹ INR)
                  </label>
                  <input
                    type="number"
                    required
                    min={500}
                    value={form.targetBudgetInr}
                    onChange={(e) =>
                      setForm({ ...form, targetBudgetInr: e.target.value })
                    }
                    placeholder="94000"
                    className="w-full rounded-xl border border-border bg-porcelain px-3.5 py-2.5 text-sm text-obsidian focus:border-violet focus:outline-none"
                  />
                  <p className="mt-1.5 text-[11px] text-muted">
                    Merchants see your target payable total and submit competing quotes
                    including delivery.
                  </p>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setFormStep(1)}
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-border px-4 py-3 text-xs font-bold text-obsidian hover:border-violet cursor-pointer"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (Number(form.targetBudgetInr) >= 500) setFormStep(3);
                    }}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-obsidian px-5 py-3 text-sm font-bold text-pure hover:bg-violet transition-colors cursor-pointer"
                  >
                    Next: Location &amp; Deadline
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            )}

            {formStep === 3 && (
              <motion.div
                key="step-3"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 12 }}
                transition={{ duration: 0.2, ease: MOTION_EASE.out }}
                className="space-y-4"
              >
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-obsidian mb-1">
                      City
                    </label>
                    <input
                      required
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      className="w-full rounded-xl border border-border bg-porcelain px-3.5 py-2.5 text-sm focus:border-violet focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-obsidian mb-1">
                      PIN Code
                    </label>
                    <input
                      required
                      pattern="\d{6}"
                      value={form.pinCode}
                      onChange={(e) => setForm({ ...form, pinCode: e.target.value })}
                      className="w-full rounded-xl border border-border bg-porcelain px-3.5 py-2.5 text-sm font-mono focus:border-violet focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-obsidian mb-1">
                    Purchase Deadline
                  </label>
                  <input
                    type="date"
                    required
                    value={form.deadlineDate}
                    onChange={(e) =>
                      setForm({ ...form, deadlineDate: e.target.value })
                    }
                    className="w-full rounded-xl border border-border bg-porcelain px-3.5 py-2.5 text-sm focus:border-violet focus:outline-none"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setFormStep(2)}
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-border px-4 py-3 text-xs font-bold text-obsidian hover:border-violet cursor-pointer"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 rounded-xl bg-violet px-5 py-3 text-sm font-bold text-pure hover:bg-violet/90 disabled:opacity-50 cursor-pointer"
                  >
                    {submitting ? "Publishing Request..." : "Submit Deal Request"}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {feedback && (
            <div className="rounded-xl border border-savings/30 bg-savings/10 px-3.5 py-2.5 text-xs font-medium text-obsidian">
              {feedback}
            </div>
          )}
        </form>

        {/* Active Requests & Quotation Comparison */}
        <div className="lg:col-span-7 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-obsidian">
              Live Deal Requests &amp; Quotations ({requests.length})
            </h2>
            <span className="text-xs text-muted">PostgreSQL live persistence</span>
          </div>

          {requests.length === 0 ? (
            <div className="rounded-3xl border border-border bg-pure p-10 text-center text-sm text-muted">
              No deal requests posted yet. Submit a request on the left, or quote as a
              verified merchant via{" "}
              <a href="/business" className="font-semibold text-violet underline">
                Dealo Business
              </a>
              .
            </div>
          ) : (
            requests.map((req) => (
              <div
                key={req.id}
                className="rounded-3xl border border-border bg-pure p-6 space-y-4 shadow-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="inline-flex rounded-full bg-violet/10 px-2.5 py-0.5 text-[11px] font-bold text-violet">
                      {req.status}
                    </span>
                    <h3 className="mt-1.5 font-display text-lg font-bold text-obsidian">
                      {req.productTitle}
                    </h3>
                    {req.desiredSpecs && (
                      <p className="text-xs text-muted">{req.desiredSpecs}</p>
                    )}
                    <p className="mt-1.5 inline-flex items-center gap-3 text-xs text-muted">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-violet" />
                        {req.city} ({req.pinCode})
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        By {new Date(req.deadlineDate).toLocaleDateString("en-IN")}
                      </span>
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-[11px] text-muted">Target Budget</p>
                    <p className="font-display text-xl font-extrabold text-obsidian">
                      {formatInr(req.targetBudgetInr)}
                    </p>
                  </div>
                </div>

                {req.quotes.length === 0 ? (
                  <div className="rounded-2xl bg-porcelain px-4 py-3 text-xs text-muted">
                    Open for quotations — awaiting real offers from verified merchants.
                  </div>
                ) : (
                  <div className="space-y-3 border-t border-border pt-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-savings">
                      Verified Merchant Quotations ({req.quotes.length})
                    </p>
                    {req.quotes.map((q) => (
                      <div
                        key={q.id}
                        className="rounded-2xl border border-border bg-porcelain/60 p-4 space-y-3"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-display text-sm font-bold text-obsidian">
                                {q.merchantName}
                              </p>
                              <span className="rounded-full bg-pure border border-border px-2 py-0.5 text-[10px] font-semibold text-muted">
                                Reliability {q.merchantReliability}%
                              </span>
                            </div>
                            <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted">
                              <span className="inline-flex items-center gap-1">
                                <ShieldCheck className="h-3 w-3 text-savings" />
                                {q.condition} · {q.warrantyTerms}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Truck className="h-3 w-3 text-violet" />
                                {q.availability} · {q.deliveryTerms}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <CalendarClock className="h-3 w-3" />
                                Expires{" "}
                                {new Date(q.expiresAt).toLocaleDateString("en-IN")}
                              </span>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <p className="font-display text-lg font-extrabold text-savings">
                              {formatInr(q.quotedPriceInr + q.deliveryFeeInr)}
                            </p>
                            <p className="text-[11px] text-muted">
                              Base {formatInr(q.quotedPriceInr)} + Delivery{" "}
                              {formatInr(q.deliveryFeeInr)}
                            </p>
                            <span className="inline-block mt-0.5 text-[10px] font-bold uppercase text-violet">
                              {q.status}
                            </span>
                          </div>
                        </div>

                        {q.negotiations.length > 0 && (
                          <div className="space-y-1.5 rounded-xl bg-pure p-3 text-xs">
                            {q.negotiations.map((n) => (
                              <p key={n.id}>
                                <strong className="text-violet">{n.senderRole}:</strong>{" "}
                                {n.message}{" "}
                                {n.counterPrice
                                  ? `(Counter: ${formatInr(n.counterPrice)})`
                                  : ""}
                              </p>
                            ))}
                          </div>
                        )}

                        {q.status !== "ACCEPTED" && q.status !== "REJECTED" && (
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => actOnQuote("ACCEPT_QUOTE", q)}
                              className="inline-flex items-center gap-1 rounded-xl bg-savings px-3.5 py-1.5 text-xs font-bold text-pure cursor-pointer"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Accept Offer
                            </button>
                            <button
                              type="button"
                              onClick={() => actOnQuote("REJECT_QUOTE", q)}
                              className="inline-flex items-center gap-1 rounded-xl border border-border bg-pure px-3 py-1.5 text-xs font-semibold text-obsidian cursor-pointer"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              Reject
                            </button>
                            <div className="flex items-center gap-1.5">
                              <input
                                type="number"
                                placeholder="Counter ₹"
                                value={counterDraft[q.id]?.price || ""}
                                onChange={(e) =>
                                  setCounterDraft((prev) => ({
                                    ...prev,
                                    [q.id]: {
                                      price: e.target.value,
                                      msg: prev[q.id]?.msg || "",
                                    },
                                  }))
                                }
                                className="w-24 rounded-lg border border-border bg-pure px-2 py-1 text-xs"
                              />
                              <button
                                type="button"
                                onClick={() => actOnQuote("COUNTER_QUOTE", q)}
                                className="inline-flex items-center gap-1 rounded-xl bg-violet px-3 py-1.5 text-xs font-bold text-pure cursor-pointer"
                              >
                                <MessageSquare className="h-3.5 w-3.5" />
                                Negotiate
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
