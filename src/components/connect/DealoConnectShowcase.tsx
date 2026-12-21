"use client";

import React from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, CheckCircle2, Handshake } from "lucide-react";
import { formatInr } from "@/lib/catalog/comparison";

export interface ConnectShowcaseQuote {
  merchantName: string;
  payableInr: number;
  deliveryLabel: string;
  isBest?: boolean;
}

export function DealoConnectShowcase({
  liveRequest,
}: {
  liveRequest?: {
    productTitle: string;
    targetBudgetInr: number;
    city: string;
    quotes: ConnectShowcaseQuote[];
  } | null;
}) {
  const isLive = Boolean(liveRequest && liveRequest.quotes.length > 0);
  const displayProduct = liveRequest?.productTitle || "Flagship 256GB Smartphone";
  const displayBudget = liveRequest?.targetBudgetInr || 95000;
  const displayCity = liveRequest?.city || "Hyderabad";

  const offers: ConnectShowcaseQuote[] = isLive
    ? liveRequest!.quotes
    : [
        {
          merchantName: "Verified Local Store",
          payableInr: 94200,
          deliveryLabel: "Same-day pickup · GST invoice",
          isBest: true,
        },
        {
          merchantName: "Authorized Online Seller",
          payableInr: 95900,
          deliveryLabel: "24-hr insured delivery",
        },
        {
          merchantName: "Regional Electronics Hub",
          payableInr: 96500,
          deliveryLabel: "Store pickup + setup",
        },
      ];

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#080811] via-[#101027] to-[#1A1240] p-7 sm:p-10 text-porcelain">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-violet/25 blur-[110px]"
      />

      <div className="relative grid gap-8 lg:grid-cols-12 items-center">
        {/* Left: Editorial Copy + Action */}
        <div className="lg:col-span-5 space-y-5">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-lavender">
              Dealo Connect
            </span>
            {!isLive && (
              <span className="rounded-full border border-pure/15 px-2.5 py-0.5 text-[10px] font-medium text-porcelain/70">
                Illustrative Sequence
              </span>
            )}
          </div>

          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-pure leading-tight">
            You name the price.{" "}
            <span className="text-lavender">Sellers make the offer.</span>
          </h2>

          <p className="text-sm text-porcelain/75 leading-relaxed">
            Post your target budget and city/PIN. Participating online and local merchants
            compete with binding quotations sorted strictly by TruePrice payable total.
          </p>

          <Link
            href="/connect"
            className="inline-flex items-center gap-2 rounded-full bg-violet px-6 py-3.5 text-sm font-bold text-pure hover:bg-violet/90 transition-colors"
          >
            <Handshake className="h-4 w-4" />
            Request a Deal
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Right: Converging Negotiation Choreography */}
        <div className="lg:col-span-7 space-y-4">
          {/* Central Customer Request */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="rounded-2xl border border-lavender/30 bg-pure/10 p-4 backdrop-blur-md flex flex-wrap items-center justify-between gap-3"
          >
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-lavender">
                Buyer Deal Request · {displayCity}
              </p>
              <p className="font-display text-base font-bold text-pure">
                {displayProduct}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-porcelain/70">Target Budget</p>
              <p className="font-display text-lg font-extrabold text-pure">
                {formatInr(displayBudget)}
              </p>
            </div>
          </motion.div>

          {/* Converging Retailer Quotes */}
          <div className="grid gap-3 sm:grid-cols-3">
            {offers.map((offer, idx) => (
              <motion.div
                key={offer.merchantName}
                initial={{ opacity: 0, x: idx === 0 ? -18 : idx === 2 ? 18 : 0, y: 14 }}
                whileInView={{ opacity: 1, x: 0, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: 0.12 * idx }}
                className={`rounded-2xl p-4 border transition-colors ${
                  offer.isBest
                    ? "border-savings/60 bg-savings/15"
                    : "border-pure/15 bg-pure/6"
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] font-bold text-porcelain/90 truncate">
                    {offer.merchantName}
                  </span>
                  {offer.isBest && (
                    <CheckCircle2 className="h-3.5 w-3.5 text-savings shrink-0" />
                  )}
                </div>
                <p className="mt-2 font-display text-lg font-extrabold text-pure">
                  {formatInr(offer.payableInr)}
                </p>
                <p className="mt-1 text-[11px] text-porcelain/70">{offer.deliveryLabel}</p>
              </motion.div>
            ))}
          </div>

          {/* Sculpted Dealo Handshake Agreement Emblem */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.35 }}
            className="flex items-center justify-between gap-4 rounded-2xl border border-pure/15 bg-[#080811]/75 px-5 py-3"
          >
            <img
              src="/images/dealo-logo-dark.png"
              alt="Dealo handshake agreement"
              className="h-7 w-auto object-contain"
            />
            <span className="text-xs font-semibold text-lavender">
              Best eligible offer locks on buyer acceptance
            </span>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
