import { NextResponse } from "next/server";
import { requireAdminSession, type VerifiedAdminSession } from "@/lib/auth/admin-guard";
import { verifyCsrfRequest, hashIdentifier } from "@/lib/security/csrf";
import { checkRateLimit, getClientIpIdentifier } from "@/lib/security/rate-limit";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { redactSecrets } from "@/lib/security/sanitize";
import type { Prisma } from "@prisma/client";

if (typeof window !== "undefined") {
  throw new Error("admin-api must never be imported in browser code.");
}

export type AdminApiGateResult =
  | { ok: true; admin: VerifiedAdminSession; ipHash: string }
  | { ok: false; response: NextResponse };

export async function gateAdminApi(
  request: Request,
  options?: { requireDatabase?: boolean }
): Promise<AdminApiGateResult> {
  const ip = getClientIpIdentifier(request.headers);
  const rl = checkRateLimit(`admin-api:${ip}`, 120, 60_000);
  if (!rl.allowed) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Too many admin requests. Please slow down." },
        { status: 429 }
      ),
    };
  }

  const csrf = verifyCsrfRequest(request);
  if (!csrf.ok) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: csrf.reason || "CSRF validation failed." },
        { status: 403 }
      ),
    };
  }

  const session = await requireAdminSession(request);
  if (!session.ok) {
    return {
      ok: false,
      response: NextResponse.json({ error: session.reason }, { status: session.status }),
    };
  }

  if (options?.requireDatabase !== false && !isDatabaseConfigured()) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "PostgreSQL DATABASE_URL is not configured." },
        { status: 503 }
      ),
    };
  }

  return {
    ok: true,
    admin: session.admin,
    ipHash: hashIdentifier(ip),
  };
}

export async function writeAdminAuditLog(params: {
  admin: VerifiedAdminSession;
  action: string;
  entityType: string;
  entityId?: string;
  summary: string;
  metadata?: unknown;
  ipHash?: string;
}) {
  if (!isDatabaseConfigured()) return;
  try {
    await prisma.adminAuditLog.create({
      data: {
        actorUid: params.admin.uid,
        actorEmail: params.admin.email,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId ?? null,
        summary: params.summary,
        metadata: params.metadata
          ? (redactSecrets(params.metadata) as Prisma.InputJsonValue)
          : undefined,
        ipHash: params.ipHash ?? null,
      },
    });
  } catch {
    // Do not break caller if audit table write fails
  }
}
