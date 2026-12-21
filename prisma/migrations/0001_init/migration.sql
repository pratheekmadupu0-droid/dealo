-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "PublicationStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "ConditionType" AS ENUM ('NEW', 'REFURBISHED', 'OPEN_BOX');

-- CreateEnum
CREATE TYPE "StockStatus" AS ENUM ('IN_STOCK', 'OUT_OF_STOCK', 'LIMITED_STOCK', 'PREORDER', 'UNKNOWN');

-- CreateEnum
CREATE TYPE "OfferVerificationStatus" AS ENUM ('VERIFIED', 'UNVERIFIED', 'EXPIRED', 'CONFLICTING', 'UNAVAILABLE');

-- CreateEnum
CREATE TYPE "AffiliateNetworkType" AS ENUM ('AMAZON_ASSOCIATES_IN', 'AMAZON_CREATORS_API', 'FLIPKART_AFFILIATE', 'CUELINKS', 'ADMITAD', 'DIRECT_MERCHANT');

-- CreateEnum
CREATE TYPE "CampaignApprovalStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED', 'NOT_CONFIGURED');

-- CreateEnum
CREATE TYPE "TransactionStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'PAID');

-- CreateEnum
CREATE TYPE "PayoutStatus" AS ENUM ('SCHEDULED', 'PROCESSING', 'PAID', 'FAILED');

-- CreateEnum
CREATE TYPE "ImportSourceType" AS ENUM ('AMAZON_CREATORS_API', 'FLIPKART_API', 'ADMITAD_FEED', 'CSV_FEED', 'XML_FEED', 'MANUAL_JSON');

-- CreateEnum
CREATE TYPE "ImportJobStatus" AS ENUM ('PENDING', 'PREVIEWED', 'RUNNING', 'COMPLETED', 'PARTIAL', 'FAILED', 'CANCELLED');

