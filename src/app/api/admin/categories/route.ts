import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { gateAdminApi, writeAdminAuditLog } from "@/lib/auth/admin-api";

const categorySchema = z.object({
  kind: z.enum(["CATEGORY", "BRAND"]),
  name: z.string().trim().min(2).max(100),
  slug: z.string().trim().min(2).max(100),
  description: z.string().trim().max(400).optional(),
  isFeatured: z.boolean().optional(),
});

export async function GET(request: Request) {
  const gate = await gateAdminApi(request);
  if (!gate.ok) return gate.response;

  const [categories, brands] = await Promise.all([
    prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.brand.findMany({ orderBy: { name: "asc" } }),
  ]);

  return NextResponse.json({ categories, brands });
}

export async function POST(request: Request) {
  const gate = await gateAdminApi(request);
  if (!gate.ok) return gate.response;

  const parsed = categorySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid category/brand payload." }, { status: 400 });
  }

  const d = parsed.data;
  if (d.kind === "CATEGORY") {
    const category = await prisma.category.create({
      data: {
        name: d.name,
        slug: d.slug,
        description: d.description ?? null,
        status: "PUBLISHED",
      },
    });
    await writeAdminAuditLog({
      admin: gate.admin,
      action: "CATEGORY_CREATE",
      entityType: "Category",
      entityId: category.id,
      summary: `Created category ${category.name}`,
      ipHash: gate.ipHash,
    });
    return NextResponse.json({ category }, { status: 201 });
  }

  const brand = await prisma.brand.create({
    data: {
      name: d.name,
      slug: d.slug,
      description: d.description ?? null,
      isFeatured: Boolean(d.isFeatured),
      status: "PUBLISHED",
    },
  });
  await writeAdminAuditLog({
    admin: gate.admin,
    action: "BRAND_CREATE",
    entityType: "Brand",
    entityId: brand.id,
    summary: `Created brand ${brand.name}`,
    ipHash: gate.ipHash,
  });
  return NextResponse.json({ brand }, { status: 201 });
}
