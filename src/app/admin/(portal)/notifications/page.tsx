import React from "react";
import { getAdminFirestore, isFirebaseAdminConfigured } from "@/lib/firebase/admin";
import { formatInr } from "@/lib/catalog/comparison";

export const dynamic = "force-dynamic";

export default async function AdminNotificationsPage() {
  const firebaseReady = isFirebaseAdminConfigured();
  let alertCount = 0;
  let tokenCount = 0;
  const sampleAlerts: Array<{
    productName: string;
    variantName: string;
    targetPriceInr: number;
    isActive: boolean;
  }> = [];

  if (firebaseReady) {
    try {
      const db = getAdminFirestore();
      const [alertsSnap, tokensSnap] = await Promise.all([
        db.collectionGroup("alerts").limit(50).get(),
        db.collectionGroup("pushTokens").limit(50).get(),
      ]);
      alertCount = alertsSnap.size;
      tokenCount = tokensSnap.size;
      alertsSnap.docs.slice(0, 15).forEach((d) => {
        const data = d.data();
        sampleAlerts.push({
          productName: String(data.productName || "Product"),
          variantName: String(data.variantName || "Variant"),
          targetPriceInr: Number(data.targetPriceInr || 0),
          isActive: Boolean(data.isActive),
        });
      });
    } catch {
      // Firestore unconfigured or no collection group index yet
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-obsidian">
          Notifications &amp; Price Alerts
        </h1>
        <p className="text-xs text-muted">
          Monitor customer price-drop alert subscriptions stored in Firestore and FCM
          push eligibility.
        </p>
      </div>

      {!firebaseReady && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
          Firebase Admin SDK credentials are required to query Firestore alert rules.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-border bg-pure p-5">
          <p className="text-xs font-semibold text-muted">Active Price Alert Rules</p>
          <p className="mt-1 font-display text-3xl font-extrabold text-obsidian">
            {alertCount}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-pure p-5">
          <p className="text-xs font-semibold text-muted">FCM Push Tokens Registered</p>
          <p className="mt-1 font-display text-3xl font-extrabold text-emerald">
            {tokenCount}
          </p>
        </div>
      </div>

      <div className="rounded-3xl border border-border bg-pure p-6 space-y-3">
        <h2 className="font-display text-base font-bold text-obsidian">
          Recent Alert Subscriptions (Anonymized)
        </h2>
        {sampleAlerts.length === 0 ? (
          <p className="text-xs text-muted">No active customer price alerts yet.</p>
        ) : (
          <ul className="divide-y divide-border text-xs">
            {sampleAlerts.map((a, i) => (
              <li key={i} className="py-2.5 flex justify-between">
                <span>
                  <strong>{a.productName}</strong> — {a.variantName}
                </span>
                <span className="font-bold text-emerald">
                  Target: {formatInr(a.targetPriceInr)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
