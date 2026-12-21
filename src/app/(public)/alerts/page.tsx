"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Bell, BellRing, Trash2 } from "lucide-react";
import { doc, setDoc } from "firebase/firestore";
import { getToken } from "firebase/messaging";
import { useAuth } from "@/components/providers/AuthProvider";
import { getClientFirestore, getClientMessaging } from "@/lib/firebase/client";
import { formatInr } from "@/lib/catalog/comparison";

export default function AlertsPage() {
  const { user, loading, alerts, deletePriceAlert } = useAuth();
  const [pushStatus, setPushStatus] = useState<string | null>(null);

  async function enablePushNotifications() {
    if (!user) return;
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setPushStatus("Browser notification permission was not granted.");
        return;
      }
      const messaging = await getClientMessaging();
      const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;
      if (!messaging || !vapidKey) {
        setPushStatus(
          "Firebase Cloud Messaging VAPID key is not configured in environment yet. Email/account alerts remain active."
        );
        return;
      }
      const token = await getToken(messaging, { vapidKey });
      const db = getClientFirestore();
      if (token && db) {
        await setDoc(doc(db, "users", user.uid, "pushTokens", token.slice(0, 24)), {
          token,
          updatedAt: new Date().toISOString(),
        });
        setPushStatus("Browser push alerts enabled for your Dealo account.");
      }
    } catch {
      setPushStatus("Could not register push token in this browser.");
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center text-sm text-muted">
        Loading alerts...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <div className="rounded-3xl border border-border bg-pure p-10 text-center space-y-4">
          <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-ivory text-emerald">
            <Bell className="h-6 w-6" />
          </span>
          <h1 className="font-display text-2xl font-extrabold text-obsidian">
            Sign in to manage price alerts
          </h1>
          <p className="text-sm text-muted max-w-md mx-auto">
            Track target prices on exact hardware variants and receive optional Firebase
            Cloud Messaging notifications when verified totals drop.
          </p>
          <Link
            href="/login?next=/alerts"
            className="inline-flex items-center justify-center rounded-xl bg-obsidian px-6 py-3 text-sm font-bold text-pure hover:bg-obsidian/90"
          >
            Sign in with Google
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-obsidian">
            Price Drop Alerts
          </h1>
          <p className="mt-1 text-sm text-muted">
            Active target thresholds stored in your private Firestore alerts collection.
          </p>
        </div>

        <button
          type="button"
          onClick={enablePushNotifications}
          className="inline-flex items-center gap-2 rounded-xl border border-border bg-pure px-4 py-2.5 text-xs font-bold text-obsidian hover:border-obsidian cursor-pointer"
        >
          <BellRing className="h-4 w-4 text-emerald" />
          Enable Push Notifications
        </button>
      </div>

      {pushStatus && (
        <div className="rounded-2xl border border-emerald/25 bg-emerald/10 px-4 py-3 text-xs font-medium text-obsidian">
          {pushStatus}
        </div>
      )}

      {alerts.length === 0 ? (
        <div className="rounded-3xl border border-border bg-pure p-12 text-center space-y-3">
          <p className="font-display text-lg font-bold text-obsidian">No active alerts</p>
          <p className="text-sm text-muted">
            Visit any product page and enter your target INR price to start tracking.
          </p>
          <Link
            href="/search"
            className="inline-block rounded-xl bg-obsidian px-5 py-2.5 text-xs font-bold text-pure"
          >
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="divide-y divide-border rounded-3xl border border-border bg-pure overflow-hidden">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5"
            >
              <div>
                <Link
                  href={`/products/${alert.productSlug}`}
                  className="font-display text-base font-bold text-obsidian hover:text-emerald"
                >
                  {alert.productName}
                </Link>
                <p className="text-xs text-muted">{alert.variantName}</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-left sm:text-right">
                  <p className="text-[11px] text-muted">Target Price</p>
                  <p className="font-display text-base font-extrabold text-emerald">
                    {formatInr(alert.targetPriceInr)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => deletePriceAlert(alert.id)}
                  aria-label="Delete alert"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border text-muted hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
