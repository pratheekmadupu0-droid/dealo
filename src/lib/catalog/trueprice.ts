import { formatInr } from "./comparison";

export interface CardOfferItem {
  bank: string;
  description: string;
  discountAmount: number;
}

export interface TruePriceInput {
  basePrice: number | null;
  mandatoryDeliveryFee: number | null;
  mandatoryPlatformFee: number | null;
  immediateDiscount: number | null;
  cardOffers?: CardOfferItem[];
  exchangeOffer?: string | null;
  membershipOffer?: string | null;
  selectedCardBank?: string | null;
}

export interface TruePriceBreakdown {
  isVerified: boolean;
  basePrice: number | null;
  mandatoryDeliveryFee: number;
  mandatoryPlatformFee: number;
  immediateDiscount: number;
  effectivePayableInr: number | null;
  displayEffectivePayable: string;
  selectedCardDiscountInr: number;
  effectiveWithSelectedCardInr: number | null;
  conditionalOffers: {
    cards: CardOfferItem[];
    exchangeOffer: string | null;
    membershipOffer: string | null;
  };
  explanationLines: string[];
}

/**
 * Computes Dealo TruePrice:
 * Product price + mandatory delivery + mandatory platform fees - immediately applicable discounts.
 * Conditional bank/exchange/membership discounts are NEVER merged into universal price unless
 * the shopper explicitly selects an eligible payment method.
 */
export function calculateTruePrice(input: TruePriceInput): TruePriceBreakdown {
  const delivery = Math.max(0, input.mandatoryDeliveryFee ?? 0);
  const platformFee = Math.max(0, input.mandatoryPlatformFee ?? 0);
  const immediateDiscount = Math.max(0, input.immediateDiscount ?? 0);
  const cards = input.cardOffers ?? [];

  if (input.basePrice === null || !Number.isFinite(input.basePrice) || input.basePrice <= 0) {
    return {
      isVerified: false,
      basePrice: null,
      mandatoryDeliveryFee: delivery,
      mandatoryPlatformFee: platformFee,
      immediateDiscount,
      effectivePayableInr: null,
      displayEffectivePayable: "Check Price",
      selectedCardDiscountInr: 0,
      effectiveWithSelectedCardInr: null,
      conditionalOffers: {
        cards,
        exchangeOffer: input.exchangeOffer ?? null,
        membershipOffer: input.membershipOffer ?? null,
      },
      explanationLines: [
        "Retailer price has not been verified from an authorized feed. Click through to verify live checkout total.",
      ],
    };
  }

  const effectivePayableInr = Math.max(
    0,
    Number((input.basePrice + delivery + platformFee - immediateDiscount).toFixed(2))
  );

  const matchedCard = input.selectedCardBank
    ? cards.find((c) =>
        c.bank.toLowerCase().includes(input.selectedCardBank!.trim().toLowerCase())
      )
    : undefined;
  const selectedCardDiscountInr = matchedCard
    ? Math.max(0, Math.min(matchedCard.discountAmount, effectivePayableInr))
    : 0;

  const effectiveWithSelectedCardInr =
    selectedCardDiscountInr > 0
      ? Number((effectivePayableInr - selectedCardDiscountInr).toFixed(2))
      : null;

  const explanationLines: string[] = [
    `Base verified price: ${formatInr(input.basePrice)}`,
    `Mandatory delivery charge: ${delivery === 0 ? "Free (₹0)" : formatInr(delivery)}`,
  ];
  if (platformFee > 0) {
    explanationLines.push(`Mandatory platform / handling fee: ${formatInr(platformFee)}`);
  }
  if (immediateDiscount > 0) {
    explanationLines.push(`Immediate universal coupon/discount: -${formatInr(immediateDiscount)}`);
  }
  if (selectedCardDiscountInr > 0 && matchedCard) {
    explanationLines.push(
      `Selected payment method (${matchedCard.bank}): -${formatInr(selectedCardDiscountInr)} (${matchedCard.description})`
    );
  } else if (cards.length > 0) {
    explanationLines.push(
      "Conditional bank/card offers are excluded from the universal TruePrice until you select an eligible payment card."
    );
  }

  return {
    isVerified: true,
    basePrice: input.basePrice,
    mandatoryDeliveryFee: delivery,
    mandatoryPlatformFee: platformFee,
    immediateDiscount,
    effectivePayableInr,
    displayEffectivePayable: formatInr(effectivePayableInr),
    selectedCardDiscountInr,
    effectiveWithSelectedCardInr,
    conditionalOffers: {
      cards,
      exchangeOffer: input.exchangeOffer ?? null,
      membershipOffer: input.membershipOffer ?? null,
    },
    explanationLines,
  };
}
