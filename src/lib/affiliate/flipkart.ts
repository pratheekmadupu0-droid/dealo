import type { ProgramCredentialCheck } from "./types";

const CONFLICTING_FLIPKART_PARAMS = ["affid", "affExtParam1", "affExtParam2", "cmpid"];

export function checkFlipkartAffiliateCredentials(): ProgramCredentialCheck {
  const affiliateId = process.env.FLIPKART_AFFILIATE_ID?.trim();
  const token = process.env.FLIPKART_AFFILIATE_TOKEN?.trim();

  const missing: string[] = [];
  if (!affiliateId) missing.push("FLIPKART_AFFILIATE_ID");
  if (!token) missing.push("FLIPKART_AFFILIATE_TOKEN");

  return {
    networkType: "FLIPKART_AFFILIATE",
    configured: missing.length === 0,
    websiteApproved: Boolean(affiliateId && token),
    missingEnvVars: missing,
    summary:
      missing.length === 0
        ? "Flipkart Affiliate API credentials configured."
        : `Missing ${missing.join(", ")}.`,
  };
}

export function isFlipkartUrl(rawUrl: string): boolean {
  try {
    const host = new URL(rawUrl).hostname.toLowerCase().replace(/^www\./, "");
    return host === "flipkart.com" || host.endsWith(".flipkart.com");
  } catch {
    return false;
  }
}

export function buildFlipkartAffiliateUrl(rawUrl: string): string | null {
  const affiliateId = process.env.FLIPKART_AFFILIATE_ID?.trim();
  if (!affiliateId || !isFlipkartUrl(rawUrl)) {
    return null;
  }

  try {
    const parsed = new URL(rawUrl);
    for (const param of CONFLICTING_FLIPKART_PARAMS) {
      parsed.searchParams.delete(param);
    }
    parsed.searchParams.set("affid", affiliateId);
    return parsed.toString();
  } catch {
    return null;
  }
}

export function extractFlipkartFsnFromUrl(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl);
    const pid = parsed.searchParams.get("pid");
    if (pid && /^[A-Z0-9]{10,20}$/i.test(pid)) {
      return pid.toUpperCase();
    }
    const pathMatch = parsed.pathname.match(/\/p\/itm[a-z0-9]+/i);
    return pathMatch ? pathMatch[0].replace("/p/", "").toUpperCase() : null;
  } catch {
    return null;
  }
}
