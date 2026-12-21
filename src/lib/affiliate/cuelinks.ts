import type { ProgramCredentialCheck } from "./types";

export function checkCuelinksCredentials(): ProgramCredentialCheck {
  const apiKey = process.env.CUELINKS_API_KEY?.trim();
  const pubId = process.env.CUELINKS_PUB_ID?.trim();
  const approved = process.env.CUELINKS_WEBSITE_APPROVED?.trim().toLowerCase() === "true";

  const missing: string[] = [];
  if (!apiKey) missing.push("CUELINKS_API_KEY");
  if (!pubId) missing.push("CUELINKS_PUB_ID");

  return {
    networkType: "CUELINKS",
    configured: missing.length === 0,
    websiteApproved: missing.length === 0 && approved,
    missingEnvVars: missing,
    summary:
      missing.length > 0
        ? `Missing ${missing.join(", ")}.`
        : approved
        ? "Cuelinks API and website JS integration approved."
        : "Cuelinks credentials present, awaiting website approval (CUELINKS_WEBSITE_APPROVED=true).",
  };
}

export function isCuelinksWrappedUrl(rawUrl: string): boolean {
  try {
    const host = new URL(rawUrl).hostname.toLowerCase();
    return host.includes("cuelinks.com") || host.includes("clnk.in");
  } catch {
    return false;
  }
}

/**
 * Calls Cuelinks Link Conversion API server-side when configured & approved.
 * Never executes if destination is already monetized or if website is unapproved.
 */
export async function convertWithCuelinksApi(
  destinationUrl: string,
  subId?: string
): Promise<{ ok: boolean; convertedUrl?: string; reason?: string }> {
  const creds = checkCuelinksCredentials();
  if (!creds.configured || !creds.websiteApproved) {
    return { ok: false, reason: creds.summary };
  }

  if (isCuelinksWrappedUrl(destinationUrl)) {
    return { ok: true, convertedUrl: destinationUrl };
  }

  const apiKey = process.env.CUELINKS_API_KEY!.trim();
  const url = new URL("https://www.cuelinks.com/api/v2/links.json");
  url.searchParams.set("url", destinationUrl);
  if (subId) {
    url.searchParams.set("subid", subId);
  }

  try {
    const response = await fetch(url.toString(), {
      method: "GET",
      headers: {
        Authorization: `Token token=${apiKey}`,
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      return { ok: false, reason: `Cuelinks API HTTP ${response.status}` };
    }

    const payload = (await response.json()) as {
      affiliate_url?: string;
      url?: string;
    };
    const converted = payload.affiliate_url || payload.url;
    if (!converted) {
      return { ok: false, reason: "Cuelinks API did not return an affiliate_url." };
    }
    return { ok: true, convertedUrl: converted };
  } catch (err) {
    return {
      ok: false,
      reason: err instanceof Error ? err.message : "Cuelinks conversion request failed.",
    };
  }
}
