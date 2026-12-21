"use client";

import React, { useState } from "react";
import Link from "next/link";
import { LogOut, ShieldCheck, Upload, User } from "lucide-react";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { updateProfile } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { useAuth } from "@/components/providers/AuthProvider";
import { getClientFirestore, getClientStorage } from "@/lib/firebase/client";

export default function ProfilePage() {
  const {
    user,
    loading,
    wishlist,
    alerts,
    analyticsConsent,
    setAnalyticsConsent,
    signOut,
  } = useAuth();
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);

  async function handleAvatarUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    if (file.size > 5 * 1024 * 1024 || !/^image\/(jpeg|png|webp|avif)$/.test(file.type)) {
      setUploadNotice("Please choose a JPEG, PNG, WebP, or AVIF image under 5 MB.");
      return;
    }

    const storage = getClientStorage();
    if (!storage) {
      setUploadNotice("Firebase Cloud Storage is not configured yet.");
      return;
    }

    try {
      const storageRef = ref(storage, `users/${user.uid}/avatar/${Date.now()}-${file.name}`);
      await uploadBytes(storageRef, file, { contentType: file.type });
      const url = await getDownloadURL(storageRef);
      await updateProfile(user, { photoURL: url });
      const db = getClientFirestore();
      if (db) {
        await setDoc(doc(db, "users", user.uid), { photoURL: url }, { merge: true });
      }
      setUploadNotice("Profile photo updated in Firebase Cloud Storage.");
    } catch {
      setUploadNotice("Avatar upload failed. Check Firebase Storage rules and configuration.");
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center text-sm text-muted">
        Loading profile...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <div className="rounded-3xl border border-border bg-pure p-10 text-center space-y-4">
          <User className="mx-auto h-10 w-10 text-emerald" />
          <h1 className="font-display text-2xl font-extrabold text-obsidian">
            Customer Profile
          </h1>
          <p className="text-sm text-muted">
            Sign in with Google to manage your saved items, price alert preferences, and
            privacy settings.
          </p>
          <Link
            href="/login?next=/profile"
            className="inline-block rounded-xl bg-obsidian px-6 py-3 text-sm font-bold text-pure"
          >
            Sign in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div className="rounded-3xl border border-border bg-pure p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          {user.photoURL ? (
            <img
              src={user.photoURL}
              alt={user.displayName || "Profile"}
              className="h-16 w-16 rounded-2xl object-cover border border-border"
            />
          ) : (
            <div className="h-16 w-16 rounded-2xl bg-violet text-pure flex items-center justify-center font-display text-xl font-bold">
              {(user.displayName || user.email || "U")[0]?.toUpperCase()}
            </div>
          )}

          <div>
            <h1 className="font-display text-2xl font-extrabold text-obsidian">
              {user.displayName || "Dealo Shopper"}
            </h1>
            <p className="text-sm text-muted">{user.email}</p>
            <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-emerald">
              <ShieldCheck className="h-3.5 w-3.5" />
              Firebase Verified Account
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-2 rounded-xl border border-border bg-ivory px-3.5 py-2 text-xs font-semibold text-obsidian hover:border-obsidian cursor-pointer">
            <Upload className="h-3.5 w-3.5" />
            Upload Photo
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="hidden"
              onChange={handleAvatarUpload}
            />
          </label>
          <button
            type="button"
            onClick={() => signOut()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3.5 py-2 text-xs font-semibold text-obsidian hover:bg-ivory cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign out
          </button>
        </div>
      </div>

      {uploadNotice && (
        <div className="rounded-2xl border border-border bg-pure px-4 py-3 text-xs font-medium text-obsidian">
          {uploadNotice}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Link
          href="/wishlist"
          className="rounded-2xl border border-border bg-pure p-5 hover:border-obsidian transition-colors"
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">
            Saved Wishlist
          </p>
          <p className="mt-2 font-display text-3xl font-extrabold text-obsidian">
            {wishlist.length}
          </p>
          <p className="mt-1 text-xs text-emerald font-semibold">Manage saved variants →</p>
        </Link>

        <Link
          href="/alerts"
          className="rounded-2xl border border-border bg-pure p-5 hover:border-obsidian transition-colors"
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">
            Active Price Alerts
          </p>
          <p className="mt-2 font-display text-3xl font-extrabold text-obsidian">
            {alerts.length}
          </p>
          <p className="mt-1 text-xs text-emerald font-semibold">Manage price thresholds →</p>
        </Link>
      </div>

      <div className="rounded-3xl border border-border bg-pure p-6 space-y-3">
        <h2 className="font-display text-lg font-bold text-obsidian">
          Privacy &amp; Analytics Preferences
        </h2>
        <p className="text-xs text-muted">
          Control optional Firebase Analytics measurement for your browser session.
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setAnalyticsConsent("granted")}
            className={`rounded-xl px-4 py-2 text-xs font-bold cursor-pointer ${
              analyticsConsent === "granted"
                ? "bg-violet text-pure"
                : "border border-border bg-porcelain text-obsidian"
            }`}
          >
            Allow Analytics
          </button>
          <button
            type="button"
            onClick={() => setAnalyticsConsent("denied")}
            className={`rounded-xl px-4 py-2 text-xs font-bold cursor-pointer ${
              analyticsConsent === "denied"
                ? "bg-obsidian text-pure"
                : "border border-border bg-ivory text-obsidian"
            }`}
          >
            Essential Only
          </button>
        </div>
      </div>
    </div>
  );
}
