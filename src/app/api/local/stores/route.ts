import { NextResponse } from "next/server";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";

export async function GET(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "PostgreSQL not configured." }, { status: 503 });
  }

  const { searchParams } = new URL(request.url);
  const city = searchParams.get("city")?.trim();
  const pin = searchParams.get("pin")?.trim();

  const locations = await prisma.merchantLocation.findMany({
    where: {
      isActive: true,
      merchant: { status: "APPROVED" },
      ...(city ? { city: { contains: city, mode: "insensitive" } } : {}),
      ...(pin ? { pinCode: { startsWith: pin } } : {}),
    },
    include: {
      merchant: {
        select: {
          id: true,
          businessName: true,
          slug: true,
          reliability: true,
          description: true,
          supportPhone: true,
          offers: {
            include: {
              variant: {
                select: {
                  variantName: true,
                  product: { select: { name: true, slug: true } },
                },
              },
            },
            take: 5,
          },
        },
      },
    },
    orderBy: { city: "asc" },
    take: 40,
  });

  return NextResponse.json({
    stores: locations.map((loc) => ({
      id: loc.id,
      merchantId: loc.merchant.id,
      businessName: loc.merchant.businessName,
      slug: loc.merchant.slug,
      reliability: Number(loc.merchant.reliability),
      description: loc.merchant.description,
      branchName: loc.branchName,
      addressLine: loc.addressLine,
      city: loc.city,
      state: loc.state,
      pinCode: loc.pinCode,
      phone: loc.phone || loc.merchant.supportPhone,
      openingHours: loc.openingHours,
      pickupAvailable: loc.pickupAvailable,
      deliveryAvailable: loc.deliveryAvailable,
      offersCount: loc.merchant.offers.length,
    })),
  });
}
