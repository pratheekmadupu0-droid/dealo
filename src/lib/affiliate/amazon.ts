import type { ProgramCredentialCheck } from "./types";

const CONFLICTING_AMAZON_PARAMS = [
  "tag",
  "ascsubtag",
  "linkCode",
  "linkId",
  "ref",
  "ref_",
  "camp",
  "creative",
  "creativeASIN",
];

export function checkAmazonAssociatesCredentials(): ProgramCredentialCheck {
  const tag = process.env.AMAZON_ASSOCIATES_TAG?.trim();
  const missing: string[] = [];
  if (!tag) missing.push("AMAZON_ASSOCIATES_TAG");

  return {
    networkType: "AMAZON_ASSOCIATES_IN",
    configured: missing.length === 0,
    websiteApproved: Boolean(tag),
    missingEnvVars: missing,
    summary: tag
      ? `Amazon Associates India tag configured (${tag.slice(0, 4)}***).`
      : "AMAZON_ASSOCIATES_TAG is not configured.",
  };
}

export function checkAmazonCreatorsCredentials(): ProgramCredentialCheck {
  const accessKey = process.env.AMAZON_CREATORS_ACCESS_KEY?.trim();
  const secretKey = process.env.AMAZON_CREATORS_SECRET_KEY?.trim();
  const partnerTag = process.env.AMAZON_CREATORS_PARTNER_TAG?.trim();

  const missing: string[] = [];
  if (!accessKey) missing.push("AMAZON_CREATORS_ACCESS_KEY");
  if (!secretKey) missing.push("AMAZON_CREATORS_SECRET_KEY");
  if (!partnerTag) missing.push("AMAZON_CREATORS_PARTNER_TAG");

  return {
    networkType: "AMAZON_CREATORS_API",
    configured: missing.length === 0,
    websiteApproved: missing.length === 0,
    missingEnvVars: missing,
    summary:
      missing.length === 0
        ? "Amazon Creators API credentials present."
        : `Missing ${missing.join(", ")}.`,
  };
}

export function isAmazonIndiaUrl(rawUrl: string): boolean {
  try {
    const host = new URL(rawUrl).hostname.toLowerCase().replace(/^www\./, "");
    return host === "amazon.in" || host.endsWith(".amazon.in");
  } catch {
    return false;
  }
}

/**
 * Strips conflicting tracking tags and builds a clean Amazon Associates India link.
 * Returns null if AMAZON_ASSOCIATES_TAG is unavailable or the URL is not eligible.
 */
export function buildAmazonAssociatesUrl(rawUrl: string): string | null {
  const tag = process.env.AMAZON_ASSOCIATES_TAG?.trim();
  if (!tag || !isAmazonIndiaUrl(rawUrl)) {
    return null;
  }

  try {
    const parsed = new URL(rawUrl);
    for (const param of CONFLICTING_AMAZON_PARAMS) {
      parsed.searchParams.delete(param);
    }
    parsed.searchParams.set("tag", tag);
    parsed.searchParams.set("linkCode", "ll1");
    parsed.searchParams.set("language", "en_IN");
    return parsed.toString();
  } catch {
    return null;
  }
}

export function extractAsinFromUrl(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl);
    const match = parsed.pathname.match(/\/(?:dp|gp\/product|product)\/([A-Z0-9]{10})/i);
    return match ? match[1].toUpperCase() : null;
  } catch {
    return null;
  }
}
