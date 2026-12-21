import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { gateAdminApi, writeAdminAuditLog } from "@/lib/auth/admin-api";

const guideSchema = z.object({
  kind: z.literal("GUIDE"),
  title: z.string().trim().min(4).max(200),
  slug: z.string().trim().min(2).max(160),
  excerpt: z.string().trim().min(10).max(500),
  content: z.string().trim().min(20).max(20000),
  readMinutes: z.number().int().min(1).max(60).default(5),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).default("PUBLISHED"),
});

const sectionSchema = z.object({
  kind: z.literal("SECTION"),
  title: z.string().trim().min(2).max(160),
  slug: z.string().trim().min(2).max(120),
  subtitle: z.string().trim().max(300).optional(),
  sectionType: z.string().trim().default("COLLECTION"),
  ctaLabel: z.string().trim().max(80).optional(),
  ctaHref: z.string().trim().max(200).optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).default("PUBLISHED"),
});

const payloadSchema = z.discriminatedUnion("kind", [guideSchema, sectionSchema]);

export async function GET(request: Request) {
  const gate = await gateAdminApi(request);
  if (!gate.ok) return gate.response;

  const [guides, sections] = await Promise.all([
    prisma.buyingGuide.findMany({ orderBy: { updatedAt: "desc" } }),
    prisma.curatedSection.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  return NextResponse.json({ guides, sections });
}

export async function POST(request: Request) {
  const gate = await gateAdminApi(request);
  if (!gate.ok) return gate.response;

  const parsed = payloadSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid content payload." }, { status: 400 });
  }

  const d = parsed.data;
  if (d.kind === "GUIDE") {
    const guide = await prisma.buyingGuide.upsert({
      where: { slug: d.slug },
      create: {
        title: d.title,
        slug: d.slug,
        excerpt: d.excerpt,
        content: d.content,
        readMinutes: d.readMinutes,
        status: d.status,
        publishedAt: d.status === "PUBLISHED" ? new Date() : null,
      },
      update: {
        title: d.title,
        excerpt: d.excerpt,
        content: d.content,
        readMinutes: d.readMinutes,
        status: d.status,
      },
    });
    await writeAdminAuditLog({
      admin: gate.admin,
      action: "GUIDE_UPSERT",
      entityType: "BuyingGuide",
      entityId: guide.id,
      summary: `Saved buying guide "${guide.title}"`,
      ipHash: gate.ipHash,
    });
    return NextResponse.json({ guide }, { status: 201 });
  }

  const section = await prisma.curatedSection.upsert({
    where: { slug: d.slug },
    create: {
      title: d.title,
      slug: d.slug,
      subtitle: d.subtitle ?? null,
      sectionType: d.sectionType,
      ctaLabel: d.ctaLabel ?? null,
      ctaHref: d.ctaHref ?? null,
      status: d.status,
    },
    update: {
      title: d.title,
      subtitle: d.subtitle ?? null,
      sectionType: d.sectionType,
      ctaLabel: d.ctaLabel ?? null,
      ctaHref: d.ctaHref ?? null,
      status: d.status,
    },
  });
  await writeAdminAuditLog({
    admin: gate.admin,
    action: "SECTION_UPSERT",
    entityType: "CuratedSection",
    entityId: section.id,
    summary: `Saved curated section "${section.title}"`,
    ipHash: gate.ipHash,
  });
  return NextResponse.json({ section }, { status: 201 });
}
