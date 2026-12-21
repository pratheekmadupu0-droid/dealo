import { NextResponse } from "next/server";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { gateAdminApi, writeAdminAuditLog } from "@/lib/auth/admin-api";

const settingSchema = z.object({
  key: z.string().trim().min(2).max(100),
  category: z.string().trim().min(2).max(60).default("GENERAL"),
  description: z.string().trim().max(300).optional(),
  isPublic: z.boolean().default(false),
  value: z.record(z.string(), z.unknown()),
});

export async function GET(request: Request) {
  const gate = await gateAdminApi(request);
  if (!gate.ok) return gate.response;

  const settings = await prisma.websiteSetting.findMany({ orderBy: { key: "asc" } });
  return NextResponse.json({ settings });
}

export async function POST(request: Request) {
  const gate = await gateAdminApi(request);
  if (!gate.ok) return gate.response;

  const parsed = settingSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid setting payload." }, { status: 400 });
  }

  const d = parsed.data;
  const setting = await prisma.websiteSetting.upsert({
    where: { key: d.key },
    create: {
      key: d.key,
      category: d.category,
      description: d.description ?? null,
      isPublic: d.isPublic,
      value: d.value as Prisma.InputJsonValue,
      updatedBy: gate.admin.uid,
    },
    update: {
      category: d.category,
      description: d.description ?? null,
      isPublic: d.isPublic,
      value: d.value as Prisma.InputJsonValue,
      updatedBy: gate.admin.uid,
    },
  });

  await writeAdminAuditLog({
    admin: gate.admin,
    action: "SETTING_UPSERT",
    entityType: "WebsiteSetting",
    entityId: setting.id,
    summary: `Updated website setting ${setting.key}`,
    ipHash: gate.ipHash,
  });

  return NextResponse.json({ setting });
}
