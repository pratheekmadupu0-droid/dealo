import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { gateAdminApi, writeAdminAuditLog } from "@/lib/auth/admin-api";
import { validateExternalUrl } from "@/lib/security/url-validator";

const retailerSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().min(2).max(100),
  domain: z.string().trim().min(3).max(120),
  websiteUrl: z.string().trim().url(),
  allowedDomains: z.array(z.string().trim().min(3)).min(1),
  isActive: z.boolean().default(true),
  isAuthorized: z.boolean().default(true),
});

const patchRetailerSchema = z.object({
  id: z.string().uuid(),
  isActive: z.boolean().optional(),
  isAuthorized: z.boolean().optional(),
});

export async function GET(request: Request) {
  const gate = await gateAdminApi(request);
  if (!gate.ok) return gate.response;

  const retailers = await prisma.retailer.findMany({
    include: {
      _count: { select: { offers: true, campaigns: true, outboundClicks: true } },
    },
    orderBy: { name: "asc" },
  });

  return NextResponse.json({ retailers });
}

export async function POST(request: Request) {
  const gate = await gateAdminApi(request);
  if (!gate.ok) return gate.response;

  const parsed = retailerSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid retailer payload." }, { status: 400 });
  }

  const urlCheck = validateExternalUrl(parsed.data.websiteUrl);
  if (!urlCheck.valid || !urlCheck.normalizedUrl) {
    return NextResponse.json({ error: urlCheck.reason || "Invalid website URL." }, { status: 400 });
  }

  const retailer = await prisma.retailer.create({
    data: {
      ...parsed.data,
      websiteUrl: urlCheck.normalizedUrl,
    },
  });

  await writeAdminAuditLog({
    admin: gate.admin,
    action: "RETAILER_CREATE",
    entityType: "Retailer",
    entityId: retailer.id,
    summary: `Added retailer ${retailer.name}`,
    ipHash: gate.ipHash,
  });

  return NextResponse.json({ retailer }, { status: 201 });
}

export async function PATCH(request: Request) {
  const gate = await gateAdminApi(request);
  if (!gate.ok) return gate.response;

  const parsed = patchRetailerSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid retailer update." }, { status: 400 });
  }

  const { id, ...rest } = parsed.data;
  const retailer = await prisma.retailer.update({
    where: { id },
    data: rest,
  });

  await writeAdminAuditLog({
    admin: gate.admin,
    action: "RETAILER_UPDATE",
    entityType: "Retailer",
    entityId: retailer.id,
    summary: `Updated retailer ${retailer.name}`,
    metadata: rest,
    ipHash: gate.ipHash,
  });

  return NextResponse.json({ retailer });
}
