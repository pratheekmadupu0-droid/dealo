"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight, CreditCard, Info } from "lucide-react";
import type { CatalogProductView } from "@/lib/catalog/queries";
import { calculateTruePrice } from "@/lib/catalog/trueprice";
import { formatInr } from "@/lib/catalog/comparison";

const CARD_CHOICES = [
  { label: "Standard UPI / NetBanking", bank: "" },
  { label: "ICICI Credit Card", bank: "ICICI" },
  { label: "HDFC Credit Card", bank: "HDFC" },
  { label: "Axis Credit Card", bank: "Axis" },
];

export function TruePriceShowcase({ product }: { product: CatalogProductView | undefined }) {
  const [selectedBank, setSelectedBank] = useState("");
  const offer = product?.variants[0]?.lowestOffer ?? null;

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

  if (!product || !offer || !breakdown) return null;

  const finalPayable =
    breakdown.effectiveWithSelectedCardInr ?? breakdown.effectivePayableInr;

  return (
    <div className="rounded-3xl border border-border bg-pure p-6 sm:p-10 grid gap-8 lg:grid-cols-12 items-center">
      <div className="lg:col-span-5 flex flex-col items-center justify-center rounded-2xl bg-porcelain p-6 space-y-3">
        <img
          src={product.primaryImageUrl}
          alt={product.name}
          className="h-44 w-full object-contain"
        />
        <p className="text-xs font-semibold text-obsidian">{product.name}</p>
        <p className="text-[11px] text-muted">{product.variants[0]?.variantName}</p>
      </div>

      <div className="lg:col-span-7 space-y-5">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-violet">
            Dealo TruePrice Breakdown
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-obsidian">
            Listed Price vs. What You Actually Pay
          </h2>
          <p className="text-sm text-muted">
            Mandatory shipping and platform fees are included automatically. Conditional
            bank offers apply only when you select an eligible payment card.
          </p>
        </div>

        {/* Interactive Payment Selector */}
        <div className="flex flex-wrap gap-2">
          {CARD_CHOICES.map((choice) => (
            <button
              key={choice.label}
              type="button"
              onClick={() => setSelectedBank(choice.bank)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                selectedBank === choice.bank
                  ? "bg-violet text-pure"
                  : "border border-border bg-porcelain text-obsidian hover:border-violet"
              }`}
            >
              <CreditCard className="h-3.5 w-3.5" />
              {choice.label}
            </button>
          ))}
        </div>

        {/* Animated Price Breakdown */}
        <div className="rounded-2xl border border-border bg-porcelain/70 p-4 space-y-2.5 text-sm">
          <div className="flex justify-between">
            <span className="text-muted">
              Listed Price ({offer.retailerName})
            </span>
            <span className="font-bold text-obsidian">
              {breakdown.basePrice !== null ? formatInr(breakdown.basePrice) : "Check Price"}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-muted">Mandatory Delivery</span>
            <span className="font-semibold text-obsidian">
              {breakdown.mandatoryDeliveryFee === 0
                ? "₹0 (Free)"
                : formatInr(breakdown.mandatoryDeliveryFee)}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-muted">Mandatory Platform / Handling Fee</span>
            <span className="font-semibold text-obsidian">
              {formatInr(breakdown.mandatoryPlatformFee)}
            </span>
          </div>

          <AnimatePresence mode="wait">
            {breakdown.selectedCardDiscountInr > 0 && (
              <motion.div
                key={selectedBank}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className="flex justify-between text-savings font-semibold"
              >
                <span>Eligible {selectedBank} Instant Discount</span>
                <span>−{formatInr(breakdown.selectedCardDiscountInr)}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="border-t border-border pt-3 flex items-baseline justify-between">
            <span className="font-display text-sm font-bold text-obsidian">
              Actual Payable TruePrice
            </span>
            <motion.span
              key={finalPayable ?? "check"}
              initial={{ scale: 0.96, opacity: 0.7 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.2 }}
              className="font-display text-2xl font-extrabold text-savings"
            >
              {finalPayable !== null ? formatInr(finalPayable) : "Check Price"}
            </motion.span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="inline-flex items-center gap-1.5 text-[11px] text-muted">
            <Info className="h-3.5 w-3.5 text-violet" />
            Delayed cashback &amp; exchange offers are kept separate from payable TruePrice.
          </p>
          <Link
            href={`/products/${product.slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-violet hover:underline"
          >
            Inspect Full Calculator
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