-- CreateTable
CREATE TABLE "Brand" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "logoUrl" TEXT,
    "websiteUrl" TEXT,
    "description" TEXT,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "status" "PublicationStatus" NOT NULL DEFAULT 'PUBLISHED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Brand_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Category" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "imageUrl" TEXT,
    "iconName" TEXT,
    "parentId" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "status" "PublicationStatus" NOT NULL DEFAULT 'PUBLISHED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Product" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "subtitle" TEXT,
    "description" TEXT NOT NULL,
    "brandId" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "modelNumber" TEXT,
    "manufacturerPartNo" TEXT,
    "primaryImageUrl" TEXT NOT NULL,
    "galleryUrls" TEXT[],
    "highlights" TEXT[],
    "specs" JSONB NOT NULL,
    "status" "PublicationStatus" NOT NULL DEFAULT 'DRAFT',
    "isTrending" BOOLEAN NOT NULL DEFAULT false,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "viewCount" INTEGER NOT NULL DEFAULT 0,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Product_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProductVariant" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "sku" TEXT,
    "variantName" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "gtin" TEXT,
    "ean" TEXT,
    "upc" TEXT,
    "asin" TEXT,
    "flipkartFsn" TEXT,
    "mpn" TEXT,
    "color" TEXT,
    "storage" TEXT,
    "ram" TEXT,
    "size" TEXT,
    "condition" "ConditionType" NOT NULL DEFAULT 'NEW',
    "attributes" JSONB,
    "imageUrl" TEXT,
    "specsOverride" JSONB,
    "status" "PublicationStatus" NOT NULL DEFAULT 'PUBLISHED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProductVariant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Retailer" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "domain" TEXT NOT NULL,
    "allowedDomains" TEXT[],
    "logoUrl" TEXT,
    "websiteUrl" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isAuthorized" BOOLEAN NOT NULL DEFAULT true,
    "defaultShippingInr" DECIMAL(12,2),
    "freeShippingAbove" DECIMAL(12,2),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Retailer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RetailerOffer" (
    "id" TEXT NOT NULL,
    "variantId" TEXT NOT NULL,
    "retailerId" TEXT NOT NULL,
    "externalProductId" TEXT,
    "destinationUrl" TEXT NOT NULL,
    "titleAtRetailer" TEXT,
    "price" DECIMAL(12,2),
    "mrp" DECIMAL(12,2),
    "shippingCost" DECIMAL(12,2),
    "totalKnownCost" DECIMAL(12,2),
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "stockStatus" "StockStatus" NOT NULL DEFAULT 'UNKNOWN',
    "verificationStatus" "OfferVerificationStatus" NOT NULL DEFAULT 'UNVERIFIED',
    "isPriceVerified" BOOLEAN NOT NULL DEFAULT false,
    "isComparable" BOOLEAN NOT NULL DEFAULT true,
    "isLowestEligible" BOOLEAN NOT NULL DEFAULT false,
    "verifiedDiscountPct" DECIMAL(5,2),
    "cardDiscounts" JSONB,
    "exchangeOffer" TEXT,
    "membershipOffer" TEXT,
    "lastVerifiedAt" TIMESTAMP(3),
    "expiresAt" TIMESTAMP(3),
    "affiliateLinkId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RetailerOffer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AffiliateProgram" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "networkType" "AffiliateNetworkType" NOT NULL,
    "isEnabled" BOOLEAN NOT NULL DEFAULT false,
    "isWebsiteApproved" BOOLEAN NOT NULL DEFAULT false,
    "credentialStatus" TEXT NOT NULL DEFAULT 'NOT_CONFIGURED',
    "disclosureRequired" BOOLEAN NOT NULL DEFAULT true,
    "disclosureText" TEXT,
    "configPublic" JSONB,
    "lastValidatedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AffiliateProgram_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AffiliateCampaign" (
    "id" TEXT NOT NULL,
    "programId" TEXT NOT NULL,
    "retailerId" TEXT,
    "externalCampaign" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "approvalStatus" "CampaignApprovalStatus" NOT NULL DEFAULT 'PENDING',
    "isActive" BOOLEAN NOT NULL DEFAULT false,
    "priority" INTEGER NOT NULL DEFAULT 100,
    "commissionModel" TEXT,
    "commissionRate" DECIMAL(5,2),
    "cookieWindowDays" INTEGER,
    "allowedDomains" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AffiliateCampaign_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AffiliateLink" (
    "id" TEXT NOT NULL,
    "programId" TEXT NOT NULL,
    "campaignId" TEXT,
    "retailerId" TEXT NOT NULL,
    "destinationUrl" TEXT NOT NULL,
    "monetizedUrl" TEXT,
    "trackingMode" TEXT NOT NULL DEFAULT 'UNAVAILABLE',
    "isMonetized" BOOLEAN NOT NULL DEFAULT false,
    "validationNotes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AffiliateLink_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OutboundClick" (
    "id" TEXT NOT NULL,
    "offerId" TEXT,
    "affiliateLinkId" TEXT,
    "productId" TEXT,
    "variantId" TEXT,
    "retailerId" TEXT NOT NULL,
    "clickToken" TEXT NOT NULL,
    "destination" TEXT NOT NULL,
    "wasMonetized" BOOLEAN NOT NULL DEFAULT false,
    "trafficSource" TEXT,
    "utmSource" TEXT,
    "utmMedium" TEXT,
    "utmCampaign" TEXT,
    "userAgentHash" TEXT,
    "ipHash" TEXT,
    "userUid" TEXT,
    "clickedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OutboundClick_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AffiliateTransaction" (
    "id" TEXT NOT NULL,
    "programId" TEXT NOT NULL,
    "campaignId" TEXT,
    "retailerId" TEXT,
    "payoutId" TEXT,
    "externalTxId" TEXT NOT NULL,
    "clickToken" TEXT,
    "orderAmount" DECIMAL(12,2) NOT NULL,
    "estimatedAmount" DECIMAL(12,2),
    "commissionAmount" DECIMAL(12,2) NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "status" "TransactionStatus" NOT NULL DEFAULT 'PENDING',
    "isEstimated" BOOLEAN NOT NULL DEFAULT true,
    "occurredAt" TIMESTAMP(3) NOT NULL,
    "reportedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AffiliateTransaction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CommissionPayout" (
    "id" TEXT NOT NULL,
    "programId" TEXT NOT NULL,
    "referenceCode" TEXT NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "status" "PayoutStatus" NOT NULL DEFAULT 'SCHEDULED',
    "periodStart" TIMESTAMP(3) NOT NULL,
    "periodEnd" TIMESTAMP(3) NOT NULL,
    "paidAt" TIMESTAMP(3),
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CommissionPayout_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PriceHistory" (
    "id" TEXT NOT NULL,
    "variantId" TEXT NOT NULL,
    "retailerId" TEXT NOT NULL,
    "price" DECIMAL(12,2) NOT NULL,
    "mrp" DECIMAL(12,2),
    "shipping" DECIMAL(12,2),
    "totalCost" DECIMAL(12,2) NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "stockStatus" "StockStatus" NOT NULL DEFAULT 'IN_STOCK',
    "source" TEXT NOT NULL DEFAULT 'AUTHORIZED_SYNC',
    "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PriceHistory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ImportJob" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "sourceType" "ImportSourceType" NOT NULL,
    "retailerId" TEXT,
    "sourceUrl" TEXT,
    "status" "ImportJobStatus" NOT NULL DEFAULT 'PENDING',
    "totalRows" INTEGER NOT NULL DEFAULT 0,
    "processedRows" INTEGER NOT NULL DEFAULT 0,
    "createdCount" INTEGER NOT NULL DEFAULT 0,
    "updatedCount" INTEGER NOT NULL DEFAULT 0,
    "skippedCount" INTEGER NOT NULL DEFAULT 0,
    "failedCount" INTEGER NOT NULL DEFAULT 0,
    "retryCount" INTEGER NOT NULL DEFAULT 0,
    "maxRetries" INTEGER NOT NULL DEFAULT 3,
    "nextRetryAt" TIMESTAMP(3),
    "previewPayload" JSONB,
    "errorSummary" JSONB,
    "retentionDays" INTEGER NOT NULL DEFAULT 90,
    "expiresAt" TIMESTAMP(3),
    "startedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "triggeredByUid" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ImportJob_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProductSourceMapping" (
    "id" TEXT NOT NULL,
    "retailerId" TEXT NOT NULL,
    "externalId" TEXT NOT NULL,
    "productId" TEXT,
    "variantId" TEXT,
    "rawTitle" TEXT NOT NULL,
    "rawIdentifiers" JSONB,
    "matchConfidence" DECIMAL(5,2),
    "matchStatus" TEXT NOT NULL DEFAULT 'MATCHED',
    "needsManualReview" BOOLEAN NOT NULL DEFAULT false,
    "lastSyncedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProductSourceMapping_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BuyingGuide" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "excerpt" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "coverImage" TEXT,
    "categoryId" TEXT,
    "readMinutes" INTEGER NOT NULL DEFAULT 5,
    "status" "PublicationStatus" NOT NULL DEFAULT 'DRAFT',
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BuyingGuide_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WebsiteSetting" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "value" JSONB NOT NULL,
    "category" TEXT NOT NULL DEFAULT 'GENERAL',
    "description" TEXT,
    "isPublic" BOOLEAN NOT NULL DEFAULT false,
    "updatedBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WebsiteSetting_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CuratedSection" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "subtitle" TEXT,
    "sectionType" TEXT NOT NULL DEFAULT 'COLLECTION',
    "imageUrl" TEXT,
    "ctaLabel" TEXT,
    "ctaHref" TEXT,
    "productIds" TEXT[],
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "status" "PublicationStatus" NOT NULL DEFAULT 'PUBLISHED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CuratedSection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SeoMetadata" (
    "id" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "canonicalUrl" TEXT,
    "ogImageUrl" TEXT,
    "noIndex" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SeoMetadata_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdminAuditLog" (
    "id" TEXT NOT NULL,
    "actorUid" TEXT NOT NULL,
    "actorEmail" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT,
    "summary" TEXT NOT NULL,
    "metadata" JSONB,
    "ipHash" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdminAuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ContactSubmission" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'OPEN',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ContactSubmission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VisitorMetric" (
    "id" TEXT NOT NULL,
    "dateKey" TEXT NOT NULL,
    "pageViews" INTEGER NOT NULL DEFAULT 0,
    "sessions" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VisitorMetric_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Brand_name_key" ON "Brand"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Brand_slug_key" ON "Brand"("slug");

-- CreateIndex
CREATE INDEX "Brand_status_isFeatured_idx" ON "Brand"("status", "isFeatured");

-- CreateIndex
CREATE UNIQUE INDEX "Category_slug_key" ON "Category"("slug");

-- CreateIndex
CREATE INDEX "Category_status_sortOrder_idx" ON "Category"("status", "sortOrder");

-- CreateIndex
CREATE INDEX "Category_parentId_idx" ON "Category"("parentId");

-- CreateIndex
CREATE UNIQUE INDEX "Product_slug_key" ON "Product"("slug");

-- CreateIndex
CREATE INDEX "Product_status_isTrending_idx" ON "Product"("status", "isTrending");

-- CreateIndex
CREATE INDEX "Product_status_isFeatured_idx" ON "Product"("status", "isFeatured");

-- CreateIndex
CREATE INDEX "Product_brandId_idx" ON "Product"("brandId");

-- CreateIndex
CREATE INDEX "Product_categoryId_idx" ON "Product"("categoryId");

-- CreateIndex
CREATE INDEX "Product_modelNumber_idx" ON "Product"("modelNumber");

-- CreateIndex
CREATE UNIQUE INDEX "ProductVariant_sku_key" ON "ProductVariant"("sku");

-- CreateIndex
CREATE UNIQUE INDEX "ProductVariant_slug_key" ON "ProductVariant"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "ProductVariant_gtin_key" ON "ProductVariant"("gtin");

-- CreateIndex
CREATE INDEX "ProductVariant_productId_status_idx" ON "ProductVariant"("productId", "status");

-- CreateIndex
CREATE INDEX "ProductVariant_ean_idx" ON "ProductVariant"("ean");

-- CreateIndex
CREATE INDEX "ProductVariant_upc_idx" ON "ProductVariant"("upc");

-- CreateIndex
CREATE INDEX "ProductVariant_asin_idx" ON "ProductVariant"("asin");

-- CreateIndex
CREATE INDEX "ProductVariant_flipkartFsn_idx" ON "ProductVariant"("flipkartFsn");

-- CreateIndex
CREATE INDEX "ProductVariant_mpn_idx" ON "ProductVariant"("mpn");

-- CreateIndex
CREATE UNIQUE INDEX "Retailer_name_key" ON "Retailer"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Retailer_slug_key" ON "Retailer"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Retailer_domain_key" ON "Retailer"("domain");

-- CreateIndex
CREATE INDEX "Retailer_isActive_isAuthorized_idx" ON "Retailer"("isActive", "isAuthorized");

-- CreateIndex
CREATE INDEX "RetailerOffer_retailerId_verificationStatus_idx" ON "RetailerOffer"("retailerId", "verificationStatus");

-- CreateIndex
CREATE INDEX "RetailerOffer_variantId_isPriceVerified_totalKnownCost_idx" ON "RetailerOffer"("variantId", "isPriceVerified", "totalKnownCost");

-- CreateIndex
CREATE INDEX "RetailerOffer_expiresAt_idx" ON "RetailerOffer"("expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "RetailerOffer_variantId_retailerId_key" ON "RetailerOffer"("variantId", "retailerId");

-- CreateIndex
CREATE UNIQUE INDEX "AffiliateProgram_name_key" ON "AffiliateProgram"("name");

-- CreateIndex
CREATE UNIQUE INDEX "AffiliateProgram_networkType_key" ON "AffiliateProgram"("networkType");

-- CreateIndex
CREATE INDEX "AffiliateCampaign_retailerId_isActive_approvalStatus_idx" ON "AffiliateCampaign"("retailerId", "isActive", "approvalStatus");

-- CreateIndex
CREATE UNIQUE INDEX "AffiliateCampaign_programId_externalCampaign_key" ON "AffiliateCampaign"("programId", "externalCampaign");

-- CreateIndex
CREATE INDEX "AffiliateLink_programId_isMonetized_idx" ON "AffiliateLink"("programId", "isMonetized");

-- CreateIndex
CREATE UNIQUE INDEX "AffiliateLink_retailerId_destinationUrl_key" ON "AffiliateLink"("retailerId", "destinationUrl");

-- CreateIndex
CREATE UNIQUE INDEX "OutboundClick_clickToken_key" ON "OutboundClick"("clickToken");

-- CreateIndex
CREATE INDEX "OutboundClick_retailerId_clickedAt_idx" ON "OutboundClick"("retailerId", "clickedAt");

-- CreateIndex
CREATE INDEX "OutboundClick_productId_clickedAt_idx" ON "OutboundClick"("productId", "clickedAt");

-- CreateIndex
CREATE INDEX "OutboundClick_clickedAt_idx" ON "OutboundClick"("clickedAt");

-- CreateIndex
CREATE INDEX "AffiliateTransaction_status_occurredAt_idx" ON "AffiliateTransaction"("status", "occurredAt");

-- CreateIndex
CREATE INDEX "AffiliateTransaction_payoutId_idx" ON "AffiliateTransaction"("payoutId");

-- CreateIndex
CREATE UNIQUE INDEX "AffiliateTransaction_programId_externalTxId_key" ON "AffiliateTransaction"("programId", "externalTxId");

-- CreateIndex
CREATE UNIQUE INDEX "CommissionPayout_referenceCode_key" ON "CommissionPayout"("referenceCode");

-- CreateIndex
CREATE INDEX "CommissionPayout_programId_status_idx" ON "CommissionPayout"("programId", "status");

-- CreateIndex
CREATE INDEX "PriceHistory_variantId_recordedAt_idx" ON "PriceHistory"("variantId", "recordedAt");

-- CreateIndex
CREATE INDEX "PriceHistory_variantId_retailerId_recordedAt_idx" ON "PriceHistory"("variantId", "retailerId", "recordedAt");

-- CreateIndex
CREATE INDEX "ImportJob_status_createdAt_idx" ON "ImportJob"("status", "createdAt");

-- CreateIndex
CREATE INDEX "ImportJob_retailerId_idx" ON "ImportJob"("retailerId");

-- CreateIndex
CREATE INDEX "ProductSourceMapping_needsManualReview_idx" ON "ProductSourceMapping"("needsManualReview");

-- CreateIndex
CREATE INDEX "ProductSourceMapping_variantId_idx" ON "ProductSourceMapping"("variantId");

-- CreateIndex
CREATE UNIQUE INDEX "ProductSourceMapping_retailerId_externalId_key" ON "ProductSourceMapping"("retailerId", "externalId");

-- CreateIndex
CREATE UNIQUE INDEX "BuyingGuide_slug_key" ON "BuyingGuide"("slug");

-- CreateIndex
CREATE INDEX "BuyingGuide_status_publishedAt_idx" ON "BuyingGuide"("status", "publishedAt");

-- CreateIndex
CREATE UNIQUE INDEX "WebsiteSetting_key_key" ON "WebsiteSetting"("key");

-- CreateIndex
CREATE INDEX "WebsiteSetting_category_isPublic_idx" ON "WebsiteSetting"("category", "isPublic");

-- CreateIndex
CREATE UNIQUE INDEX "CuratedSection_slug_key" ON "CuratedSection"("slug");

-- CreateIndex
CREATE INDEX "CuratedSection_status_sortOrder_idx" ON "CuratedSection"("status", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "SeoMetadata_path_key" ON "SeoMetadata"("path");

-- CreateIndex
CREATE INDEX "AdminAuditLog_createdAt_idx" ON "AdminAuditLog"("createdAt");

-- CreateIndex
CREATE INDEX "AdminAuditLog_entityType_entityId_idx" ON "AdminAuditLog"("entityType", "entityId");

-- CreateIndex
CREATE INDEX "ContactSubmission_status_createdAt_idx" ON "ContactSubmission"("status", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "VisitorMetric_dateKey_key" ON "VisitorMetric"("dateKey");

-- AddForeignKey
ALTER TABLE "Category" ADD CONSTRAINT "Category_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "Category"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Product" ADD CONSTRAINT "Product_brandId_fkey" FOREIGN KEY ("brandId") REFERENCES "Brand"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Product" ADD CONSTRAINT "Product_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductVariant" ADD CONSTRAINT "ProductVariant_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RetailerOffer" ADD CONSTRAINT "RetailerOffer_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "ProductVariant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RetailerOffer" ADD CONSTRAINT "RetailerOffer_retailerId_fkey" FOREIGN KEY ("retailerId") REFERENCES "Retailer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RetailerOffer" ADD CONSTRAINT "RetailerOffer_affiliateLinkId_fkey" FOREIGN KEY ("affiliateLinkId") REFERENCES "AffiliateLink"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AffiliateCampaign" ADD CONSTRAINT "AffiliateCampaign_programId_fkey" FOREIGN KEY ("programId") REFERENCES "AffiliateProgram"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AffiliateCampaign" ADD CONSTRAINT "AffiliateCampaign_retailerId_fkey" FOREIGN KEY ("retailerId") REFERENCES "Retailer"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AffiliateLink" ADD CONSTRAINT "AffiliateLink_programId_fkey" FOREIGN KEY ("programId") REFERENCES "AffiliateProgram"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AffiliateLink" ADD CONSTRAINT "AffiliateLink_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "AffiliateCampaign"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AffiliateLink" ADD CONSTRAINT "AffiliateLink_retailerId_fkey" FOREIGN KEY ("retailerId") REFERENCES "Retailer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OutboundClick" ADD CONSTRAINT "OutboundClick_offerId_fkey" FOREIGN KEY ("offerId") REFERENCES "RetailerOffer"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OutboundClick" ADD CONSTRAINT "OutboundClick_affiliateLinkId_fkey" FOREIGN KEY ("affiliateLinkId") REFERENCES "AffiliateLink"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OutboundClick" ADD CONSTRAINT "OutboundClick_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OutboundClick" ADD CONSTRAINT "OutboundClick_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "ProductVariant"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OutboundClick" ADD CONSTRAINT "OutboundClick_retailerId_fkey" FOREIGN KEY ("retailerId") REFERENCES "Retailer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AffiliateTransaction" ADD CONSTRAINT "AffiliateTransaction_programId_fkey" FOREIGN KEY ("programId") REFERENCES "AffiliateProgram"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AffiliateTransaction" ADD CONSTRAINT "AffiliateTransaction_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "AffiliateCampaign"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AffiliateTransaction" ADD CONSTRAINT "AffiliateTransaction_retailerId_fkey" FOREIGN KEY ("retailerId") REFERENCES "Retailer"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AffiliateTransaction" ADD CONSTRAINT "AffiliateTransaction_payoutId_fkey" FOREIGN KEY ("payoutId") REFERENCES "CommissionPayout"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommissionPayout" ADD CONSTRAINT "CommissionPayout_programId_fkey" FOREIGN KEY ("programId") REFERENCES "AffiliateProgram"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PriceHistory" ADD CONSTRAINT "PriceHistory_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "ProductVariant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PriceHistory" ADD CONSTRAINT "PriceHistory_retailerId_fkey" FOREIGN KEY ("retailerId") REFERENCES "Retailer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ImportJob" ADD CONSTRAINT "ImportJob_retailerId_fkey" FOREIGN KEY ("retailerId") REFERENCES "Retailer"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductSourceMapping" ADD CONSTRAINT "ProductSourceMapping_retailerId_fkey" FOREIGN KEY ("retailerId") REFERENCES "Retailer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductSourceMapping" ADD CONSTRAINT "ProductSourceMapping_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductSourceMapping" ADD CONSTRAINT "ProductSourceMapping_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "ProductVariant"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BuyingGuide" ADD CONSTRAINT "BuyingGuide_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE SET NULL ON UPDATE CASCADE;

