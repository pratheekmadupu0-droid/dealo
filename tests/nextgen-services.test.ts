import { describe, it, expect } from "vitest";
import { calculateTruePrice } from "@/lib/catalog/trueprice";
import { computeDealScore } from "@/lib/catalog/dealscore";

describe("Dealo TruePrice Calculator", () => {
  it("calculates base + delivery + platform fee - immediate discount and excludes conditional card offers by default", () => {
    const res = calculateTruePrice({
      basePrice: 100000,
      mandatoryDeliveryFee: 99,
      mandatoryPlatformFee: 49,
      immediateDiscount: 500,
      cardOffers: [
        { bank: "HDFC Bank", description: "Instant ₹5,000 card discount", discountAmount: 5000 },
      ],
      exchangeOffer: "Up to ₹25,000 exchange",
    });

    expect(res.isVerified).toBe(true);
    expect(res.effectivePayableInr).toBe(99648);
    expect(res.selectedCardDiscountInr).toBe(0);
    expect(res.effectiveWithSelectedCardInr).toBeNull();
    expect(res.conditionalOffers.cards).toHaveLength(1);
  });

  it("applies selected card discount only when customer picks an eligible card", () => {
    const res = calculateTruePrice({
      basePrice: 100000,
      mandatoryDeliveryFee: 0,
      mandatoryPlatformFee: 0,
      immediateDiscount: 0,
      cardOffers: [
        { bank: "ICICI Bank", description: "Instant ₹4,000 discount", discountAmount: 4000 },
      ],
      selectedCardBank: "ICICI",
    });

    expect(res.effectivePayableInr).toBe(100000);
    expect(res.selectedCardDiscountInr).toBe(4000);
    expect(res.effectiveWithSelectedCardInr).toBe(96000);
  });

  it("returns Check Price when basePrice is null/unverified", () => {
    const res = calculateTruePrice({
      basePrice: null,
      mandatoryDeliveryFee: 0,
      mandatoryPlatformFee: 0,
      immediateDiscount: 0,
    });
    expect(res.isVerified).toBe(false);
    expect(res.displayEffectivePayable).toBe("Check Price");
  });
});

describe("Dealo DealScore Engine", () => {
  it("computes transparent 0-100 score from weighted factors", () => {
    const res = computeDealScore({
      offerEffectivePrice: 48000,
      lowestComparablePrice: 48000,
      highestComparablePrice: 56000,
      historicalLowPrice: 48000,
      historicalAveragePrice: 55000,
      retailerReliabilityOutOf5: 4.8,
      hasOfficialWarranty: true,
      deliveryDays: 1,
    });

    expect(res.score).not.toBeNull();
    expect(res.score!).toBeGreaterThanOrEqual(85);
    expect(res.confidence).toBe("HIGH");
    expect(res.factors).toHaveLength(4);
  });

  it("reports INSUFFICIENT_DATA when pricing and reliability inputs are missing", () => {
    const res = computeDealScore({
      offerEffectivePrice: null,
      lowestComparablePrice: null,
      highestComparablePrice: null,
      historicalLowPrice: null,
      historicalAveragePrice: null,
      retailerReliabilityOutOf5: null,
      hasOfficialWarranty: null,
      deliveryDays: null,
    });

    expect(res.score).toBeNull();
    expect(res.confidence).toBe("INSUFFICIENT_DATA");
  });
});
