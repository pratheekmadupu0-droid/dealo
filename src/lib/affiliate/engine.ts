import { isApprovedMerchantDestination } from "@/lib/security/url-validator";
import {
  buildAmazonAssociatesUrl,
  checkAmazonAssociatesCredentials,
  checkAmazonCreatorsCredentials,
  isAmazonIndiaUrl,
} from "./amazon";
import {
  buildFlipkartAffiliateUrl,
  checkFlipkartAffiliateCredentials,
  isFlipkartUrl,
} from "./flipkart";
import {
  checkCuelinksCredentials,
  convertWithCuelinksApi,
  isCuelinksWrappedUrl,
} from "./cuelinks";
import { buildAdmitadDeeplink, checkAdmitadCredentials } from "./admitad";
import type {
  AffiliateLinkBuildRequest,
  AffiliateLinkBuildResult,
  ProgramCredentialCheck,
} from "./types";

const DEFAULT_DISCLOSURE =
  "Dealo may earn an affiliate commission when you purchase through verified partner links, at no extra cost to you.";

const AMAZON_IN_DISCLOSURE =
  "As an Amazon Associate, Dealo earns from qualifying purchases.";

export function getAllAffiliateCredentialChecks(): ProgramCredentialCheck[] {
  return [
    checkAmazonAssociatesCredentials(),
    checkAmazonCreatorsCredentials(),
    checkFlipkartAffiliateCredentials(),
    checkCuelinksCredentials(),
    checkAdmitadCredentials(),
  ];
}

/**
 * Strips known affiliate query tags from a URL to prevent duplicate or conflicting tags.
 */
export function stripConflictingAffiliateParams(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    const paramsToStrip = [
      "tag",
      "ascsubtag",
      "linkCode",
      "linkId",
      "affid",
      "affExtParam1",
      "affExtParam2",
      "subid",
    ];
    for (const p of paramsToStrip) {
      parsed.searchParams.delete(p);
    }
    return parsed.toString();
  } catch {
    return rawUrl;
  }
}

/**
 * Generates or validates an affiliate link from approved programs and active campaigns.
 * Separates product catalog ingestion from affiliate monetization.
 * Falls back safely to a normal retailer URL when an integration is unapproved or unconfigured.
 */
