"use client";

import React, { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ShieldCheck, AlertCircle } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { DealoLogo } from "@/components/brand/DealoLogo";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/profile";
  const { user, firebaseReady, signInWithGoogle } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleGoogleLogin() {
    setError(null);
    setBusy(true);
    try {
      const signedIn = await signInWithGoogle();
      if (signedIn) {
        router.push(nextPath.startsWith("/") ? nextPath : "/profile");
      } else {
        setError("Firebase Authentication is not configured in environment variables yet.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in was cancelled or failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-3xl border border-border bg-pure p-8 shadow-sm space-y-6">
        <div className="space-y-2">
          <DealoLogo variant="dark" size="md" />
          <h1 className="pt-2 font-display text-2xl font-extrabold text-obsidian">
            Sign in to your Dealo account
          </h1>
          <p className="text-sm text-muted">
            Sync your saved wishlist, price drop alerts, and shopping preferences securely
            with Firebase Authentication.
          </p>
        </div>

        {!firebaseReady && (
          <div className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              Firebase client keys (`NEXT_PUBLIC_FIREBASE_*`) are not yet configured in{" "}
              <code>.env.local</code>. Browsing and price comparisons remain available
              without signing in.
            </span>
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        {user ? (
          <div className="space-y-3 rounded-2xl bg-ivory p-4 text-sm">
            <p className="font-semibold text-obsidian">
              Signed in as {user.displayName || user.email}
            </p>
            <button
              type="button"
              onClick={() => router.push("/profile")}
              className="w-full rounded-xl bg-obsidian px-4 py-2.5 text-xs font-bold text-pure cursor-pointer"
            >
              Go to Profile
            </button>
          </div>
        ) : (
          <button
            type="button"
            disabled={busy || !firebaseReady}
            onClick={handleGoogleLogin}
            className="w-full inline-flex items-center justify-center gap-3 rounded-xl bg-obsidian px-5 py-3 text-sm font-bold text-pure hover:bg-obsidian/90 disabled:opacity-50 transition-colors cursor-pointer"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#C2A7FF"
                d="M21.35 11.1h-9.17v2.98h5.27c-.23 1.38-1.58 4.05-5.27 4.05-3.17 0-5.76-2.63-5.76-5.88s2.59-5.88 5.76-5.88c1.81 0 3.02.77 3.71 1.43l2.53-2.44C16.8 3.85 14.7 3 12.18 3 7.21 3 3.18 7.03 3.18 12s4.03 9 9 9c5.19 0 8.64-3.65 8.64-8.79 0-.59-.06-1.04-.14-1.11Z"
              />
            </svg>
            {busy ? "Signing in..." : "Continue with Google"}
          </button>
        )}

        <p className="flex items-center gap-1.5 text-[11px] text-muted">
          <ShieldCheck className="h-4 w-4 text-emerald shrink-0" />
          Protected by Firebase Auth. Anonymous browsing does not require an account.
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-4 py-16 text-center text-sm text-muted">
          Loading sign in...
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
