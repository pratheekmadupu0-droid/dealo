import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { gateAdminApi, writeAdminAuditLog } from "@/lib/auth/admin-api";
import {
  getAllAffiliateCredentialChecks,
  resolveAffiliateLink,
} from "@/lib/affiliate/engine";

const actionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("UPDATE_PROGRAM"),
    programId: z.string().uuid(),
    isEnabled: z.boolean(),
    isWebsiteApproved: z.boolean(),
  }),
  z.object({
    action: z.literal("CREATE_CAMPAIGN"),
    programId: z.string().uuid(),
    retailerId: z.string().uuid().optional(),
    externalCampaign: z.string().trim().min(2).max(160),
    name: z.string().trim().min(2).max(160),
    approvalStatus: z.enum(["PENDING", "APPROVED", "REJECTED", "SUSPENDED", "NOT_CONFIGURED"]),
    isActive: z.boolean(),
  }),
  z.object({
    action: z.literal("TEST_LINK"),
    retailerId: z.string().uuid(),
    destinationUrl: z.string().url(),
  }),
]);

export async function GET(request: Request) {
  const gate = await gateAdminApi(request);
  if (!gate.ok) return gate.response;

  const credentialChecks = getAllAffiliateCredentialChecks();
  const [programs, campaigns, links] = await Promise.all([
    prisma.affiliateProgram.findMany({ orderBy: { name: "asc" } }),
    prisma.affiliateCampaign.findMany({
      include: {
        program: { select: { name: true, networkType: true } },
        retailer: { select: { name: true, slug: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.affiliateLink.findMany({
      include: {
        retailer: { select: { name: true } },
        program: { select: { name: true } },
      },
      orderBy: { updatedAt: "desc" },
      take: 30,
    }),
  ]);

  return NextResponse.json({ credentialChecks, programs, campaigns, links });
}

export async function POST(request: Request) {
  const gate = await gateAdminApi(request);
  if (!gate.ok) return gate.response;

  const parsed = actionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid affiliate action." }, { status: 400 });
  }

  const data = parsed.data;

  if (data.action === "UPDATE_PROGRAM") {
    const prog = await prisma.affiliateProgram.update({
      where: { id: data.programId },
      data: {
        isEnabled: data.isEnabled,
        isWebsiteApproved: data.isWebsiteApproved,
        lastValidatedAt: new Date(),
      },
    });
    await writeAdminAuditLog({
      admin: gate.admin,
      action: "AFFILIATE_PROGRAM_UPDATE",
      entityType: "AffiliateProgram",
      entityId: prog.id,
      summary: `Updated program ${prog.name} (enabled=${data.isEnabled}, approved=${data.isWebsiteApproved})`,
      ipHash: gate.ipHash,
    });
    return NextResponse.json({ program: prog });
  }

  if (data.action === "CREATE_CAMPAIGN") {
    const campaign = await prisma.affiliateCampaign.create({
      data: {
        programId: data.programId,
        retailerId: data.retailerId ?? null,
        externalCampaign: data.externalCampaign,
        name: data.name,
        approvalStatus: data.approvalStatus,
        isActive: data.isActive,
        allowedDomains: [],
      },
    });
    await writeAdminAuditLog({
      admin: gate.admin,
      action: "AFFILIATE_CAMPAIGN_CREATE",
      entityType: "AffiliateCampaign",
      entityId: campaign.id,
      summary: `Created affiliate campaign ${campaign.name}`,
      ipHash: gate.ipHash,
    });
    return NextResponse.json({ campaign }, { status: 201 });
  }

  // TEST_LINK
  const retailer = await prisma.retailer.findUnique({
    where: { id: data.retailerId },
    include: { campaigns: { include: { program: true } } },
  });
  if (!retailer) {
    return NextResponse.json({ error: "Retailer not found." }, { status: 404 });
  }

  const activePrograms = await prisma.affiliateProgram.findMany({
    where: { isEnabled: true, isWebsiteApproved: true },
  });

  const result = await resolveAffiliateLink(
    {
      destinationUrl: data.destinationUrl,
      retailerSlug: retailer.slug,
      retailerAllowedDomains: retailer.allowedDomains,
      activePrograms: activePrograms.map((p) => ({
        id: p.id,
        networkType: p.networkType,
        isEnabled: p.isEnabled,
        isWebsiteApproved: p.isWebsiteApproved,
        disclosureText: p.disclosureText,
      })),
      campaigns: retailer.campaigns.map((c) => ({
        id: c.id,
        programId: c.programId,
        networkType: c.program.networkType,
        externalCampaign: c.externalCampaign,
        approvalStatus: c.approvalStatus,
        isActive: c.isActive,
        priority: c.priority,
        allowedDomains: c.allowedDomains,
      })),
    },
    { callRemoteConversionApi: false }
  );

  return NextResponse.json({ result });
}
