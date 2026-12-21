"use client";

import React, { useEffect, useState } from "react";

interface MerchantRow {
  id: string;
  businessName: string;
  status: string;
  locations: Array<{ city: string; pinCode: string }>;
  _count: { quotes: number };
}

interface CampaignRow {
  id: string;
  name: string;
  billingModel: string;
  dailyBudgetInr: string;
  isApproved: boolean;
  isActive: boolean;
  merchant: { businessName: string };
}

interface DealReqRow {
  id: string;
  productTitle: string;
  city: string;
  status: string;
  _count: { quotes: number };
}

export default function AdminMerchantsPage() {
  const [merchants, setMerchants] = useState<MerchantRow[]>([]);
  const [campaigns, setCampaigns] = useState<CampaignRow[]>([]);
  const [dealRequests, setDealRequests] = useState<DealReqRow[]>([]);

  async function refresh() {
    const res = await fetch("/api/admin/merchants");
    if (res.ok) {
      const json = await res.json();
      setMerchants(json.merchants || []);
      setCampaigns(json.campaigns || []);
      setDealRequests(json.dealRequests || []);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/merchants").then(async (res) => {
      if (!active || !res.ok) return;
      const json = await res.json();
      setMerchants(json.merchants || []);
      setCampaigns(json.campaigns || []);
      setDealRequests(json.dealRequests || []);
    });
    return () => {
      active = false;
    };
  }, []);

  async function act(payload: Record<string, unknown>) {
    await fetch("/api/admin/merchants", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    await refresh();
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-navy">
          Merchants, Connect &amp; CPC Campaigns
        </h1>
        <p className="text-xs text-muted">
          Approve or suspend merchant accounts, moderate Dealo Connect requests, and
          authorize CPC / sponsored campaigns.
        </p>
      </div>

      <div className="overflow-x-auto rounded-3xl border border-border bg-pure">
        <div className="border-b border-border px-6 py-4">
          <h2 className="font-display text-base font-bold text-navy">
            Registered Merchants ({merchants.length})
          </h2>
        </div>
        <table className="w-full text-left text-xs">
          <thead className="border-b border-border bg-ivory uppercase text-muted font-bold">
            <tr>
              <th className="p-4">Business</th>
              <th className="p-4">Locations</th>
              <th className="p-4">Quotes</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Moderation</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {merchants.map((m) => (
              <tr key={m.id}>
                <td className="p-4 font-bold text-navy">{m.businessName}</td>
                <td className="p-4">
                  {m.locations.map((l) => `${l.city} (${l.pinCode})`).join(", ") || "—"}
                </td>
                <td className="p-4">{m._count.quotes}</td>
                <td className="p-4 font-mono">{m.status}</td>
                <td className="p-4 text-right space-x-2">
                  <button
                    type="button"
                    onClick={() =>
                      act({
                        action: "MERCHANT_STATUS",
                        merchantId: m.id,
                        status: "APPROVED",
                      })
                    }
                    className="rounded-lg bg-savings px-2.5 py-1 font-bold text-pure cursor-pointer"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      act({
                        action: "MERCHANT_STATUS",
                        merchantId: m.id,
                        status: "SUSPENDED",
                      })
                    }
                    className="rounded-lg border border-border px-2.5 py-1 font-semibold cursor-pointer"
                  >
                    Suspend
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-3xl border border-border bg-pure p-6 space-y-3">
          <h2 className="font-display text-base font-bold text-navy">
            Merchant CPC / Sponsored Campaigns ({campaigns.length})
          </h2>
          {campaigns.length === 0 ? (
            <p className="text-xs text-muted">No merchant campaigns pending.</p>
          ) : (
            <ul className="divide-y divide-border text-xs">
              {campaigns.map((c) => (
                <li key={c.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-navy">{c.name}</p>
                    <p className="text-muted">
                      {c.merchant.businessName} · {c.billingModel}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      act({
                        action: "APPROVE_CAMPAIGN",
                        campaignId: c.id,
                        isApproved: !c.isApproved,
                        isActive: !c.isApproved,
                      })
                    }
                    className="rounded-lg border border-border px-3 py-1 font-semibold cursor-pointer"
                  >
                    {c.isApproved ? "Revoke" : "Approve"}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-3xl border border-border bg-pure p-6 space-y-3">
          <h2 className="font-display text-base font-bold text-navy">
            Dealo Connect Deal Requests ({dealRequests.length})
          </h2>
          {dealRequests.length === 0 ? (
            <p className="text-xs text-muted">No buyer deal requests submitted yet.</p>
          ) : (
            <ul className="divide-y divide-border text-xs">
              {dealRequests.map((r) => (
                <li key={r.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-navy">{r.productTitle}</p>
                    <p className="text-muted">
                      {r.city} · {r._count.quotes} quotes · {r.status}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      act({
                        action: "MODERATE_REQUEST",
                        requestId: r.id,
                        status: "CANCELLED",
                      })
                    }
                    className="rounded-lg border border-border px-2.5 py-1 font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
