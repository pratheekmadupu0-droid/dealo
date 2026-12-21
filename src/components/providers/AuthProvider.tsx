"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";
import {
  getClientAuth,
  getClientFirestore,
  getConsentedAnalytics,
  getGoogleProvider,
  isFirebaseClientConfigured,
} from "@/lib/firebase/client";

export interface WishlistItem {
  id: string;
  productId: string;
  variantId: string;
  productSlug: string;
  productName: string;
  variantName: string;
  imageUrl: string;
  brandName: string;
  addedAt: string;
}

export interface PriceAlertItem {
  id: string;
  productId: string;
  variantId: string;
  productSlug: string;
  productName: string;
  variantName: string;
  targetPriceInr: number;
  isActive: boolean;
  createdAt: string;
}

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  firebaseReady: boolean;
  wishlist: WishlistItem[];
  alerts: PriceAlertItem[];
  analyticsConsent: "granted" | "denied" | "unset";
  setAnalyticsConsent: (consent: "granted" | "denied") => void;
  signInWithGoogle: () => Promise<User | null>;
  signOut: () => Promise<void>;
  toggleWishlist: (item: Omit<WishlistItem, "id" | "addedAt">) => Promise<boolean>;
  isInWishlist: (variantId: string) => boolean;
  savePriceAlert: (item: Omit<PriceAlertItem, "id" | "createdAt">) => Promise<boolean>;
  deletePriceAlert: (alertId: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [firebaseReady, setFirebaseReady] = useState(false);
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [alerts, setAlerts] = useState<PriceAlertItem[]>([]);
  const [analyticsConsent, setConsentState] = useState<"granted" | "denied" | "unset">("unset");

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      const storedConsent = window.localStorage.getItem("dealo_analytics_consent");
      if (storedConsent === "granted" || storedConsent === "denied") {
        setConsentState(storedConsent);
        if (storedConsent === "granted") {
          void getConsentedAnalytics();
        }
      }

      const configured = isFirebaseClientConfigured();
      setFirebaseReady(configured);
      if (!configured) {
        setLoading(false);
      }
    });

    const configured = isFirebaseClientConfigured();
    if (!configured) {
      return () => {
        active = false;
      };
    }

    const auth = getClientAuth();
    if (!auth) {
      return () => {
        active = false;
      };
    }

    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setLoading(false);

      if (nextUser) {
        const db = getClientFirestore();
        if (db) {
          await setDoc(
            doc(db, "users", nextUser.uid),
            {
              uid: nextUser.uid,
              email: nextUser.email ?? null,
              displayName: nextUser.displayName ?? null,
              photoURL: nextUser.photoURL ?? null,
              role: "customer",
              updatedAt: serverTimestamp(),
            },
            { merge: true }
          ).catch(() => {});
        }
      } else {
        setWishlist([]);
        setAlerts([]);
      }
    });

    return () => {
      active = false;
      unsub();
    };
  }, []);

  useEffect(() => {
    if (!user) return;
    const db = getClientFirestore();
    if (!db) return;

    const unsubWishlist = onSnapshot(
      collection(db, "users", user.uid, "wishlist"),
      (snap) => {
        setWishlist(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<WishlistItem, "id">),
          }))
        );
      },
      () => {}
    );

    const unsubAlerts = onSnapshot(
      collection(db, "users", user.uid, "alerts"),
      (snap) => {
        setAlerts(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<PriceAlertItem, "id">),
          }))
        );
      },
      () => {}
    );

    return () => {
      unsubWishlist();
      unsubAlerts();
    };
  }, [user]);

  const setAnalyticsConsent = useCallback((consent: "granted" | "denied") => {
    window.localStorage.setItem("dealo_analytics_consent", consent);
    setConsentState(consent);
    if (consent === "granted") {
      void getConsentedAnalytics();
    }
  }, []);

  const signInWithGoogle = useCallback(async () => {
    const auth = getClientAuth();
    if (!auth) return null;
    const result = await signInWithPopup(auth, getGoogleProvider());
    return result.user;
  }, []);

  const signOut = useCallback(async () => {
    const auth = getClientAuth();
    if (auth) {
      await firebaseSignOut(auth);
    }
  }, []);

  const toggleWishlist = useCallback(
    async (item: Omit<WishlistItem, "id" | "addedAt">) => {
      if (!user) return false;
      const db = getClientFirestore();
      if (!db) return false;

      const ref = doc(db, "users", user.uid, "wishlist", item.variantId);
      const exists = wishlist.some((w) => w.variantId === item.variantId);
      if (exists) {
        await deleteDoc(ref);
      } else {
        await setDoc(ref, {
          ...item,
          addedAt: new Date().toISOString(),
        });
      }
      return true;
    },
    [user, wishlist]
  );

  const isInWishlist = useCallback(
    (variantId: string) => wishlist.some((w) => w.variantId === variantId),
    [wishlist]
  );

  const savePriceAlert = useCallback(
    async (item: Omit<PriceAlertItem, "id" | "createdAt">) => {
      if (!user) return false;
      const db = getClientFirestore();
      if (!db) return false;

      const ref = doc(db, "users", user.uid, "alerts", item.variantId);
      await setDoc(ref, {
        ...item,
        createdAt: new Date().toISOString(),
      });
      return true;
    },
    [user]
  );

  const deletePriceAlert = useCallback(
    async (alertId: string) => {
      if (!user) return;
      const db = getClientFirestore();
      if (!db) return;
      await deleteDoc(doc(db, "users", user.uid, "alerts", alertId));
    },
    [user]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        firebaseReady,
        wishlist,
        alerts,
        analyticsConsent,
        setAnalyticsConsent,
        signInWithGoogle,
        signOut,
        toggleWishlist,
        isInWishlist,
        savePriceAlert,
        deletePriceAlert,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }
  return ctx;
}
