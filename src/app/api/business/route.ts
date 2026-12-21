import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { verifyCustomerFromRequest } from "@/lib/auth/customer-guard";
import { safeText } from "@/lib/security/sanitize";

const actionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("REGISTER_MERCHANT"),
    businessName: z.string().trim().min(2).max(160),
    gstin: z.string().trim().max(20).optional(),
    websiteUrl: z.string().trim().max(240).optional(),
    supportPhone: z.string().trim().min(7).max(20),
    supportEmail: z.string().trim().email(),
    description: z.string().trim().max(500).optional(),
    branchName: z.string().trim().min(2).max(120),
    addressLine: z.string().trim().min(5).max(240),
    city: z.string().trim().min(2).max(80),
    state: z.string().trim().min(2).max(80),
    pinCode: z.string().trim().regex(/^\d{6}$/),
  }),
  z.object({
    action: z.literal("SUBMIT_QUOTE"),
    dealRequestId: z.string().uuid(),
    quotedPriceInr: z.number().positive().max(10_000_000),
    deliveryFeeInr: z.number().min(0).max(50_000).default(0),
    warrantyTerms: z.string().trim().min(3).max(240),
    deliveryTerms: z.string().trim().min(3).max(240),
    expiresAt: z.string().refine((v) => !Number.isNaN(Date.parse(v))),
  }),
  z.object({
    action: z.literal("CREATE_CAMPAIGN"),
    name: z.string().trim().min(3).max(160),
    billingModel: z.enum(["CPC", "CPA", "SPONSORED"]),
    cpcRateInr: z.number().positive().max(1000).optional(),
    commissionPct: z.number().positive().max(50).optional(),
    dailyBudgetInr: z.number().positive().max(500_000),
  }),
]);

export async function GET(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "PostgreSQL not configured." }, { status: 503 });
  }

  const customer = await verifyCustomerFromRequest(request);
  if (!customer) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  const dbUser = await prisma.user.findUnique({
    where: { firebaseUid: customer.uid },
    include: {
      merchant: {
        include: {
          locations: true,
          campaigns: { orderBy: { createdAt: "desc" } },
          invoices: { orderBy: { createdAt: "desc" } },
          quotes: {
            include: { dealRequest: { select: { productTitle: true, city: true } } },
            orderBy: { createdAt: "desc" },
          },
        },
      },
    },
  });

  const openDealRequests = await prisma.dealRequest.findMany({
    where: { status: { in: ["OPEN", "QUOTED", "NEGOTIATING"] } },
    orderBy: { createdAt: "desc" },
    take: 25,
  });

  return NextResponse.json({
    authenticated: true,
    razorpayConfigured: Boolean(
      process.env.RAZORPAY_KEY_ID?.trim() && process.env.RAZORPAY_KEY_SECRET?.trim()
    ),
    merchant: dbUser?.merchant
      ? {
          id: dbUser.merchant.id,
          businessName: dbUser.merchant.businessName,
          slug: dbUser.merchant.slug,
          status: dbUser.merchant.status,
          reliability: Number(dbUser.merchant.reliability),
          locations: dbUser.merchant.locations,
          campaigns: dbUser.merchant.campaigns.map((c) => ({
            ...c,
            cpcRateInr: c.cpcRateInr ? Number(c.cpcRateInr) : null,
            commissionPct: c.commissionPct ? Number(c.commissionPct) : null,
            dailyBudgetInr: Number(c.dailyBudgetInr),
            totalSpentInr: Number(c.totalSpentInr),
          })),
          invoices: dbUser.merchant.invoices.map((inv) => ({
            ...inv,
            totalInr: Number(inv.totalInr),
          })),
          quotes: dbUser.merchant.quotes.map((q) => ({
            id: q.id,
            dealRequestTitle: q.dealRequest.productTitle,
            city: q.dealRequest.city,
            quotedPriceInr: Number(q.quotedPriceInr),
            status: q.status,
          })),
        }
      : null,
    openDealRequests: openDealRequests.map((r) => ({
      id: r.id,
      productTitle: r.productTitle,
      desiredSpecs: r.desiredSpecs,
      targetBudgetInr: Number(r.targetBudgetInr),
      city: r.city,
      pinCode: r.pinCode,
      deadlineDate: r.deadlineDate.toISOString(),
      status: r.status,
    })),
  });
}

