import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getAdminAuth, isFirebaseAdminConfigured } from "@/lib/firebase/admin";

if (typeof window !== "undefined") {
  throw new Error("admin-guard must never be imported in client code.");
}

export interface OwnerConfig {
  adminEmail: string;
  adminUid: string;
}

export interface VerifiedAdminSession {
  uid: string;
  email: string;
  emailVerified: boolean;
}

export type AdminVerificationResult =
  | { ok: true; admin: VerifiedAdminSession }
  | { ok: false; status: 401 | 403 | 503; reason: string };

export function getAdminCookieName(): string {
  return process.env.ADMIN_SESSION_COOKIE_NAME?.trim() || "dealo_admin_session";
}

export function getAdminSessionMaxAgeSeconds(): number {
  const parsed = Number(process.env.ADMIN_SESSION_MAX_AGE_SECONDS || "43200");
  if (!Number.isFinite(parsed) || parsed < 300 || parsed > 86400 * 5) {
    return 43200; // 12 hours default
  }
  return Math.floor(parsed);
}

/**
 * Reads owner-only configuration.
 * Fails closed whenever ADMIN_EMAIL or ADMIN_UID is missing or empty.
 * Never assumes any email domain.
 */
export function getConfiguredOwner(): OwnerConfig | null {
  const adminEmail = process.env.ADMIN_EMAIL?.trim();
  const adminUid = process.env.ADMIN_UID?.trim();

  if (!adminEmail || !adminUid) {
    return null;
  }

  return { adminEmail, adminUid };
}

function timingSafeEqualString(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Pure identity policy check used both after Firebase token/session verification
 * and in automated authorization unit tests.
 */
export function isAuthorizedOwnerClaims(
  claims: {
    uid?: string | null;
    email?: string | null;
    email_verified?: boolean | null;
  },
  owner: OwnerConfig | null
): { authorized: true; email: string; uid: string } | { authorized: false; reason: string } {
  if (!owner) {
    return {
      authorized: false,
      reason: "Owner configuration missing (ADMIN_EMAIL and ADMIN_UID are required).",
    };
  }

  if (!claims.uid || !claims.email) {
    return { authorized: false, reason: "Missing UID or email claim." };
  }

  if (claims.email_verified !== true) {
    return { authorized: false, reason: "Firebase email is not verified." };
  }

  const normalizedClaimEmail = claims.email.trim().toLowerCase();
  const normalizedOwnerEmail = owner.adminEmail.trim().toLowerCase();

  if (!timingSafeEqualString(normalizedClaimEmail, normalizedOwnerEmail)) {
    return { authorized: false, reason: "Account email does not match owner ADMIN_EMAIL." };
  }

  if (!timingSafeEqualString(claims.uid.trim(), owner.adminUid.trim())) {
    return { authorized: false, reason: "Account UID does not match owner ADMIN_UID." };
  }

  return {
    authorized: true,
    email: claims.email,
    uid: claims.uid,
  };
}

/**
 * Verifies a Firebase session cookie with revocation checking (`checkRevoked = true`)
 * and enforces strict owner-only matching against ADMIN_EMAIL + ADMIN_UID.
 */
export async function verifyAdminSessionCookieValue(
  sessionCookie: string | undefined | null
): Promise<AdminVerificationResult> {
  const owner = getConfiguredOwner();
  if (!owner) {
    return {
      ok: false,
      status: 503,
      reason: "Admin portal is locked: owner credentials are not configured on the server.",
    };
  }

  if (!isFirebaseAdminConfigured()) {
    return {
      ok: false,
      status: 503,
      reason: "Firebase Admin SDK is not configured on the server.",
    };
  }

  if (!sessionCookie || sessionCookie.trim().length === 0) {
    return { ok: false, status: 401, reason: "No active admin session." };
  }

  try {
    const auth = getAdminAuth();
    // checkRevoked = true enforces session revocation checks
    const decoded = await auth.verifySessionCookie(sessionCookie, true);
    const check = isAuthorizedOwnerClaims(
      {
        uid: decoded.uid,
        email: decoded.email,
        email_verified: decoded.email_verified,
      },
      owner
    );

    if (!check.authorized) {
      return { ok: false, status: 403, reason: check.reason };
    }

    return {
      ok: true,
      admin: {
        uid: check.uid,
        email: check.email,
        emailVerified: true,
      },
    };
  } catch {
    return { ok: false, status: 401, reason: "Invalid or revoked admin session." };
  }
}

function extractCookieFromHeader(cookieHeader: string | null, name: string): string | undefined {
  if (!cookieHeader) return undefined;
  const parts = cookieHeader.split(";");
  for (const part of parts) {
    const eqIdx = part.indexOf("=");
    if (eqIdx === -1) continue;
    const key = part.slice(0, eqIdx).trim();
    if (key === name) {
      return decodeURIComponent(part.slice(eqIdx + 1).trim());
    }
  }
  return undefined;
}

/**
 * Server Component / Route Handler / Server Action helper.
 * Always fails closed when unauthenticated, unauthorized, or misconfigured.
 */
export async function requireAdminSession(
  request?: Request
): Promise<AdminVerificationResult> {
  const cookieName = getAdminCookieName();
  let token: string | undefined;

  if (request) {
    token = extractCookieFromHeader(request.headers.get("cookie"), cookieName);
  }

  if (!token) {
    try {
      const cookieStore = await cookies();
      token = cookieStore.get(cookieName)?.value;
    } catch {
      // Called outside Next.js async request store (e.g. unit test); fail closed.
      token = undefined;
    }
  }

  return verifyAdminSessionCookieValue(token);
}
