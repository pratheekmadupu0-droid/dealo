import type { ProgramCredentialCheck } from "./types";

export function checkAdmitadCredentials(): ProgramCredentialCheck {
  const clientId = process.env.ADMITAD_CLIENT_ID?.trim();
  const clientSecret = process.env.ADMITAD_CLIENT_SECRET?.trim();
  const websiteId = process.env.ADMITAD_WEBSITE_ID?.trim();

  const missing: string[] = [];
  if (!clientId) missing.push("ADMITAD_CLIENT_ID");
  if (!clientSecret) missing.push("ADMITAD_CLIENT_SECRET");
  if (!websiteId) missing.push("ADMITAD_WEBSITE_ID");

  return {
    networkType: "ADMITAD",
    configured: missing.length === 0,
    websiteApproved: missing.length === 0,
    missingEnvVars: missing,
    summary:
      missing.length === 0
        ? `Admitad credentials configured for website ID ${websiteId}.`
        : `Missing ${missing.join(", ")}.`,
  };
}

export function buildAdmitadDeeplink(
  destinationUrl: string,
  baseDeeplinkEndpoint?: string
): string | null {
  const creds = checkAdmitadCredentials();
  if (!creds.configured || !baseDeeplinkEndpoint) {
    return null;
  }

  try {
    const parsed = new URL(baseDeeplinkEndpoint);
    parsed.searchParams.set("ulp", destinationUrl);
    return parsed.toString();
  } catch {
    return null;
  }
}
