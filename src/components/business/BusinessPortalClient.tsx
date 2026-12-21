"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  BarChart,
  Bar,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Building2,
  CheckCircle2,
  Clock,
  CreditCard,
  FileSpreadsheet,
  Handshake,
  LayoutDashboard,
  Megaphone,
  Receipt,
  Store,
} from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { formatInr } from "@/lib/catalog/comparison";
import { MOTION_EASE } from "@/lib/motion/tokens";

interface BusinessState {
  razorpayConfigured: boolean;
  merchant: {
    id: string;
    businessName: string;
    status: string;
    reliability: number;
    locations: Array<{ id: string; branchName: string; city: string; pinCode: string }>;
    campaigns: Array<{
      id: string;
      name: string;
      billingModel: string;
      dailyBudgetInr: number;
      isApproved: boolean;
      isActive: boolean;
    }>;
    invoices: Array<{ id: string; invoiceNo: string; totalInr: number; status: string }>;
    quotes: Array<{
      id: string;
      dealRequestTitle: string;
      city: string;
      quotedPriceInr: number;
      status: string;
    }>;
  } | null;
  openDealRequests: Array<{
    id: string;
    productTitle: string;
    targetBudgetInr: number;
    city: string;
    pinCode: string;
    deadlineDate: string;
  }>;
}

type DashboardTab = "overview" | "quotes" | "campaigns" | "billing";

