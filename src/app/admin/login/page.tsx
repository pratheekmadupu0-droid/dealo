"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, ShieldAlert, ArrowLeft } from "lucide-react";
import { DealoLogo } from "@/components/brand/DealoLogo";
import { useAuth } from "@/components/providers/AuthProvider";

export default function AdminLoginPage() {
  const router = useRouter();
  const { firebaseReady, signInWithGoogle } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleOwnerSignIn() {
    setError(null);
    setBusy(true);
    try {
      const user = await signInWithGoogle();
      if (!user) {
        setError("Firebase client SDK is not configured in environment variables.");
        return;
      }

      const idToken = await user.getIdToken(true);
      const res = await fetch("/api/admin/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      });

      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Access denied. Only the verified owner account may sign in.");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#080811] text-porcelain flex flex-col justify-center px-4 py-12">
      <div className="mx-auto w-full max-w-md space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-porcelain/70 hover:text-pure"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Return to Dealo storefront
        </Link>

        <div className="rounded-3xl border border-pure/15 bg-[#101027] p-8 shadow-xl space-y-6">
          <div className="flex items-center justify-between">
            <DealoLogo variant="light" size="md" />
            <span className="inline-flex items-center gap-1 rounded-full bg-violet/25 px-3 py-1 text-[11px] font-bold text-lavender">
              <Lock className="h-3 w-3" />
              Owner Portal
            </span>
          </div>

          <div className="space-y-1.5">
            <h1 className="font-display text-2xl font-extrabold text-pure">
              Administrator Sign In
            </h1>
            <p className="text-xs leading-relaxed text-porcelain/70">
              Access is restricted exclusively to the verified Dealo owner account
              configured via server-only <code className="text-lavender">ADMIN_EMAIL</code> and{" "}
              <code className="text-lavender">ADMIN_UID</code>.
            </p>
          </div>

          {!firebaseReady && (
            <div className="flex items-start gap-2 rounded-2xl border border-amber-400/30 bg-amber-500/10 p-3.5 text-xs text-amber-200">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                Firebase client environment variables are not configured yet. Configure{" "}
                <code>.env.local</code> before authenticating.
              </span>
            </div>
          )}

          {error && (
            <div className="rounded-2xl border border-red-400/30 bg-red-500/15 px-4 py-3 text-xs font-medium text-red-200">
              {error}
            </div>
          )}

          <button
            type="button"
            disabled={busy || !firebaseReady}
            onClick={handleOwnerSignIn}
            className="w-full inline-flex items-center justify-center gap-2.5 rounded-xl bg-violet px-5 py-3 text-sm font-bold text-pure hover:bg-violet/90 disabled:opacity-50 transition-colors cursor-pointer"
          >
            {busy ? "Verifying Owner Session..." : "Verify Owner with Google"}
          </button>

          <p className="text-[11px] text-ivory/50 text-center">
            No public registration or password fallback is enabled. All access attempts are
            logged.
          </p>
        </div>
      </div>
    </div>
  );
}
