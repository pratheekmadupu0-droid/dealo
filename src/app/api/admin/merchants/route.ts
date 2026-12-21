import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { gateAdminApi, writeAdminAuditLog } from "@/lib/auth/admin-api";

const modSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("MERCHANT_STATUS"),
    merchantId: z.string().uuid(),
    status: z.enum(["PENDING_VERIFICATION", "APPROVED", "SUSPENDED", "REJECTED"]),
  }),
  z.object({
    action: z.literal("APPROVE_CAMPAIGN"),
    campaignId: z.string().uuid(),
    isApproved: z.boolean(),
    isActive: z.boolean(),
  }),
  z.object({
    action: z.literal("MODERATE_REQUEST"),
    requestId: z.string().uuid(),
    status: z.enum(["OPEN", "QUOTED", "NEGOTIATING", "ACCEPTED", "EXPIRED", "CANCELLED"]),
  }),
]);

export async function GET(request: Request) {
  const gate = await gateAdminApi(request);
  if (!gate.ok) return gate.response;

  const [merchants, campaigns, dealRequests] = await Promise.all([
    prisma.merchant.findMany({
      include: { locations: true, _count: { select: { quotes: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.merchantCampaign.findMany({
      include: { merchant: { select: { businessName: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.dealRequest.findMany({
      include: { _count: { select: { quotes: true } } },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
  ]);

  return NextResponse.json({ merchants, campaigns, dealRequests });
}

export async function POST(request: Request) {
  const gate = await gateAdminApi(request);
  if (!gate.ok) return gate.response;

  const parsed = modSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid moderation action." }, { status: 400 });
  }

  const d = parsed.data;
  if (d.action === "MERCHANT_STATUS") {
    const merchant = await prisma.merchant.update({
      where: { id: d.merchantId },
      data: { status: d.status },
    });
    await writeAdminAuditLog({
      admin: gate.admin,
      action: "MERCHANT_STATUS_UPDATE",
      entityType: "Merchant",
      entityId: merchant.id,
      summary: `Set merchant "${merchant.businessName}" to ${d.status}`,
      ipHash: gate.ipHash,
    });
    return NextResponse.json({ merchant });
  }

  if (d.action === "APPROVE_CAMPAIGN") {
    const campaign = await prisma.merchantCampaign.update({
      where: { id: d.campaignId },
      data: { isApproved: d.isApproved, isActive: d.isActive },
    });
    await writeAdminAuditLog({
      admin: gate.admin,
      action: "MERCHANT_CAMPAIGN_APPROVE",
      entityType: "MerchantCampaign",
      entityId: campaign.id,
      summary: `Updated merchant campaign "${campaign.name}" (approved=${d.isApproved})`,
      ipHash: gate.ipHash,
    });
    return NextResponse.json({ campaign });
  }

  const reqRow = await prisma.dealRequest.update({
    where: { id: d.requestId },
    data: { status: d.status },
  });
  await writeAdminAuditLog({
    admin: gate.admin,
    action: "DEAL_REQUEST_MODERATE",
    entityType: "DealRequest",
    entityId: reqRow.id,
    summary: `Moderated deal request "${reqRow.productTitle}" to ${d.status}`,
    ipHash: gate.ipHash,
  });
  return NextResponse.json({ dealRequest: reqRow });
}
