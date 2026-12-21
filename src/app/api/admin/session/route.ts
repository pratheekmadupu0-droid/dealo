import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import { getAdminAuth, isFirebaseAdminConfigured } from "@/lib/firebase/admin";
import {
  getAdminCookieName,
  getAdminSessionMaxAgeSeconds,
  getConfiguredOwner,
  isAuthorizedOwnerClaims,
  requireAdminSession,
} from "@/lib/auth/admin-guard";
import { verifyCsrfRequest, hashIdentifier } from "@/lib/security/csrf";
import { checkRateLimit, getClientIpIdentifier } from "@/lib/security/rate-limit";
import { writeAdminAuditLog } from "@/lib/auth/admin-api";

const sessionBodySchema = z.object({
  idToken: z.string().min(20),
});

export async function GET() {
  const result = await requireAdminSession();
  if (!result.ok) {
    return NextResponse.json({ authenticated: false, reason: result.reason }, { status: result.status });
  }
  return NextResponse.json({ authenticated: true, admin: result.admin });
}

export async function POST(request: Request) {
  const ip = getClientIpIdentifier(request.headers);
  const rl = checkRateLimit(`admin-login:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many authentication attempts. Try again later." },
      { status: 429 }
    );
  }

  const csrf = verifyCsrfRequest(request);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.reason || "CSRF blocked." }, { status: 403 });
  }

  // Fail closed when owner configuration is absent
  const owner = getConfiguredOwner();
  if (!owner) {
    return NextResponse.json(
      {
        error:
          "Owner authorization is locked: ADMIN_EMAIL and ADMIN_UID must both be configured on the server.",
      },
      { status: 503 }
    );
  }

  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json(
      { error: "Firebase Admin SDK credentials are not configured on the server." },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = sessionBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Missing or invalid Firebase ID token." }, { status: 400 });
  }

  try {
    const auth = getAdminAuth();
    // Verify ID token and check revocation
    const decoded = await auth.verifyIdToken(parsed.data.idToken, true);

    const policy = isAuthorizedOwnerClaims(
      {
        uid: decoded.uid,
        email: decoded.email,
        email_verified: decoded.email_verified,
      },
      owner
    );

    if (!policy.authorized) {
      return NextResponse.json(
        { error: `Access denied: ${policy.reason}` },
        { status: 403 }
      );
    }

    const maxAgeSeconds = getAdminSessionMaxAgeSeconds();
    const sessionCookie = await auth.createSessionCookie(parsed.data.idToken, {
      expiresIn: maxAgeSeconds * 1000,
    });

    const cookieStore = await cookies();
    cookieStore.set(getAdminCookieName(), sessionCookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: maxAgeSeconds,
    });

    await writeAdminAuditLog({
      admin: { uid: policy.uid, email: policy.email, emailVerified: true },
      action: "ADMIN_LOGIN",
      entityType: "Session",
      summary: "Owner signed into Dealo Admin Portal.",
      ipHash: hashIdentifier(ip),
    });

    return NextResponse.json({
      ok: true,
      admin: { uid: policy.uid, email: policy.email },
    });
  } catch {
    return NextResponse.json(
      { error: "Firebase ID token verification failed or token was revoked." },
      { status: 401 }
    );
  }
}

export async function DELETE(request: Request) {
  const csrf = verifyCsrfRequest(request);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.reason || "CSRF blocked." }, { status: 403 });
  }

  const session = await requireAdminSession();
  const cookieStore = await cookies();
  cookieStore.delete(getAdminCookieName());

  if (session.ok && isFirebaseAdminConfigured()) {
    try {
      await getAdminAuth().revokeRefreshTokens(session.admin.uid);
      await writeAdminAuditLog({
        admin: session.admin,
        action: "ADMIN_LOGOUT",
        entityType: "Session",
        summary: "Owner signed out and revoked refresh tokens.",
      });
    } catch {
      // Cookie cleared regardless
    }
  }

  return NextResponse.json({ ok: true });
}
