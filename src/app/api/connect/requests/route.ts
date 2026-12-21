import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { verifyCustomerFromRequest } from "@/lib/auth/customer-guard";
import { checkRateLimit, getClientIpIdentifier } from "@/lib/security/rate-limit";
import { safeText } from "@/lib/security/sanitize";

const createRequestSchema = z.object({
  productTitle: z.string().trim().min(2).max(200),
  desiredSpecs: z.string().trim().max(500).optional(),
  targetBudgetInr: z.number().positive().max(10_000_000),
  city: z.string().trim().min(2).max(80),
  pinCode: z.string().trim().regex(/^\d{6}$/, "Enter a valid 6-digit Indian PIN code."),
  deadlineDate: z.string().refine((val) => !Number.isNaN(Date.parse(val)), "Invalid deadline date."),
  productId: z.string().uuid().optional(),
  variantId: z.string().uuid().optional(),
});

const patchActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("ACCEPT_QUOTE"),
    quoteId: z.string().uuid(),
  }),
  z.object({
    action: z.literal("REJECT_QUOTE"),
    quoteId: z.string().uuid(),
  }),
  z.object({
    action: z.literal("COUNTER_QUOTE"),
    quoteId: z.string().uuid(),
    counterPrice: z.number().positive().max(10_000_000),
    message: z.string().trim().min(2).max(600),
  }),
  z.object({
    action: z.literal("CANCEL_REQUEST"),
    requestId: z.string().uuid(),
  }),
]);

export async function GET(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "PostgreSQL not configured." }, { status: 503 });
  }

  const { searchParams } = new URL(request.url);
  const city = searchParams.get("city")?.trim();

  const requests = await prisma.dealRequest.findMany({
    where: {
      ...(city ? { city: { equals: city, mode: "insensitive" } } : {}),
    },
    include: {
      quotes: {
        include: {
          merchant: {
            select: {
              id: true,
              businessName: true,
              slug: true,
              reliability: true,
              status: true,
            },
          },
          negotiations: {
            orderBy: { createdAt: "asc" },
          },
        },
        orderBy: { quotedPriceInr: "asc" },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 30,
  });

  return NextResponse.json({
    requests: requests.map((r) => ({
      id: r.id,
      productTitle: r.productTitle,
      desiredSpecs: r.desiredSpecs,
      targetBudgetInr: Number(r.targetBudgetInr),
      city: r.city,
      pinCode: r.pinCode,
      deadlineDate: r.deadlineDate.toISOString(),
      status: r.status,
      createdAt: r.createdAt.toISOString(),
      quotes: r.quotes.map((q) => ({
        id: q.id,
        merchantName: q.merchant.businessName,
        merchantSlug: q.merchant.slug,
        merchantReliability: Number(q.merchant.reliability),
        quotedPriceInr: Number(q.quotedPriceInr),
        deliveryFeeInr: Number(q.deliveryFeeInr),
        warrantyTerms: q.warrantyTerms,
        condition: q.condition,
        availability: q.availability,
        deliveryTerms: q.deliveryTerms,
        expiresAt: q.expiresAt.toISOString(),
        status: q.status,
        negotiations: q.negotiations.map((n) => ({
          id: n.id,
          senderRole: n.senderRole,
          counterPrice: n.counterPrice ? Number(n.counterPrice) : null,
          message: n.message,
          createdAt: n.createdAt.toISOString(),
        })),
      })),
    })),
  });
}

export async function POST(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "PostgreSQL not configured." }, { status: 503 });
  }

  const ip = getClientIpIdentifier(request.headers);
  const rl = checkRateLimit(`connect-post:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many deal requests. Try again shortly." }, { status: 429 });
  }

  const parsed = createRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid deal request." },
      { status: 400 }
    );
  }

  const customer = await verifyCustomerFromRequest(request);
  let userId: string | null = null;
  if (customer) {
    const dbUser = await prisma.user.upsert({
      where: { firebaseUid: customer.uid },
      create: {
        firebaseUid: customer.uid,
        email: customer.email,
        displayName: customer.name,
        city: parsed.data.city,
        pinCode: parsed.data.pinCode,
      },
      update: {},
    });
    userId = dbUser.id;
  }

  const created = await prisma.dealRequest.create({
    data: {
      userId,
      requesterUid: customer?.uid ?? null,
      productId: parsed.data.productId ?? null,
      variantId: parsed.data.variantId ?? null,
      productTitle: safeText(parsed.data.productTitle, 200),
      desiredSpecs: parsed.data.desiredSpecs
        ? safeText(parsed.data.desiredSpecs, 500)
        : null,
      targetBudgetInr: new Prisma.Decimal(parsed.data.targetBudgetInr),
      city: safeText(parsed.data.city, 80),
      pinCode: parsed.data.pinCode,
      deadlineDate: new Date(parsed.data.deadlineDate),
      status: "OPEN",
    },
  });

  return NextResponse.json(
    {
      request: {
        id: created.id,
        productTitle: created.productTitle,
        targetBudgetInr: Number(created.targetBudgetInr),
        city: created.city,
        pinCode: created.pinCode,
        status: created.status,
      },
    },
    { status: 201 }
  );
}

export async function PATCH(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "PostgreSQL not configured." }, { status: 503 });
  }

  const parsed = patchActionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid negotiation update." }, { status: 400 });
  }

  const d = parsed.data;
  if (d.action === "CANCEL_REQUEST") {
    const updated = await prisma.dealRequest.update({
      where: { id: d.requestId },
      data: { status: "CANCELLED" },
    });
    return NextResponse.json({ ok: true, status: updated.status });
  }

  const quote = await prisma.retailerQuote.findUnique({
    where: { id: d.quoteId },
  });
  if (!quote) {
    return NextResponse.json({ error: "Quotation not found." }, { status: 404 });
  }

  if (d.action === "ACCEPT_QUOTE") {
    await prisma.$transaction([
      prisma.retailerQuote.update({
        where: { id: quote.id },
        data: { status: "ACCEPTED" },
      }),
      prisma.dealRequest.update({
        where: { id: quote.dealRequestId },
        data: { status: "ACCEPTED" },
      }),
    ]);
    return NextResponse.json({ ok: true, quoteStatus: "ACCEPTED" });
  }

  if (d.action === "REJECT_QUOTE") {
    await prisma.retailerQuote.update({
      where: { id: quote.id },
      data: { status: "REJECTED" },
    });
    return NextResponse.json({ ok: true, quoteStatus: "REJECTED" });
  }

  // COUNTER_QUOTE
  await prisma.$transaction([
    prisma.negotiationMessage.create({
      data: {
        quoteId: quote.id,
        senderRole: "CUSTOMER",
        counterPrice: new Prisma.Decimal(d.counterPrice),
        message: safeText(d.message, 600),
      },
    }),
    prisma.retailerQuote.update({
      where: { id: quote.id },
      data: { status: "NEGOTIATING" },
    }),
    prisma.dealRequest.update({
      where: { id: quote.dealRequestId },
      data: { status: "NEGOTIATING" },
    }),
  ]);

  return NextResponse.json({ ok: true, quoteStatus: "NEGOTIATING" });
}
