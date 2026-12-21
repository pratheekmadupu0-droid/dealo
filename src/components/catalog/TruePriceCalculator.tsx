"use client";

import React, { useMemo, useState } from "react";
import { Calculator, CreditCard, Info } from "lucide-react";
import type { CatalogOfferView } from "@/lib/catalog/queries";
import { calculateTruePrice } from "@/lib/catalog/trueprice";
import { formatInr } from "@/lib/catalog/comparison";

const PAYMENT_OPTIONS = [
  { label: "Standard UPI / NetBanking / Cash", bank: "" },
  { label: "HDFC Bank Credit Card", bank: "HDFC" },
  { label: "ICICI Bank Credit Card", bank: "ICICI" },
  { label: "SBI Credit Card", bank: "SBI" },
  { label: "Axis Bank Credit Card", bank: "Axis" },
];

export function TruePriceCalculator({ offer }: { offer: CatalogOfferView | null }) {
  const [selectedBank, setSelectedBank] = useState("");

  const breakdown = useMemo(() => {
    if (!offer) return null;
    return calculateTruePrice({
      basePrice: offer.price,
      mandatoryDeliveryFee: offer.shippingCost,
      mandatoryPlatformFee: offer.platformFeeInr,
      immediateDiscount: 0,
      cardOffers: offer.cardDiscounts,
      exchangeOffer: offer.exchangeOffer,
      membershipOffer: offer.membershipOffer,
      selectedCardBank: selectedBank || null,
    });
  }, [offer, selectedBank]);

  if (!offer || !breakdown) {
    return null;
  }

  return (
    <div className="rounded-3xl border border-border bg-pure p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-violet/10 text-violet">
            <Calculator className="h-4 w-4" />
          </span>
          <div>
            <h3 className="font-display text-base font-bold text-navy">
              Dealo TruePrice Calculator
            </h3>
            <p className="text-xs text-muted">
              Actual payable cost for {offer.retailerName} (base + mandatory delivery &amp;
              platform fees)
            </p>
          </div>
        </div>

        <div className="text-right">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
            {breakdown.effectiveWithSelectedCardInr !== null
              ? `With ${selectedBank} Card`
              : "Universal TruePrice"}
          </p>
          <p className="font-display text-2xl font-extrabold text-savings">
            {breakdown.effectiveWithSelectedCardInr !== null
              ? formatInr(breakdown.effectiveWithSelectedCardInr)
              : breakdown.displayEffectivePayable}
          </p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 items-end">
        <div>
          <label
            htmlFor="trueprice-card-select"
            className="flex items-center gap-1.5 text-xs font-semibold text-navy mb-1.5"
          >
            <CreditCard className="h-3.5 w-3.5 text-violet" />
            Select Payment Method (Optional Conditional Check)
          </label>
          <select
            id="trueprice-card-select"
            value={selectedBank}
            onChange={(e) => setSelectedBank(e.target.value)}
            className="w-full rounded-xl border border-border bg-ivory px-3.5 py-2 text-xs font-semibold text-navy focus:border-violet focus:outline-none"
          >
            {PAYMENT_OPTIONS.map((opt) => (
              <option key={opt.label} value={opt.bank}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="rounded-xl bg-ivory px-3.5 py-2.5 text-xs text-navy space-y-1">
          {breakdown.explanationLines.map((line, i) => (
            <p key={i} className="leading-snug">
              • {line}
            </p>
          ))}
        </div>
      </div>

      {(offer.exchangeOffer || offer.membershipOffer) && (
        <div className="flex items-start gap-2 rounded-xl border border-border bg-ivory/60 px-3.5 py-2.5 text-[11px] text-muted">
          <Info className="mt-0.5 h-3.5 w-3.5 text-violet shrink-0" />
          <span>
            Separate conditional offers (not included in universal TruePrice):{" "}
            {[offer.exchangeOffer, offer.membershipOffer].filter(Boolean).join(" · ")}
          </span>
        </div>
      )}
    </div>
  );
}