export function BusinessPortalClient() {
  const { user, loading: authLoading } = useAuth();
  const [data, setData] = useState<BusinessState | null>(null);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [tab, setTab] = useState<DashboardTab>("overview");

  const [regForm, setRegForm] = useState({
    businessName: "",
    gstin: "",
    supportPhone: "",
    supportEmail: "",
    branchName: "Main Store",
    addressLine: "",
    city: "Hyderabad",
    state: "Telangana",
    pinCode: "500034",
  });

  const [quoteForm, setQuoteForm] = useState({
    dealRequestId: "",
    quotedPriceInr: "",
    deliveryFeeInr: "0",
    warrantyTerms: "1 Year Official Brand Warranty with GST Invoice",
    deliveryTerms: "Same-day store pickup or 24-hr Hyderabad delivery",
  });

  const [campForm, setCampForm] = useState({
    name: "",
    billingModel: "CPC" as "CPC" | "CPA" | "SPONSORED",
    cpcRateInr: "8",
    dailyBudgetInr: "2000",
  });

  const fetchBusiness = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const token = await user.getIdToken();
      const res = await fetch("/api/business", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const json = await res.json();
        setData(json);
        if (json.openDealRequests?.[0]?.id) {
          setQuoteForm((prev) => ({
            ...prev,
            dealRequestId: prev.dealRequestId || json.openDealRequests[0].id,
          }));
        }
      }
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    user.getIdToken().then(async (token) => {
      if (!active) return;
      const res = await fetch("/api/business", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!active || !res.ok) return;
      const json = await res.json();
      setData(json);
      if (json.openDealRequests?.[0]?.id) {
        setQuoteForm((prev) => ({
          ...prev,
          dealRequestId: prev.dealRequestId || json.openDealRequests[0].id,
        }));
      }
    });
    return () => {
      active = false;
    };
  }, [user]);

  async function postBusiness(payload: Record<string, unknown>) {
    if (!user) return;
    setMsg(null);
    const token = await user.getIdToken();
    const res = await fetch("/api/business", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (res.ok) {
      setMsg("Saved successfully.");
      await fetchBusiness();
    } else {
      setMsg(json.error || "Operation failed.");
    }
  }

  if (authLoading || loading) {
    return (
      <div className="rounded-3xl border border-border bg-pure p-12 text-center text-sm text-muted">
        Loading Dealo Business Workspace...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="rounded-3xl border border-border bg-[#080811] p-10 sm:p-12 text-center text-pure space-y-4">
        <Building2 className="mx-auto h-10 w-10 text-lavender" />
        <h2 className="font-display text-2xl font-bold">
          Sign in to access your Merchant Dashboard
        </h2>
        <p className="max-w-lg mx-auto text-sm text-porcelain/75">
          Authenticate via Firebase to register your retail business, inspect live Dealo
          Connect buyer requests, manage CPC budgets, and track invoices.
        </p>
        <div className="pt-2">
          <Link
            href="/login?next=/business"
            className="inline-flex items-center gap-2 rounded-full bg-violet px-7 py-3 text-sm font-bold text-pure hover:bg-violet/90 transition-colors"
          >
            Sign in with Google
          </Link>
        </div>
      </div>
    );
  }

  if (!data?.merchant) {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void postBusiness({ action: "REGISTER_MERCHANT", ...regForm });
        }}
        className="rounded-3xl border border-border bg-pure p-6 sm:p-8 space-y-5"
      >
        <div>
          <h2 className="font-display text-xl font-bold text-obsidian">
            Register Your Store for Verification
          </h2>
          <p className="mt-1 text-xs text-muted">
            New merchant applications require administrative approval in{" "}
            <code>/admin/merchants</code> before submitting quotes or activating billing.
          </p>
        </div>
        {msg && (
          <div className="rounded-2xl border border-violet/30 bg-violet/10 px-4 py-3 text-xs font-semibold text-obsidian">
            {msg}
          </div>
        )}
        <div className="grid gap-3 sm:grid-cols-3">
          <input
            required
            placeholder="Registered Business Name"
            value={regForm.businessName}
            onChange={(e) => setRegForm({ ...regForm, businessName: e.target.value })}
            className="rounded-xl border border-border bg-porcelain px-3.5 py-2.5 text-xs"
          />
          <input
            placeholder="GSTIN (Optional)"
            value={regForm.gstin}
            onChange={(e) => setRegForm({ ...regForm, gstin: e.target.value })}
            className="rounded-xl border border-border bg-porcelain px-3.5 py-2.5 text-xs font-mono"
          />
          <input
            required
            placeholder="Support Phone"
            value={regForm.supportPhone}
            onChange={(e) => setRegForm({ ...regForm, supportPhone: e.target.value })}
            className="rounded-xl border border-border bg-porcelain px-3.5 py-2.5 text-xs"
          />
          <input
            required
            type="email"
            placeholder="Business Email"
            value={regForm.supportEmail}
            onChange={(e) => setRegForm({ ...regForm, supportEmail: e.target.value })}
            className="rounded-xl border border-border bg-porcelain px-3.5 py-2.5 text-xs"
          />
          <input
            required
            placeholder="Store Branch Name"
            value={regForm.branchName}
            onChange={(e) => setRegForm({ ...regForm, branchName: e.target.value })}
            className="rounded-xl border border-border bg-porcelain px-3.5 py-2.5 text-xs"
          />
          <input
            required
            placeholder="Street Address"
            value={regForm.addressLine}
            onChange={(e) => setRegForm({ ...regForm, addressLine: e.target.value })}
            className="rounded-xl border border-border bg-porcelain px-3.5 py-2.5 text-xs"
          />
          <input
            required
            placeholder="City"
            value={regForm.city}
            onChange={(e) => setRegForm({ ...regForm, city: e.target.value })}
            className="rounded-xl border border-border bg-porcelain px-3.5 py-2.5 text-xs"
          />
          <input
            required
            placeholder="State"
            value={regForm.state}
            onChange={(e) => setRegForm({ ...regForm, state: e.target.value })}
            className="rounded-xl border border-border bg-porcelain px-3.5 py-2.5 text-xs"
          />
          <input
            required
            pattern="\d{6}"
            placeholder="6-Digit PIN Code"
            value={regForm.pinCode}
            onChange={(e) => setRegForm({ ...regForm, pinCode: e.target.value })}
            className="rounded-xl border border-border bg-porcelain px-3.5 py-2.5 text-xs font-mono"
          />
        </div>
        <button
          type="submit"
          className="rounded-xl bg-violet px-6 py-2.5 text-xs font-bold text-pure cursor-pointer"
        >
          Submit Merchant Application
        </button>
      </form>
    );
  }

  const m = data.merchant;
  const chartData = [
    { metric: "Quotes Sent", count: m.quotes.length },
    {
      metric: "Quotes Accepted",
      count: m.quotes.filter((q) => q.status === "ACCEPTED").length,
    },
    { metric: "Campaigns", count: m.campaigns.length },
    { metric: "Locations", count: m.locations.length },
    { metric: "Invoices", count: m.invoices.length },
  ];

  return (
    <div className="space-y-6">
      {msg && (
        <div className="rounded-2xl border border-violet/30 bg-violet/10 px-4 py-3 text-xs font-semibold text-obsidian">
          {msg}
        </div>
      )}

      {/* Merchant Identity Header */}
      <div className="rounded-3xl border border-border bg-pure p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                m.status === "APPROVED"
                  ? "bg-savings/15 text-savings"
                  : "bg-amber-100 text-amber-800"
              }`}
            >
              {m.status === "APPROVED" ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : (
                <Clock className="h-3.5 w-3.5" />
              )}
              {m.status}
            </span>
            <span className="text-xs text-muted">
              Reliability: {m.reliability.toFixed(1)}/5
            </span>
          </div>
          <h2 className="mt-2 font-display text-2xl font-extrabold text-obsidian">
            {m.businessName}
          </h2>
          <p className="text-xs text-muted flex items-center gap-1.5 mt-1">
            <Store className="h-3.5 w-3.5 text-violet" />
            {m.locations.map((l) => `${l.branchName} (${l.city} ${l.pinCode})`).join(" · ")}
          </p>
        </div>

        {/* Workspace Tab Bar */}
        <div className="flex flex-wrap gap-1.5 rounded-2xl bg-porcelain p-1.5">
          {(
            [
              { id: "overview", label: "Overview", icon: LayoutDashboard },
              { id: "quotes", label: "Quotations", icon: Handshake },
              { id: "campaigns", label: "Campaigns", icon: Megaphone },
              { id: "billing", label: "Billing & Feeds", icon: Receipt },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                  tab === item.id
                    ? "bg-obsidian text-pure shadow-xs"
                    : "text-muted hover:text-obsidian"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <motion.div
        key={tab}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: MOTION_EASE.out }}
      >
        {tab === "overview" && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: "Submitted Quotations", value: `${m.quotes.length}` },
                {
                  label: "Open Buyer Requests",
                  value: `${data.openDealRequests.length}`,
                },
                { label: "Active Campaigns", value: `${m.campaigns.length}` },
                { label: "Issued Invoices", value: `${m.invoices.length}` },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-3xl border border-border bg-pure p-5"
                >
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted">
                    {stat.label}
                  </p>
                  <p className="mt-2 font-display text-3xl font-extrabold text-obsidian">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-3xl border border-border bg-pure p-6 space-y-3">
              <h3 className="font-display text-base font-bold text-obsidian">
                Real-Time Merchant Activity (PostgreSQL Ledger)
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                    <XAxis dataKey="metric" tick={{ fontSize: 11, fill: "#667085" }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#667085" }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#6500FF" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {tab === "quotes" && (
          <div className="grid gap-6 lg:grid-cols-2">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void postBusiness({
                  action: "SUBMIT_QUOTE",
                  dealRequestId: quoteForm.dealRequestId,
                  quotedPriceInr: Number(quoteForm.quotedPriceInr),
                  deliveryFeeInr: Number(quoteForm.deliveryFeeInr),
                  warrantyTerms: quoteForm.warrantyTerms,
                  deliveryTerms: quoteForm.deliveryTerms,
                  expiresAt: new Date(Date.now() + 3 * 86400 * 1000).toISOString(),
                });
              }}
              className="rounded-3xl border border-border bg-pure p-6 space-y-4"
            >
              <h3 className="font-display text-base font-bold text-obsidian flex items-center gap-2">
                <Handshake className="h-4 w-4 text-violet" />
                Submit Binding Quotation
              </h3>
              <select
                value={quoteForm.dealRequestId}
                onChange={(e) =>
                  setQuoteForm({ ...quoteForm, dealRequestId: e.target.value })
                }
                className="w-full rounded-xl border border-border bg-porcelain px-3 py-2.5 text-xs"
              >
                {data.openDealRequests.length === 0 ? (
                  <option value="">No open deal requests available</option>
                ) : (
                  data.openDealRequests.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.productTitle} — Target {formatInr(r.targetBudgetInr)} ({r.city})
                    </option>
                  ))
                )}
              </select>
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="number"
                  required
                  placeholder="Quoted Price (₹)"
                  value={quoteForm.quotedPriceInr}
                  onChange={(e) =>
                    setQuoteForm({ ...quoteForm, quotedPriceInr: e.target.value })
                  }
                  className="rounded-xl border border-border bg-porcelain px-3 py-2 text-xs"
                />
                <input
                  type="number"
                  min={0}
                  placeholder="Delivery Fee (₹)"
                  value={quoteForm.deliveryFeeInr}
                  onChange={(e) =>
                    setQuoteForm({ ...quoteForm, deliveryFeeInr: e.target.value })
                  }
                  className="rounded-xl border border-border bg-porcelain px-3 py-2 text-xs"
                />
              </div>
              <input
                required
                placeholder="Warranty Terms"
                value={quoteForm.warrantyTerms}
                onChange={(e) =>
                  setQuoteForm({ ...quoteForm, warrantyTerms: e.target.value })
                }
                className="w-full rounded-xl border border-border bg-porcelain px-3 py-2 text-xs"
              />
              <input
                required
                placeholder="Delivery / Pickup Terms"
                value={quoteForm.deliveryTerms}
                onChange={(e) =>
                  setQuoteForm({ ...quoteForm, deliveryTerms: e.target.value })
                }
                className="w-full rounded-xl border border-border bg-porcelain px-3 py-2 text-xs"
              />
              <button
                type="submit"
                disabled={data.openDealRequests.length === 0}
                className="rounded-xl bg-violet px-5 py-2.5 text-xs font-bold text-pure disabled:opacity-50 cursor-pointer"
              >
                Send Binding Quote
              </button>
            </form>

            <div className="rounded-3xl border border-border bg-pure p-6 space-y-3">
              <h3 className="font-display text-base font-bold text-obsidian">
                Your Recent Quotations ({m.quotes.length})
              </h3>
              {m.quotes.length === 0 ? (
                <p className="text-xs text-muted">No quotations submitted yet.</p>
              ) : (
                <ul className="divide-y divide-border text-xs">
                  {m.quotes.map((q) => (
                    <li key={q.id} className="py-3 flex justify-between gap-3">
                      <div>
                        <p className="font-bold text-obsidian">{q.dealRequestTitle}</p>
                        <p className="text-muted">{q.city}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-display font-bold text-savings">
                          {formatInr(q.quotedPriceInr)}
                        </p>
                        <p className="font-mono text-[10px] text-violet">{q.status}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {tab === "campaigns" && (
          <div className="grid gap-6 lg:grid-cols-2">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void postBusiness({
                  action: "CREATE_CAMPAIGN",
                  name: campForm.name,
                  billingModel: campForm.billingModel,
                  cpcRateInr: Number(campForm.cpcRateInr),
                  dailyBudgetInr: Number(campForm.dailyBudgetInr),
                });
              }}
              className="rounded-3xl border border-border bg-pure p-6 space-y-4"
            >
              <h3 className="font-display text-base font-bold text-obsidian flex items-center gap-2">
                <Megaphone className="h-4 w-4 text-violet" />
                Create CPC / Sponsored Campaign
              </h3>
              <input
                required
                placeholder="Campaign Name"
                value={campForm.name}
                onChange={(e) => setCampForm({ ...campForm, name: e.target.value })}
                className="w-full rounded-xl border border-border bg-porcelain px-3 py-2 text-xs"
              />
              <div className="grid gap-3 sm:grid-cols-3">
                <select
                  value={campForm.billingModel}
                  onChange={(e) =>
                    setCampForm({
                      ...campForm,
                      billingModel: e.target.value as "CPC" | "CPA" | "SPONSORED",
                    })
                  }
                  className="rounded-xl border border-border bg-porcelain px-3 py-2 text-xs"
                >
                  <option value="CPC">CPC Referral</option>
                  <option value="CPA">Sales Commission</option>
                  <option value="SPONSORED">Sponsored Listing</option>
                </select>
                <input
                  type="number"
                  placeholder="CPC Rate (₹)"
                  value={campForm.cpcRateInr}
                  onChange={(e) =>
                    setCampForm({ ...campForm, cpcRateInr: e.target.value })
                  }
                  className="rounded-xl border border-border bg-porcelain px-3 py-2 text-xs"
                />
                <input
                  type="number"
                  required
                  placeholder="Daily Budget (₹)"
                  value={campForm.dailyBudgetInr}
                  onChange={(e) =>
                    setCampForm({ ...campForm, dailyBudgetInr: e.target.value })
                  }
                  className="rounded-xl border border-border bg-porcelain px-3 py-2 text-xs"
                />
              </div>
              <button
                type="submit"
                className="rounded-xl bg-obsidian px-5 py-2.5 text-xs font-bold text-pure hover:bg-violet cursor-pointer"
              >
                Submit Campaign for Approval
              </button>
            </form>

            <div className="rounded-3xl border border-border bg-pure p-6 space-y-3">
              <h3 className="font-display text-base font-bold text-obsidian">
                Campaign Ledger ({m.campaigns.length})
              </h3>
              {m.campaigns.length === 0 ? (
                <p className="text-xs text-muted">No campaigns requested yet.</p>
              ) : (
                <ul className="divide-y divide-border text-xs">
                  {m.campaigns.map((c) => (
                    <li key={c.id} className="py-2.5 flex justify-between">
                      <span>
                        <strong>{c.name}</strong> ({c.billingModel} ·{" "}
                        {formatInr(c.dailyBudgetInr)}/day)
                      </span>
                      <span className="font-mono text-violet">
                        {c.isApproved ? "Approved" : "Pending Approval"}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {tab === "billing" && (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-3xl border border-border bg-pure p-6 space-y-4">
              <div className="flex items-center gap-2 text-base font-display font-bold text-obsidian">
                <CreditCard className="h-4 w-4 text-violet" />
                Billing &amp; Razorpay Status
              </div>
              <p className="text-xs text-muted">
                Status:{" "}
                <strong className="text-obsidian">
                  {data.razorpayConfigured
                    ? "Razorpay Connected"
                    : "Not Connected (Manual Setup)"}
                </strong>
              </p>
              <div className="rounded-2xl bg-porcelain p-4 text-xs text-muted">
                <FileSpreadsheet className="h-4 w-4 text-violet mb-1" />
                CSV/XML product feed ingestion is coordinated after store verification via
                the Dealo admin ingestion pipeline.
              </div>
            </div>

            <div className="rounded-3xl border border-border bg-pure p-6 space-y-3">
              <h3 className="font-display text-base font-bold text-obsidian">
                Invoices ({m.invoices.length})
              </h3>
              {m.invoices.length === 0 ? (
                <p className="text-xs text-muted">
                  No merchant invoices issued yet. Verified billing begins only under a
                  signed merchant agreement.
                </p>
              ) : (
                <ul className="divide-y divide-border text-xs">
                  {m.invoices.map((inv) => (
                    <li key={inv.id} className="py-2 flex justify-between">
                      <span className="font-mono">{inv.invoiceNo}</span>
                      <span className="font-bold text-obsidian">
                        {formatInr(inv.totalInr)} · {inv.status}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