export async function POST(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "PostgreSQL not configured." }, { status: 503 });
  }

  const customer = await verifyCustomerFromRequest(request);
  if (!customer) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const parsed = actionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid business payload." },
      { status: 400 }
    );
  }

  const dbUser = await prisma.user.upsert({
    where: { firebaseUid: customer.uid },
    create: {
      firebaseUid: customer.uid,
      email: customer.email,
      displayName: customer.name,
      role: "MERCHANT",
    },
    update: { role: "MERCHANT" },
    include: { merchant: true },
  });

  const d = parsed.data;

  if (d.action === "REGISTER_MERCHANT") {
    if (dbUser.merchant) {
      return NextResponse.json(
        { error: "A merchant profile is already registered for this account." },
        { status: 409 }
      );
    }

    const baseSlug = d.businessName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60);

    const merchant = await prisma.merchant.create({
      data: {
        ownerUserId: dbUser.id,
        businessName: safeText(d.businessName, 160),
        slug: `${baseSlug}-${Date.now().toString().slice(-4)}`,
        gstin: d.gstin || null,
        websiteUrl: d.websiteUrl || null,
        supportPhone: d.supportPhone,
        supportEmail: d.supportEmail,
        description: d.description ? safeText(d.description, 500) : null,
        status: "PENDING_VERIFICATION",
        locations: {
          create: {
            branchName: safeText(d.branchName, 120),
            addressLine: safeText(d.addressLine, 240),
            city: safeText(d.city, 80),
            state: safeText(d.state, 80),
            pinCode: d.pinCode,
            phone: d.supportPhone,
          },
        },
        verifications: {
          create: {
            gstStatus: d.gstin ? "SUBMITTED" : "NOT_PROVIDED",
            status: "PENDING_VERIFICATION",
          },
        },
      },
    });

    return NextResponse.json({ merchant }, { status: 201 });
  }

  const merchant = dbUser.merchant;
  if (!merchant) {
    return NextResponse.json({ error: "Register a merchant profile first." }, { status: 404 });
  }

  if (merchant.status !== "APPROVED") {
    return NextResponse.json(
      {
        error: `Merchant account status is ${merchant.status}. Admin approval is required before submitting quotations or campaigns.`,
      },
      { status: 403 }
    );
  }

  if (d.action === "SUBMIT_QUOTE") {
    const quote = await prisma.$transaction([
      prisma.retailerQuote.create({
        data: {
          dealRequestId: d.dealRequestId,
          merchantId: merchant.id,
          quotedPriceInr: new Prisma.Decimal(d.quotedPriceInr),
          deliveryFeeInr: new Prisma.Decimal(d.deliveryFeeInr),
          warrantyTerms: safeText(d.warrantyTerms, 240),
          deliveryTerms: safeText(d.deliveryTerms, 240),
          expiresAt: new Date(d.expiresAt),
          status: "SUBMITTED",
        },
      }),
      prisma.dealRequest.update({
        where: { id: d.dealRequestId },
        data: { status: "QUOTED" },
      }),
    ]);
    return NextResponse.json({ quote: quote[0] }, { status: 201 });
  }

  // CREATE_CAMPAIGN (requires admin approval before activating)
  const campaign = await prisma.merchantCampaign.create({
    data: {
      merchantId: merchant.id,
      name: safeText(d.name, 160),
      billingModel: d.billingModel,
      cpcRateInr: d.cpcRateInr ? new Prisma.Decimal(d.cpcRateInr) : null,
      commissionPct: d.commissionPct ? new Prisma.Decimal(d.commissionPct) : null,
      dailyBudgetInr: new Prisma.Decimal(d.dailyBudgetInr),
      isApproved: false,
      isActive: false,
    },
  });

  return NextResponse.json({ campaign }, { status: 201 });
}
