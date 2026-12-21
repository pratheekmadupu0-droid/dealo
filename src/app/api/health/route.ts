import { NextResponse } from "next/server";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { isFirebaseAdminConfigured } from "@/lib/firebase/admin";

export async function GET() {
  const dbConfigured = isDatabaseConfigured();
  let dbConnected = false;
  let productCount = 0;
  let retailerCount = 0;
  let merchantCount = 0;

  if (dbConfigured) {
    try {
      await prisma.$queryRaw`SELECT 1`;
      dbConnected = true;
      [productCount, retailerCount, merchantCount] = await Promise.all([
        prisma.product.count({ where: { status: "PUBLISHED" } }),
        prisma.retailer.count({ where: { isActive: true } }),
        prisma.merchant.count({ where: { status: "APPROVED" } }),
      ]);
    } catch {
      dbConnected = false;
    }
  }

  return NextResponse.json(
    {
      status: dbConnected ? "healthy" : "degraded",
      postgresql: {
        configured: dbConfigured,
        connected: dbConnected,
        publishedProducts: productCount,
        activeRetailers: retailerCount,
        approvedMerchants: merchantCount,
      },
      firebaseAdminConfigured: isFirebaseAdminConfigured(),
      timestamp: new Date().toISOString(),
    },
    { status: dbConnected ? 200 : 503 }
  );
}
