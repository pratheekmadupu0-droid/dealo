import { NextResponse } from "next/server";
import { isDatabaseConfigured } from "@/lib/prisma";
import { runScheduledSyncMaintenance } from "@/lib/importer/worker";
import { requireAdminSession } from "@/lib/auth/admin-guard";

export async function POST(request: Request) {
  const cronSecret = process.env.CRON_SECRET?.trim();
  const authHeader = request.headers.get("authorization");
  const hasValidCronSecret = Boolean(cronSecret && authHeader === `Bearer ${cronSecret}`);

  if (!hasValidCronSecret) {
    const admin = await requireAdminSession();
    if (!admin.ok) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "PostgreSQL not configured." }, { status: 503 });
  }

  const result = await runScheduledSyncMaintenance();
  return NextResponse.json({ ok: true, ...result });
}
