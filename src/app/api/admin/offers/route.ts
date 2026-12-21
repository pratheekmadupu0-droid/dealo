import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { gateAdminApi, writeAdminAuditLog } from "@/lib/auth/admin-api";

const offerPatchSchema = z.object({
  id: z.string().uuid(),
  verificationStatus: z.enum([
    "VERIFIED",
    "UNVERIFIED",
    "EXPIRED",
    "CONFLICTING",
    "UNAVAILABLE",
  ]),
  isPriceVerified: z.boolean(),
});

export async function GET(request: Request) {
  const gate = await gateAdminApi(request);
  if (!gate.ok) return gate.response;

  const offers = await prisma.retailerOffer.findMany({
    include: {
      retailer: { select: { name: true } },
      variant: {
        select: {
          variantName: true,
          product: { select: { name: true, slug: true } },
        },
      },
    },
    orderBy: { updatedAt: "desc" },
    take: 100,
  });

  return NextResponse.json({ offers });
}

export async function PATCH(request: Request) {
  const gate = await gateAdminApi(request);
  if (!gate.ok) return gate.response;

  const parsed = offerPatchSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid offer verification update." }, { status: 400 });
  }

  const offer = await prisma.retailerOffer.update({
    where: { id: parsed.data.id },
    data: {
      verificationStatus: parsed.data.verificationStatus,
      isPriceVerified: parsed.data.isPriceVerified,
      lastVerifiedAt: parsed.data.isPriceVerified ? new Date() : null,
    },
  });

  await writeAdminAuditLog({
    admin: gate.admin,
    action: "OFFER_STATUS_UPDATE",
    entityType: "RetailerOffer",
    entityId: offer.id,
    summary: `Set offer ${offer.id} to ${parsed.data.verificationStatus}`,
    ipHash: gate.ipHash,
  });

  return NextResponse.json({ offer });
}
