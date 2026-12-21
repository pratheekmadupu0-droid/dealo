"use client";

import React from "react";
import Link from "next/link";
import { PlayCircle } from "lucide-react";
import { DealoLogo } from "@/components/brand/DealoLogo";
import { useAuth } from "@/components/providers/AuthProvider";

export function Footer() {
  const { analyticsConsent, setAnalyticsConsent } = useAuth();

  function handleReplayIntro() {
    if (typeof window !== "undefined") {
      window.sessionStorage.removeItem("dealo_intro_seen_v1");
      window.dispatchEvent(new CustomEvent("dealo:replay-intro"));
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  return (
    <footer className="mt-auto border-t border-pure/10 bg-[#080811] text-porcelain">
      {analyticsConsent === "unset" && (
        <div className="border-b border-pure/10 bg-[#101027]/90 px-4 py-3 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-7xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-porcelain/80">
              Dealo uses optional Firebase Analytics to improve search relevance and page
              performance. Price alerts and wishlists work regardless of analytics consent.
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setAnalyticsConsent("denied")}
                className="rounded-lg border border-pure/20 px-3 py-1.5 text-xs font-medium text-porcelain hover:bg-pure/10 cursor-pointer"
              >
                Essential Only
              </button>
              <button
                type="button"
                onClick={() => setAnalyticsConsent("granted")}
                className="rounded-lg bg-violet px-3 py-1.5 text-xs font-semibold text-pure hover:bg-violet/90 cursor-pointer"
              >
                Accept Analytics
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="space-y-4">
            <DealoLogo variant="light" size="md" showTagline />
            <p className="text-xs font-semibold uppercase tracking-wider text-lavender">
              The Art of the Deal
            </p>
            <p className="text-sm leading-relaxed text-porcelain/70">
              Compare smarter. Negotiate better. Shop with confidence across India&apos;s
              verified online and local retailers.
            </p>
            <button
              type="button"
              onClick={handleReplayIntro}
              className="inline-flex items-center gap-1.5 rounded-full border border-pure/20 px-3.5 py-1.5 text-xs font-semibold text-porcelain/85 hover:border-lavender hover:text-pure transition-colors cursor-pointer"
            >
              <PlayCircle className="h-3.5 w-3.5 text-lavender" />
              Replay Brand Intro
            </button>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-lavender">
              Services
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-porcelain/75">
              <li>
                <Link href="/compare" className="hover:text-pure">
                  Dealo Compare
                </Link>
              </li>
              <li>
                <Link href="/connect" className="hover:text-pure">
                  Dealo Connect
                </Link>
              </li>
              <li>
                <Link href="/assistant" className="hover:text-pure">
                  Dealo AI
                </Link>
              </li>
              <li>
                <Link href="/lens" className="hover:text-pure">
                  Dealo Lens
                </Link>
              </li>
              <li>
                <Link href="/local" className="hover:text-pure">
                  Local Retailers
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-lavender">
              Intelligence
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-porcelain/75">
              <li>
                <Link href="/price-history" className="hover:text-pure">
                  Dealo Track
                </Link>
              </li>
              <li>
                <Link href="/alerts" className="hover:text-pure">
                  Price Alerts
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-pure">
                  Wishlist
                </Link>
              </li>
              <li>
                <Link href="/guides" className="hover:text-pure">
                  Buying Guides
                </Link>
              </li>
              <li>
                <Link href="/business" className="hover:text-pure">
                  Dealo Business
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-lavender">
              Transparency
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-porcelain/75">
              <li>
                <Link href="/about" className="hover:text-pure">
                  About Dealo
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-pure">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/affiliate-disclosure" className="hover:text-pure">
                  Affiliate Disclosure
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-pure">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-pure">
                  Terms &amp; Conditions
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-pure/10 pt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-xs text-porcelain/55">
          <p>
            Dealo is a price comparison, negotiation, and referral platform. Commissions
            from qualifying partner links never influence DealScore rankings.
          </p>
          <p>© {new Date().getFullYear()} Dealo. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
