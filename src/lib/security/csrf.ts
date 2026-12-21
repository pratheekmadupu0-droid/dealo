import crypto from "node:crypto";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

export interface CsrfCheckResult {
  ok: boolean;
  reason?: string;
}

/**
 * Validates Origin/Referer and Sec-Fetch-Site headers for mutating requests.
 */
export function verifyCsrfRequest(request: Request): CsrfCheckResult {
  if (SAFE_METHODS.has(request.method.toUpperCase())) {
    return { ok: true };
  }

  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "same-site" && fetchSite !== "none") {
    return { ok: false, reason: `Cross-site request blocked (Sec-Fetch-Site: ${fetchSite}).` };
  }

  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  const configuredAppUrl = process.env.APP_URL || process.env.NEXT_PUBLIC_APP_URL;

  const allowedOrigins = new Set<string>();
  if (host) {
    allowedOrigins.add(`https://${host}`);
    allowedOrigins.add(`http://${host}`);
  }
  if (configuredAppUrl) {
    try {
      allowedOrigins.add(new URL(configuredAppUrl).origin);
    } catch {
      // Ignore malformed env URL
    }
  }

  if (origin) {
    if (!allowedOrigins.has(origin)) {
      return { ok: false, reason: `Origin "${origin}" does not match allowed origins.` };
    }
    return { ok: true };
  }

  const referer = request.headers.get("referer");
  if (referer) {
    try {
      const refOrigin = new URL(referer).origin;
      if (!allowedOrigins.has(refOrigin)) {
        return { ok: false, reason: "Referer origin mismatch." };
      }
      return { ok: true };
    } catch {
      return { ok: false, reason: "Invalid referer header." };
    }
  }

  // Non-browser curl/API calls without Origin or Referer must provide explicit header or fail
  const requestedWith = request.headers.get("x-dealo-csrf");
  if (requestedWith === "1") {
    return { ok: true };
  }

  return { ok: false, reason: "Missing Origin/Referer verification headers." };
}

export function hashIdentifier(raw: string): string {
  const salt = process.env.CRON_SECRET || "dealo-privacy-salt";
  return crypto.createHmac("sha256", salt).update(raw).digest("hex").slice(0, 24);
}
