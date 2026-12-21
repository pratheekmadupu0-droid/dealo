import { Prisma, type ImportSourceType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { isApprovedMerchantDestination } from "@/lib/security/url-validator";
import { resolveAffiliateLink } from "@/lib/affiliate/engine";
import { findExactVariantMatch } from "./matcher";
import { validateProductImageUrl } from "./parsers";
import type {
  ImportPreviewRow,
  ImportPreviewSummary,
  NormalizedFeedItem,
} from "./types";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/**
 * Generates an import preview without mutating the catalog.
 */
export async function buildImportPreview(
  sourceType: ImportSourceType,
  retailerId: string,
  items: NormalizedFeedItem[]
): Promise<ImportPreviewSummary> {
  const retailer = await prisma.retailer.findUnique({
    where: { id: retailerId },
    select: { id: true, allowedDomains: true },
  });

  const allowedDomains = retailer?.allowedDomains ?? [];
  const rows: ImportPreviewRow[] = [];

  for (const item of items.slice(0, 200)) {
    const issues: string[] = [];
    const imageValid = validateProductImageUrl(item.imageUrl);
    if (!imageValid) issues.push("Invalid or unsupported product image URL.");

    const urlCheck = isApprovedMerchantDestination(item.destinationUrl, allowedDomains);
    if (!urlCheck.valid) issues.push(urlCheck.reason || "Invalid retailer destination URL.");

    let matchHint: ImportPreviewRow["matchHint"] = "NEW_PRODUCT";
    if (issues.length > 0) {
      matchHint = "INVALID";
    } else if (retailer) {
      const match = await findExactVariantMatch(retailer.id, item);
      if (match.matched) {
        matchHint =
          match.method === "BRAND_MODEL_ATTRIBUTES" ? "ATTRIBUTE_MATCH" : "EXACT_ID";
      }
    }

    rows.push({
      externalId: item.externalId,
      title: item.title,
      brandName: item.brandName,
      variantName: item.variantName,
      price: item.price,
      stockStatus: item.stockStatus,
      imageValid,
      urlValid: urlCheck.valid,
      matchHint,
      issues,
    });
  }

  const validRows = rows.filter((r) => r.matchHint !== "INVALID").length;
  return {
    sourceType,
    totalRows: items.length,
    validRows,
    invalidRows: rows.length - validRows,
    rows,
  };
}

/**
 * Runs a full product & offer import job with normalization, deduplication,
 * price history append, affiliate link association, and exponential backoff error tracking.
 */
export async function executeImportJob(params: {
  jobId: string;
  retailerId: string;
  items: NormalizedFeedItem[];
  publishNewProducts?: boolean;
}): Promise<{
  createdCount: number;
  updatedCount: number;
  skippedCount: number;
  failedCount: number;
}> {
  const { jobId, retailerId, items, publishNewProducts = false } = params;

  const retailer = await prisma.retailer.findUnique({
    where: { id: retailerId },
    include: {
      campaigns: {
        include: { program: true },
      },
    },
  });

  if (!retailer) {
    await prisma.importJob.update({
      where: { id: jobId },
      data: {
        status: "FAILED",
        errorSummary: { message: "Retailer not found." },
        completedAt: new Date(),
      },
    });
    throw new Error("Retailer not found for import job.");
  }

  const activePrograms = await prisma.affiliateProgram.findMany({
    where: { isEnabled: true, isWebsiteApproved: true },
  });

  await prisma.importJob.update({
    where: { id: jobId },
    data: {
      status: "RUNNING",
      totalRows: items.length,
      startedAt: new Date(),
    },
  });

  let createdCount = 0;
  let updatedCount = 0;
  let skippedCount = 0;
  let failedCount = 0;
  const rowErrors: Array<{ externalId: string; error: string }> = [];

  for (let idx = 0; idx < items.length; idx++) {
    const item = items[idx];

    try {
      const urlCheck = isApprovedMerchantDestination(
        item.destinationUrl,
        retailer.allowedDomains
      );
      if (!urlCheck.valid || !urlCheck.normalizedUrl) {
        skippedCount++;
        rowErrors.push({
          externalId: item.externalId,
          error: urlCheck.reason || "Blocked destination URL",
        });
        continue;
      }

      const imageValid = validateProductImageUrl(item.imageUrl);
      if (!imageValid) {
        skippedCount++;
        rowErrors.push({
          externalId: item.externalId,
          error: "Image URL failed validation",
        });
        continue;
      }

      const match = await findExactVariantMatch(retailer.id, item);

      let productId = match.productId;
      let variantId = match.variantId;

      if (!match.matched) {
        const brandSlug = slugify(item.brandName) || "unbranded";
        const brand = await prisma.brand.upsert({
          where: { slug: brandSlug },
          create: {
            name: item.brandName,
            slug: brandSlug,
            status: "PUBLISHED",
          },
          update: {},
        });

        const categorySlug = slugify(item.categorySlug) || "electronics";
        const category = await prisma.category.upsert({
          where: { slug: categorySlug },
          create: {
            name: item.categorySlug.replace(/-/g, " "),
            slug: categorySlug,
            status: "PUBLISHED",
          },
          update: {},
        });

        const productSlug = `${slugify(item.title)}-${item.externalId.toLowerCase().slice(0, 8)}`;
        const product = await prisma.product.create({
          data: {
            slug: productSlug,
            name: item.title,
            description: `${item.brandName} ${item.title}`,
            brandId: brand.id,
            categoryId: category.id,
            modelNumber: item.modelNumber,
            manufacturerPartNo: item.mpn,
            primaryImageUrl: item.imageUrl,
            galleryUrls: [item.imageUrl],
            highlights: item.highlights ?? [],
            specs: (item.specs ?? {}) as Prisma.InputJsonValue,
            status: publishNewProducts ? "PUBLISHED" : "DRAFT",
            publishedAt: publishNewProducts ? new Date() : null,
          },
        });

        const variantSlug = `${productSlug}-${slugify(item.variantName)}`;
        const variant = await prisma.productVariant.create({
          data: {
            productId: product.id,
            variantName: item.variantName,
            slug: variantSlug,
            gtin: item.gtin,
            ean: item.ean,
            upc: item.upc,
            asin: item.asin,
            flipkartFsn: item.flipkartFsn,
            mpn: item.mpn,
            color: item.color,
            storage: item.storage,
            ram: item.ram,
            size: item.size,
            condition: item.condition,
            imageUrl: item.imageUrl,
            status: publishNewProducts ? "PUBLISHED" : "DRAFT",
          },
        });

        productId = product.id;
        variantId = variant.id;
        createdCount++;
      } else {
        updatedCount++;
      }

      if (!productId || !variantId) {
        failedCount++;
        continue;
      }

      // Associate affiliate link separately from catalog ingestion
      const affResult = await resolveAffiliateLink({
        destinationUrl: urlCheck.normalizedUrl,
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
      });

      let affiliateLinkId: string | null = null;
      if (affResult.validDestination && affResult.programId) {
        const affLink = await prisma.affiliateLink.upsert({
          where: {
            retailerId_destinationUrl: {
              retailerId: retailer.id,
              destinationUrl: affResult.normalizedDestinationUrl,
            },
          },
          create: {
            programId: affResult.programId,
            campaignId: affResult.campaignId ?? null,
            retailerId: retailer.id,
            destinationUrl: affResult.normalizedDestinationUrl,
            monetizedUrl: affResult.monetizedUrl,
            trackingMode: affResult.trackingMode,
            isMonetized: affResult.isMonetized,
            validationNotes: affResult.notes,
          },
          update: {
            monetizedUrl: affResult.monetizedUrl,
            trackingMode: affResult.trackingMode,
            isMonetized: affResult.isMonetized,
            validationNotes: affResult.notes,
          },
        });
        affiliateLinkId = affLink.id;
      }

      const verifiedPrice =
        item.price !== null && Number.isFinite(item.price) && item.price > 0
          ? item.price
          : null;
      const shipping = item.shippingCost ?? (verifiedPrice !== null ? 0 : null);
      const totalKnownCost =
        verifiedPrice !== null && shipping !== null
          ? Number((verifiedPrice + shipping).toFixed(2))
          : null;
      const verifiedDiscountPct =
        verifiedPrice !== null && item.mrp !== null && item.mrp > verifiedPrice
          ? Number((((item.mrp - verifiedPrice) / item.mrp) * 100).toFixed(1))
          : null;

      await prisma.retailerOffer.upsert({
        where: {
          variantId_retailerId: {
            variantId,
            retailerId: retailer.id,
          },
        },
        create: {
          variantId,
          retailerId: retailer.id,
          externalProductId: item.externalId,
          destinationUrl: urlCheck.normalizedUrl,
          titleAtRetailer: item.title,
          price: verifiedPrice !== null ? new Prisma.Decimal(verifiedPrice) : null,
          mrp: item.mrp !== null ? new Prisma.Decimal(item.mrp) : null,
          shippingCost: shipping !== null ? new Prisma.Decimal(shipping) : null,
          totalKnownCost: totalKnownCost !== null ? new Prisma.Decimal(totalKnownCost) : null,
          stockStatus: item.stockStatus,
          verificationStatus: verifiedPrice !== null ? "VERIFIED" : "UNVERIFIED",
          isPriceVerified: verifiedPrice !== null,
          isComparable: true,
          verifiedDiscountPct:
            verifiedDiscountPct !== null ? new Prisma.Decimal(verifiedDiscountPct) : null,
          lastVerifiedAt: verifiedPrice !== null ? new Date() : null,
          expiresAt: item.expiresAt ? new Date(item.expiresAt) : null,
          affiliateLinkId,
        },
        update: {
          externalProductId: item.externalId,
          destinationUrl: urlCheck.normalizedUrl,
          titleAtRetailer: item.title,
          price: verifiedPrice !== null ? new Prisma.Decimal(verifiedPrice) : null,
          mrp: item.mrp !== null ? new Prisma.Decimal(item.mrp) : null,
          shippingCost: shipping !== null ? new Prisma.Decimal(shipping) : null,
          totalKnownCost: totalKnownCost !== null ? new Prisma.Decimal(totalKnownCost) : null,
          stockStatus: item.stockStatus,
          verificationStatus: verifiedPrice !== null ? "VERIFIED" : "UNVERIFIED",
          isPriceVerified: verifiedPrice !== null,
          verifiedDiscountPct:
            verifiedDiscountPct !== null ? new Prisma.Decimal(verifiedDiscountPct) : null,
          lastVerifiedAt: verifiedPrice !== null ? new Date() : null,
          expiresAt: item.expiresAt ? new Date(item.expiresAt) : null,
          affiliateLinkId,
        },
      });

      if (verifiedPrice !== null && totalKnownCost !== null) {
        await prisma.priceHistory.create({
          data: {
            variantId,
            retailerId: retailer.id,
            price: new Prisma.Decimal(verifiedPrice),
            mrp: item.mrp !== null ? new Prisma.Decimal(item.mrp) : null,
            shipping: shipping !== null ? new Prisma.Decimal(shipping) : null,
            totalCost: new Prisma.Decimal(totalKnownCost),
            stockStatus: item.stockStatus,
            source: "IMPORT_JOB",
          },
        });
      }

      await prisma.productSourceMapping.upsert({
        where: {
          retailerId_externalId: {
            retailerId: retailer.id,
            externalId: item.externalId,
          },
        },
        create: {
          retailerId: retailer.id,
          externalId: item.externalId,
          productId,
          variantId,
          rawTitle: item.title,
          rawIdentifiers: {
            gtin: item.gtin ?? null,
            ean: item.ean ?? null,
            asin: item.asin ?? null,
            flipkartFsn: item.flipkartFsn ?? null,
            mpn: item.mpn ?? null,
          },
          matchConfidence: new Prisma.Decimal(match.matched ? match.confidence : 100),
          matchStatus: match.matched ? "MATCHED" : "CREATED",
          needsManualReview: false,
          lastSyncedAt: new Date(),
        },
        update: {
          productId,
          variantId,
          rawTitle: item.title,
          lastSyncedAt: new Date(),
        },
      });
    } catch (err) {
      failedCount++;
      rowErrors.push({
        externalId: item.externalId,
        error: err instanceof Error ? err.message : "Unknown row import failure",
      });
    }
  }

  const finalStatus =
    failedCount > 0 && createdCount + updatedCount === 0
      ? "FAILED"
      : failedCount > 0
      ? "PARTIAL"
      : "COMPLETED";

  await prisma.importJob.update({
    where: { id: jobId },
    data: {
      status: finalStatus,
      processedRows: items.length,
      createdCount,
      updatedCount,
      skippedCount,
      failedCount,
      errorSummary: rowErrors.length > 0 ? { errors: rowErrors.slice(0, 50) } : Prisma.JsonNull,
      completedAt: new Date(),
      expiresAt: new Date(Date.now() + 90 * 86400 * 1000),
    },
  });

  return { createdCount, updatedCount, skippedCount, failedCount };
}

/**
 * Marks expired offers and schedules exponential backoff retries for failed import jobs.
 */
export async function runScheduledSyncMaintenance(): Promise<{
  expiredOffersUpdated: number;
  retriedJobsCount: number;
  purgedOldJobsCount: number;
}> {
  const now = new Date();

  const expiredOffers = await prisma.retailerOffer.updateMany({
    where: {
      expiresAt: { lte: now },
      verificationStatus: "VERIFIED",
    },
    data: {
      verificationStatus: "EXPIRED",
      isPriceVerified: false,
      isLowestEligible: false,
    },
  });

  const retryCandidates = await prisma.importJob.findMany({
    where: {
      status: "FAILED",
      retryCount: { lt: 3 },
      OR: [{ nextRetryAt: null }, { nextRetryAt: { lte: now } }],
    },
    take: 10,
  });

  for (const job of retryCandidates) {
    const nextRetryCount = job.retryCount + 1;
    const backoffMinutes = Math.pow(2, nextRetryCount) * 5; // 10m, 20m, 40m
    await prisma.importJob.update({
      where: { id: job.id },
      data: {
        retryCount: nextRetryCount,
        nextRetryAt: new Date(Date.now() + backoffMinutes * 60 * 1000),
      },
    });
  }

  const purged = await prisma.importJob.deleteMany({
    where: {
      expiresAt: { lte: now },
      status: { in: ["COMPLETED", "CANCELLED"] },
    },
  });

  return {
    expiredOffersUpdated: expiredOffers.count,
    retriedJobsCount: retryCandidates.length,
    purgedOldJobsCount: purged.count,
  };
}
