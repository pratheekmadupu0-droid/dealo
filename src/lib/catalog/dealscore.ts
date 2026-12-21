export interface DealScoreFactor {
  key: "priceCompetitiveness" | "historicalValue" | "retailerReliability" | "warrantyAndDelivery";
  label: string;
  weightPct: number;
  scoreOutOf100: number | null;
  weightedPoints: number;
  explanation: string;
}

export interface DealScoreInput {
  offerEffectivePrice: number | null;
  lowestComparablePrice: number | null;
  highestComparablePrice: number | null;
  historicalLowPrice: number | null;
  historicalAveragePrice: number | null;
  retailerReliabilityOutOf5: number | null;
  hasOfficialWarranty: boolean | null;
  deliveryDays: number | null;
}

export interface DealScoreResult {
  score: number | null;
  confidence: "HIGH" | "MEDIUM" | "INSUFFICIENT_DATA";
  verdict: string;
  factors: DealScoreFactor[];
}

function clamp(val: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, Math.round(val)));
}

/**
 * Transparent 0-100 DealScore calculator:
 * - 40% Price Competitiveness
 * - 25% Historical Price Value
 * - 20% Retailer Reliability
 * - 15% Warranty & Delivery
 * Never influenced by affiliate commission rates or sponsored flags.
 */
export function computeDealScore(input: DealScoreInput): DealScoreResult {
  const factors: DealScoreFactor[] = [];
  let availableWeight = 0;
  let earnedWeighted = 0;

  // 1. Price Competitiveness (40%)
  if (
    input.offerEffectivePrice !== null &&
    input.lowestComparablePrice !== null &&
    input.lowestComparablePrice > 0
  ) {
    const spread =
      input.highestComparablePrice && input.highestComparablePrice > input.lowestComparablePrice
        ? input.highestComparablePrice - input.lowestComparablePrice
        : input.lowestComparablePrice * 0.15;
    const diff = Math.max(0, input.offerEffectivePrice - input.lowestComparablePrice);
    const raw = spread > 0 ? 100 - (diff / spread) * 60 : 100;
    const score = clamp(raw, 20, 100);
    const weighted = Number(((score * 40) / 100).toFixed(1));
    availableWeight += 40;
    earnedWeighted += weighted;
    factors.push({
      key: "priceCompetitiveness",
      label: "Price Competitiveness",
      weightPct: 40,
      scoreOutOf100: score,
      weightedPoints: weighted,
      explanation:
        diff === 0
          ? "Matches the lowest verified total cost among comparable retailers."
          : `₹${Math.round(diff).toLocaleString("en-IN")} above the lowest comparable verified offer.`,
    });
  } else {
    factors.push({
      key: "priceCompetitiveness",
      label: "Price Competitiveness",
      weightPct: 40,
      scoreOutOf100: null,
      weightedPoints: 0,
      explanation: "Insufficient comparable verified pricing data.",
    });
  }

  // 2. Historical Price Value (25%)
  if (
    input.offerEffectivePrice !== null &&
    input.historicalLowPrice !== null &&
    input.historicalAveragePrice !== null &&
    input.historicalAveragePrice > 0
  ) {
    const vsAvg =
      ((input.historicalAveragePrice - input.offerEffectivePrice) /
        input.historicalAveragePrice) *
      100;
    const nearLowBonus =
      input.offerEffectivePrice <= input.historicalLowPrice * 1.02 ? 20 : 0;
    const score = clamp(65 + vsAvg * 1.8 + nearLowBonus, 15, 100);
    const weighted = Number(((score * 25) / 100).toFixed(1));
    availableWeight += 25;
    earnedWeighted += weighted;
    factors.push({
      key: "historicalValue",
      label: "Historical Price Value",
      weightPct: 25,
      scoreOutOf100: score,
      weightedPoints: weighted,
      explanation:
        input.offerEffectivePrice <= input.historicalLowPrice
          ? "At or below the lowest recorded price observation."
          : `Compared against historical average of ₹${Math.round(
              input.historicalAveragePrice
            ).toLocaleString("en-IN")}.`,
    });
  } else {
    factors.push({
      key: "historicalValue",
      label: "Historical Price Value",
      weightPct: 25,
      scoreOutOf100: null,
      weightedPoints: 0,
      explanation: "Insufficient stored price history checkpoints.",
    });
  }

  // 3. Retailer Reliability (20%)
  if (input.retailerReliabilityOutOf5 !== null && input.retailerReliabilityOutOf5 > 0) {
    const score = clamp((input.retailerReliabilityOutOf5 / 5) * 100, 20, 100);
    const weighted = Number(((score * 20) / 100).toFixed(1));
    availableWeight += 20;
    earnedWeighted += weighted;
    factors.push({
      key: "retailerReliability",
      label: "Retailer Reliability",
      weightPct: 20,
      scoreOutOf100: score,
      weightedPoints: weighted,
      explanation: `Authorized merchant reliability rating ${input.retailerReliabilityOutOf5.toFixed(
        1
      )}/5.0.`,
    });
  } else {
    factors.push({
      key: "retailerReliability",
      label: "Retailer Reliability",
      weightPct: 20,
      scoreOutOf100: null,
      weightedPoints: 0,
      explanation: "Retailer reliability data pending verification.",
    });
  }

  // 4. Warranty & Delivery (15%)
  if (input.hasOfficialWarranty !== null || input.deliveryDays !== null) {
    const warrantyPts = input.hasOfficialWarranty ? 60 : 25;
    const speedPts =
      input.deliveryDays === null
        ? 25
        : input.deliveryDays <= 1
        ? 40
        : input.deliveryDays <= 3
        ? 34
        : 22;
    const score = clamp(warrantyPts + speedPts, 20, 100);
    const weighted = Number(((score * 15) / 100).toFixed(1));
    availableWeight += 15;
    earnedWeighted += weighted;
    factors.push({
      key: "warrantyAndDelivery",
      label: "Warranty & Delivery",
      weightPct: 15,
      scoreOutOf100: score,
      weightedPoints: weighted,
      explanation: `${
        input.hasOfficialWarranty ? "Official brand warranty verified" : "Verify warranty terms"
      }${input.deliveryDays !== null ? ` · Est. ${input.deliveryDays}-day delivery` : ""}.`,
    });
  } else {
    factors.push({
      key: "warrantyAndDelivery",
      label: "Warranty & Delivery",
      weightPct: 15,
      scoreOutOf100: null,
      weightedPoints: 0,
      explanation: "Warranty & delivery metadata missing.",
    });
  }

  if (availableWeight < 40) {
    return {
      score: null,
      confidence: "INSUFFICIENT_DATA",
      verdict: "Insufficient verified data to compute DealScore",
      factors,
    };
  }

  const normalizedScore = clamp((earnedWeighted / availableWeight) * 100);
  const confidence: DealScoreResult["confidence"] =
    availableWeight >= 85 ? "HIGH" : "MEDIUM";
  const verdict =
    normalizedScore >= 85
      ? "Strong Buy — Verified Value"
      : normalizedScore >= 70
      ? "Fair Market Offer"
      : "Compare Alternatives";

  return {
    score: normalizedScore,
    confidence,
    verdict,
    factors,
  };
}
