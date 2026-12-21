import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminAuth, isFirebaseAdminConfigured } from "@/lib/firebase/admin";
import { gateAdminApi, writeAdminAuditLog } from "@/lib/auth/admin-api";

const userActionSchema = z.object({
  uid: z.string().min(4).max(128),
  action: z.enum(["DISABLE", "ENABLE", "REVOKE_SESSIONS"]),
});

export async function GET(request: Request) {
  const gate = await gateAdminApi(request, { requireDatabase: false });
  if (!gate.ok) return gate.response;

  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json({
      configured: false,
      users: [],
    });
  }

  const list = await getAdminAuth().listUsers(50);
  return NextResponse.json({
    configured: true,
    users: list.users.map((u) => ({
      uid: u.uid,
      email: u.email ? u.email.replace(/(^.).+(@.+)$/, "$1***$2") : null,
      displayName: u.displayName ?? null,
      disabled: u.disabled,
      emailVerified: u.emailVerified,
      createdAt: u.metadata.creationTime,
      lastSignIn: u.metadata.lastSignInTime,
    })),
  });
}

export async function POST(request: Request) {
  const gate = await gateAdminApi(request, { requireDatabase: false });
  if (!gate.ok) return gate.response;

  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json({ error: "Firebase Admin SDK not configured." }, { status: 503 });
  }

  const parsed = userActionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid moderation action." }, { status: 400 });
  }

  const { uid, action } = parsed.data;
  if (uid === gate.admin.uid && action === "DISABLE") {
    return NextResponse.json({ error: "Cannot disable owner account." }, { status: 400 });
  }

  const auth = getAdminAuth();
  if (action === "DISABLE") {
    await auth.updateUser(uid, { disabled: true });
  } else if (action === "ENABLE") {
    await auth.updateUser(uid, { disabled: false });
  } else {
    await auth.revokeRefreshTokens(uid);
  }

  await writeAdminAuditLog({
    admin: gate.admin,
    action: `USER_${action}`,
    entityType: "FirebaseUser",
    entityId: uid,
    summary: `Executed ${action} on Firebase user ${uid}`,
    ipHash: gate.ipHash,
  });

  return NextResponse.json({ ok: true });
}
