const PRIVATE_IPV4_PATTERNS = [
  /^127\./,
  /^10\./,
  /^192\.168\./,
  /^169\.254\./,
  /^0\./,
  /^172\.(1[6-9]|2\d|3[0-1])\./,
  /^100\.(6[4-9]|[7-9]\d|1[0-1]\d|12[0-7])\./,
];

const BLOCKED_HOSTNAMES = new Set([
  "localhost",
  "localhost.localdomain",
  "0.0.0.0",
  "127.0.0.1",
  "::1",
  "[::1]",
  "metadata.google.internal",
  "metadata",
]);

export interface UrlValidationResult {
  valid: boolean;
  normalizedUrl?: string;
  hostname?: string;
  reason?: string;
}

/**
 * Validates an external URL against SSRF, open-redirect, and dangerous schemes.
 */
export function validateExternalUrl(rawUrl: string): UrlValidationResult {
  if (!rawUrl || typeof rawUrl !== "string") {
    return { valid: false, reason: "URL is required." };
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return { valid: false, reason: "Malformed URL." };
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return { valid: false, reason: `Unsupported protocol: ${parsed.protocol}` };
  }

  if (parsed.username || parsed.password) {
    return { valid: false, reason: "Embedded URL credentials are forbidden." };
  }

  const host = parsed.hostname.toLowerCase();
  if (!host || BLOCKED_HOSTNAMES.has(host) || host.endsWith(".local") || host.endsWith(".internal")) {
    return { valid: false, reason: "Internal or loopback hosts are blocked." };
  }

  if (PRIVATE_IPV4_PATTERNS.some((pattern) => pattern.test(host))) {
    return { valid: false, reason: "Private IPv4 ranges are blocked." };
  }

  if (host.includes(":") && (host.startsWith("fc") || host.startsWith("fd") || host.startsWith("fe80"))) {
    return { valid: false, reason: "Private IPv6 ranges are blocked." };
  }

  return {
    valid: true,
    normalizedUrl: parsed.toString(),
    hostname: host,
  };
}

/**
 * Verifies a destination URL belongs to an approved merchant domain allowlist.
 */
export function isApprovedMerchantDestination(
  rawUrl: string,
  allowedDomains: string[]
): UrlValidationResult {
  const base = validateExternalUrl(rawUrl);
  if (!base.valid || !base.hostname) {
    return base;
  }

  const normalizedAllowed = allowedDomains
    .map((d) => d.trim().toLowerCase().replace(/^www\./, ""))
    .filter(Boolean);

  if (normalizedAllowed.length === 0) {
    return { valid: false, reason: "Retailer has no approved domains configured." };
  }

  const host = base.hostname.replace(/^www\./, "");
  const matches = normalizedAllowed.some(
    (domain) => host === domain || host.endsWith(`.${domain}`)
  );

  if (!matches) {
    return {
      valid: false,
      reason: `Destination host "${base.hostname}" is not in the retailer's approved domain allowlist.`,
    };
  }

  return base;
}
