import { NextResponse } from "next/server";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { gateAdminApi, writeAdminAuditLog } from "@/lib/auth/admin-api";

const createProductSchema = z.object({
  name: z.string().trim().min(2).max(200),
  slug: z.string().trim().min(2).max(160),
  subtitle: z.string().trim().max(260).optional(),
  description: z.string().trim().min(5).max(4000),
  brandId: z.string().uuid(),
  categoryId: z.string().uuid(),
  modelNumber: z.string().trim().max(120).optional(),
  primaryImageUrl: z.string().trim().min(1),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).default("DRAFT"),
  isTrending: z.boolean().default(false),
  isFeatured: z.boolean().default(false),
  variantName: z.string().trim().min(1).max(160).default("Standard"),
  gtin: z.string().trim().max(32).optional(),
  color: z.string().trim().max(60).optional(),
  storage: z.string().trim().max(60).optional(),
  ram: z.string().trim().max(60).optional(),
});

const patchProductSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional(),
  isTrending: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  name: z.string().trim().min(2).max(200).optional(),
});

export async function GET(request: Request) {
  const gate = await gateAdminApi(request);
  if (!gate.ok) return gate.response;

  const products = await prisma.product.findMany({
    include: {
      brand: { select: { id: true, name: true } },
      category: { select: { id: true, name: true } },
      variants: {
        include: {
          offers: { select: { id: true, price: true, isPriceVerified: true } },
        },
      },
    },
    orderBy: { updatedAt: "desc" },
    take: 100,
  });

  return NextResponse.json({ products });
}

export async function POST(request: Request) {
  const gate = await gateAdminApi(request);
  if (!gate.ok) return gate.response;

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const parsed = createProductSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Validation failed." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const product = await prisma.product.create({
    data: {
      name: d.name,
      slug: d.slug,
      subtitle: d.subtitle ?? null,
      description: d.description,
      brandId: d.brandId,
      categoryId: d.categoryId,
      modelNumber: d.modelNumber ?? null,
      primaryImageUrl: d.primaryImageUrl,
      galleryUrls: [d.primaryImageUrl],
      highlights: [],
      specs: {} as Prisma.InputJsonValue,
      status: d.status,
      isTrending: d.isTrending,
      isFeatured: d.isFeatured,
      publishedAt: d.status === "PUBLISHED" ? new Date() : null,
      variants: {
        create: {
          variantName: d.variantName,
          slug: `${d.slug}-${d.variantName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
          gtin: d.gtin || null,
          color: d.color || null,
          storage: d.storage || null,
          ram: d.ram || null,
          imageUrl: d.primaryImageUrl,
          status: d.status,
        },
      },
    },
  });

  await writeAdminAuditLog({
    admin: gate.admin,
    action: "PRODUCT_CREATE",
    entityType: "Product",
    entityId: product.id,
    summary: `Created product ${product.name}`,
    ipHash: gate.ipHash,
  });

  return NextResponse.json({ product }, { status: 201 });
}

export async function PATCH(request: Request) {
  const gate = await gateAdminApi(request);
  if (!gate.ok) return gate.response;

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const parsed = patchProductSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload." }, { status: 400 });
  }

  const { id, ...rest } = parsed.data;
  const updated = await prisma.product.update({
    where: { id },
    data: {
      ...rest,
      ...(rest.status === "PUBLISHED" ? { publishedAt: new Date() } : {}),
    },
  });

  await writeAdminAuditLog({
    admin: gate.admin,
    action: "PRODUCT_UPDATE",
    entityType: "Product",
    entityId: updated.id,
    summary: `Updated product ${updated.name}`,
    metadata: rest,
    ipHash: gate.ipHash,
  });

  return NextResponse.json({ product: updated });
}

export async function DELETE(request: Request) {
  const gate = await gateAdminApi(request);
  if (!gate.ok) return gate.response;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Product id is required." }, { status: 400 });
  }

  await prisma.product.delete({ where: { id } });

  await writeAdminAuditLog({
    admin: gate.admin,
    action: "PRODUCT_DELETE",
    entityType: "Product",
    entityId: id,
    summary: `Deleted product ${id}`,
    ipHash: gate.ipHash,
  });

  return NextResponse.json({ ok: true });
}
