import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { gateAdminApi, writeAdminAuditLog } from "@/lib/auth/admin-api";

const seoSchema = z.object({
  path: z.string().trim().startsWith("/").max(200),
  title: z.string().trim().min(2).max(160),
  description: z.string().trim().min(5).max(320),
  canonicalUrl: z.string().trim().max(300).optional(),
  noIndex: z.boolean().default(false),
});

export async function GET(request: Request) {
  const gate = await gateAdminApi(request);
  if (!gate.ok) return gate.response;

  const entries = await prisma.seoMetadata.findMany({ orderBy: { path: "asc" } });
  return NextResponse.json({ entries });
}

export async function POST(request: Request) {
  const gate = await gateAdminApi(request);
  if (!gate.ok) return gate.response;

  const parsed = seoSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid SEO metadata payload." }, { status: 400 });
  }

  const d = parsed.data;
  const entry = await prisma.seoMetadata.upsert({
    where: { path: d.path },
    create: {
      path: d.path,
      title: d.title,
      description: d.description,
      canonicalUrl: d.canonicalUrl || null,
      noIndex: d.noIndex,
    },
    update: {
      title: d.title,
      description: d.description,
      canonicalUrl: d.canonicalUrl || null,
      noIndex: d.noIndex,
    },
  });

  await writeAdminAuditLog({
    admin: gate.admin,
    action: "SEO_UPSERT",
    entityType: "SeoMetadata",
    entityId: entry.id,
    summary: `Updated SEO metadata for ${entry.path}`,
    ipHash: gate.ipHash,
  });

  return NextResponse.json({ entry }, { status: 201 });
}
