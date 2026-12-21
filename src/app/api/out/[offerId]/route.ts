import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { resolveAffiliateLink } from "@/lib/affiliate/engine";
import { DEMO_PRODUCTS, DEMO_RETAILERS } from "@/lib/catalog/demo-data";
import { isApprovedMerchantDestination } from "@/lib/security/url-validator";
import { checkRateLimit, getClientIpIdentifier } from "@/lib/security/rate-limit";
import { hashIdentifier } from "@/lib/security/csrf";

export async function GET(
  request: Request,
  context: { params: Promise<{ offerId: string }> }
) {
  const { offerId } = await context.params;
  const ip = getClientIpIdentifier(request.headers);
  const rl = checkRateLimit(`out:${ip}`, 60, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 });
  }

  // Handle demo fallback offers cleanly when DEALO_ALLOW_DEMO_FALLBACK=true
  if (offerId.startsWith("demo-offer-") && process.env.DEALO_ALLOW_DEMO_FALLBACK === "true") {
    const parts = offerId.split("-");
    const pIdx = Number(parts[2]);
    const vIdx = Number(parts[3]);
    const oIdx = Number(parts[4]);
    const demoOffer = DEMO_PRODUCTS[pIdx]?.variants[vIdx]?.offers[oIdx];
    const demoRetailer = demoOffer
      ? DEMO_RETAILERS.find((r) => r.slug === demoOffer.retailerSlug)
      : null;

    if (!demoOffer || !demoRetailer) {
      return NextResponse.json({ error: "Offer not found." }, { status: 404 });
    }

    const check = isApprovedMerchantDestination(
      demoOffer.destinationUrl,
      demoRetailer.allowedDomains
    );
    if (!check.valid || !check.normalizedUrl) {
      return NextResponse.json({ error: "Blocked merchant destination." }, { status: 400 });
    }

    return NextResponse.redirect(check.normalizedUrl, { status: 302 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Offer service unavailable." }, { status: 503 });
  }

  const offer = await prisma.retailerOffer.findUnique({
    where: { id: offerId },
    include: {
      variant: { select: { id: true, productId: true } },
      retailer: {
        include: {
          campaigns: { include: { program: true } },
        },
      },
    },
  });

  if (!offer || !offer.retailer.isActive || !offer.retailer.isAuthorized) {
    return NextResponse.json({ error: "Authorized offer not found." }, { status: 404 });
  }

  const activePrograms = await prisma.affiliateProgram.findMany({
    where: { isEnabled: true, isWebsiteApproved: true },
  });

  const resolved = await resolveAffiliateLink(
    {
      destinationUrl: offer.destinationUrl,
      retailerSlug: offer.retailer.slug,
      retailerAllowedDomains: offer.retailer.allowedDomains,
      activePrograms: activePrograms.map((p) => ({
        id: p.id,
        networkType: p.networkType,
        isEnabled: p.isEnabled,
        isWebsiteApproved: p.isWebsiteApproved,
        disclosureText: p.disclosureText,
      })),
      campaigns: offer.retailer.campaigns.map((c) => ({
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

  if (!resolved.validDestination) {
    return NextResponse.json({ error: resolved.notes }, { status: 400 });
  }

  const clickToken = crypto.randomUUID();
  const ua = request.headers.get("user-agent") || "";
  const referer = request.headers.get("referer") || null;

  await prisma.outboundClick
    .create({
      data: {
        offerId: offer.id,
        affiliateLinkId: offer.affiliateLinkId,
        productId: offer.variant.productId,
        variantId: offer.variant.id,
        retailerId: offer.retailer.id,
        clickToken,
        destination: resolved.monetizedUrl,
        wasMonetized: resolved.isMonetized,
        trafficSource: referer,
        ipHash: hashIdentifier(ip),
        userAgentHash: hashIdentifier(ua),
      },
    })
    .catch(() => {});

  return NextResponse.redirect(resolved.monetizedUrl, { status: 302 });
}