export async function resolveAffiliateLink(
  req: AffiliateLinkBuildRequest,
  options?: { subId?: string; callRemoteConversionApi?: boolean }
): Promise<AffiliateLinkBuildResult> {
  const destCheck = isApprovedMerchantDestination(
    req.destinationUrl,
    req.retailerAllowedDomains
  );

  if (!destCheck.valid || !destCheck.normalizedUrl) {
    return {
      validDestination: false,
      normalizedDestinationUrl: req.destinationUrl,
      monetizedUrl: req.destinationUrl,
      isMonetized: false,
      trackingMode: "BLOCKED_DESTINATION",
      disclosureText: DEFAULT_DISCLOSURE,
      notes: destCheck.reason || "Destination URL failed merchant domain validation.",
    };
  }

  const cleanDestination = stripConflictingAffiliateParams(destCheck.normalizedUrl);

  const activeApprovedPrograms = new Map(
    req.activePrograms
      .filter((p) => p.isEnabled && p.isWebsiteApproved)
      .map((p) => [p.id, p])
  );

  const eligibleCampaigns = req.campaigns
    .filter(
      (c) =>
        c.isActive &&
        c.approvalStatus === "APPROVED" &&
        activeApprovedPrograms.has(c.programId)
    )
    .sort((a, b) => a.priority - b.priority);

  // 1. Direct Amazon Associates India for amazon.in URLs (prevents conflicting Cuelinks wrapping)
  if (isAmazonIndiaUrl(cleanDestination)) {
    const amazonCampaign = eligibleCampaigns.find(
      (c) =>
        c.networkType === "AMAZON_ASSOCIATES_IN" ||
        c.networkType === "AMAZON_CREATORS_API"
    );
    const creds = checkAmazonAssociatesCredentials();
    if (amazonCampaign && creds.configured) {
      const tagged = buildAmazonAssociatesUrl(cleanDestination);
      if (tagged) {
        const program = activeApprovedPrograms.get(amazonCampaign.programId);
        return {
          validDestination: true,
          normalizedDestinationUrl: cleanDestination,
          monetizedUrl: tagged,
          isMonetized: true,
          trackingMode: "AMAZON_ASSOCIATES_DIRECT",
          programId: amazonCampaign.programId,
          campaignId: amazonCampaign.id,
          disclosureText: program?.disclosureText || AMAZON_IN_DISCLOSURE,
          notes: "Direct Amazon Associates India tracking tag applied cleanly.",
        };
      }
    }
    return {
      validDestination: true,
      normalizedDestinationUrl: cleanDestination,
      monetizedUrl: cleanDestination,
      isMonetized: false,
      trackingMode: "NORMAL_LINK",
      disclosureText: AMAZON_IN_DISCLOSURE,
      notes:
        "Amazon Associates campaign inactive or AMAZON_ASSOCIATES_TAG not configured; using normal retailer link.",
    };
  }

  // 2. Direct Flipkart Affiliate API
  if (isFlipkartUrl(cleanDestination)) {
    const flipkartCampaign = eligibleCampaigns.find(
      (c) => c.networkType === "FLIPKART_AFFILIATE"
    );
    const creds = checkFlipkartAffiliateCredentials();
    if (flipkartCampaign && creds.configured) {
      const tagged = buildFlipkartAffiliateUrl(cleanDestination);
      if (tagged) {
        const program = activeApprovedPrograms.get(flipkartCampaign.programId);
        return {
          validDestination: true,
          normalizedDestinationUrl: cleanDestination,
          monetizedUrl: tagged,
          isMonetized: true,
          trackingMode: "FLIPKART_AFFILIATE_DIRECT",
          programId: flipkartCampaign.programId,
          campaignId: flipkartCampaign.id,
          disclosureText: program?.disclosureText || DEFAULT_DISCLOSURE,
          notes: "Flipkart Affiliate ID applied cleanly.",
        };
      }
    }
  }

  // 3. Direct Merchant Partnership
  const directCampaign = eligibleCampaigns.find(
    (c) => c.networkType === "DIRECT_MERCHANT"
  );
  if (directCampaign) {
    const program = activeApprovedPrograms.get(directCampaign.programId);
    const parsed = new URL(cleanDestination);
    parsed.searchParams.set("utm_source", "dealo");
    parsed.searchParams.set("utm_medium", "affiliate");
    parsed.searchParams.set("utm_campaign", directCampaign.externalCampaign);
    return {
      validDestination: true,
      normalizedDestinationUrl: cleanDestination,
      monetizedUrl: parsed.toString(),
      isMonetized: true,
      trackingMode: "DIRECT_PARTNERSHIP",
      programId: directCampaign.programId,
      campaignId: directCampaign.id,
      disclosureText: program?.disclosureText || DEFAULT_DISCLOSURE,
      notes: "Authorized direct merchant partnership tracking parameters applied.",
    };
  }

  // 4. Admitad Campaign
  const admitadCampaign = eligibleCampaigns.find(
    (c) => c.networkType === "ADMITAD"
  );
  if (admitadCampaign && checkAdmitadCredentials().configured) {
    const deeplink = buildAdmitadDeeplink(
      cleanDestination,
      admitadCampaign.externalCampaign.startsWith("https://")
        ? admitadCampaign.externalCampaign
        : undefined
    );
    if (deeplink) {
      const program = activeApprovedPrograms.get(admitadCampaign.programId);
      return {
        validDestination: true,
        normalizedDestinationUrl: cleanDestination,
        monetizedUrl: deeplink,
        isMonetized: true,
        trackingMode: "ADMITAD_DEEPLINK",
        programId: admitadCampaign.programId,
        campaignId: admitadCampaign.id,
        disclosureText: program?.disclosureText || DEFAULT_DISCLOSURE,
        notes: "Admitad campaign deeplink applied.",
      };
    }
  }

  // 5. Cuelinks Link Conversion API (only when approved, non-Amazon, and not already wrapped)
  const cuelinksCampaign = eligibleCampaigns.find(
    (c) => c.networkType === "CUELINKS"
  );
  const cuelinksCreds = checkCuelinksCredentials();
  if (
    cuelinksCampaign &&
    cuelinksCreds.configured &&
    cuelinksCreds.websiteApproved &&
    !isCuelinksWrappedUrl(cleanDestination)
  ) {
    if (options?.callRemoteConversionApi) {
      const converted = await convertWithCuelinksApi(cleanDestination, options.subId);
      if (converted.ok && converted.convertedUrl) {
        const program = activeApprovedPrograms.get(cuelinksCampaign.programId);
        return {
          validDestination: true,
          normalizedDestinationUrl: cleanDestination,
          monetizedUrl: converted.convertedUrl,
          isMonetized: true,
          trackingMode: "CUELINKS_CONVERSION",
          programId: cuelinksCampaign.programId,
          campaignId: cuelinksCampaign.id,
          disclosureText: program?.disclosureText || DEFAULT_DISCLOSURE,
          notes: "Cuelinks link conversion succeeded.",
        };
      }
    }
  }

  // Safe default: normal retailer link (no fabricated tracking)
  return {
    validDestination: true,
    normalizedDestinationUrl: cleanDestination,
    monetizedUrl: cleanDestination,
    isMonetized: false,
    trackingMode: "NORMAL_LINK",
    disclosureText: DEFAULT_DISCLOSURE,
    notes:
      "No active, approved, and configured affiliate campaign matched this retailer; serving normal verified retailer link.",
  };
}
