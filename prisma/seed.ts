import "dotenv/config";
import { Prisma, PrismaClient } from "@prisma/client";
import {
  DEMO_BRANDS,
  DEMO_BUYING_GUIDES,
  DEMO_CATEGORIES,
  DEMO_PRODUCTS,
  DEMO_RETAILERS,
} from "../src/lib/catalog/demo-data";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Dealo demonstration catalog into PostgreSQL...");

  // 1. Brands
  const brandMap = new Map<string, string>();
  for (const b of DEMO_BRANDS) {
    const record = await prisma.brand.upsert({
      where: { slug: b.slug },
      create: {
        name: b.name,
        slug: b.slug,
        description: b.description,
        isFeatured: b.isFeatured,
        status: "PUBLISHED",
      },
      update: {
        name: b.name,
        description: b.description,
        isFeatured: b.isFeatured,
      },
    });
    brandMap.set(b.slug, record.id);
  }

  // 2. Categories
  const categoryMap = new Map<string, string>();
  for (const c of DEMO_CATEGORIES) {
    const record = await prisma.category.upsert({
      where: { slug: c.slug },
      create: {
        name: c.name,
        slug: c.slug,
        description: c.description,
        iconName: c.iconName,
        sortOrder: c.sortOrder,
        status: "PUBLISHED",
      },
      update: {
        name: c.name,
        description: c.description,
        iconName: c.iconName,
        sortOrder: c.sortOrder,
      },
    });
    categoryMap.set(c.slug, record.id);
  }

  // 3. Retailers
  const retailerMap = new Map<string, string>();
  for (const r of DEMO_RETAILERS) {
    const record = await prisma.retailer.upsert({
      where: { slug: r.slug },
      create: {
        name: r.name,
        slug: r.slug,
        domain: r.domain,
        allowedDomains: r.allowedDomains,
        websiteUrl: r.websiteUrl,
        defaultShippingInr: new Prisma.Decimal(r.defaultShippingInr),
        freeShippingAbove: new Prisma.Decimal(r.freeShippingAbove),
        isActive: true,
        isAuthorized: true,
      },
      update: {
        name: r.name,
        allowedDomains: r.allowedDomains,
        websiteUrl: r.websiteUrl,
      },
    });
    retailerMap.set(r.slug, record.id);
  }

  // 4. Affiliate Programs (honest NOT_CONFIGURED defaults until real credentials are supplied)
  const programs = [
    {
      name: "Amazon Associates India",
      networkType: "AMAZON_ASSOCIATES_IN" as const,
      disclosureText: "As an Amazon Associate, Dealo earns from qualifying purchases.",
    },
    {
      name: "Amazon Creators API",
      networkType: "AMAZON_CREATORS_API" as const,
      disclosureText: "As an Amazon Associate, Dealo earns from qualifying purchases.",
    },
    {
      name: "Flipkart Affiliate Program",
      networkType: "FLIPKART_AFFILIATE" as const,
      disclosureText: "Dealo may earn an affiliate commission on eligible Flipkart purchases.",
    },
    {
      name: "Cuelinks Network",
      networkType: "CUELINKS" as const,
      disclosureText: "Dealo may earn an affiliate commission through Cuelinks partner links.",
    },
    {
      name: "Admitad Affiliate Network",
      networkType: "ADMITAD" as const,
      disclosureText: "Dealo may earn an affiliate commission through Admitad partner links.",
    },
    {
      name: "Direct Merchant Partnerships",
      networkType: "DIRECT_MERCHANT" as const,
      disclosureText: "Dealo may earn a referral commission through authorized brand partnerships.",
    },
  ];

  for (const p of programs) {
    await prisma.affiliateProgram.upsert({
      where: { networkType: p.networkType },
      create: {
        name: p.name,
        networkType: p.networkType,
        isEnabled: false,
        isWebsiteApproved: false,
        credentialStatus: "NOT_CONFIGURED",
        disclosureRequired: true,
        disclosureText: p.disclosureText,
      },
      update: {
        name: p.name,
        disclosureText: p.disclosureText,
      },
    });
  }

  // 5. Products, Variants, Offers, and Price History
  const seededProductIds: string[] = [];
  for (const prod of DEMO_PRODUCTS) {
    const brandId = brandMap.get(prod.brandSlug)!;
    const categoryId = categoryMap.get(prod.categorySlug)!;

    const productRecord = await prisma.product.upsert({
      where: { slug: prod.slug },
      create: {
        slug: prod.slug,
        name: prod.name,
        subtitle: prod.subtitle,
        description: prod.description,
        brandId,
        categoryId,
        modelNumber: prod.modelNumber,
        manufacturerPartNo: prod.manufacturerPartNo,
        primaryImageUrl: prod.primaryImageUrl,
        galleryUrls: [prod.primaryImageUrl],
        highlights: prod.highlights,
        specs: prod.specs as Prisma.InputJsonValue,
        status: "PUBLISHED",
        isTrending: prod.isTrending,
        isFeatured: prod.isFeatured,
        publishedAt: new Date(),
      },
      update: {
        name: prod.name,
        subtitle: prod.subtitle,
        description: prod.description,
        primaryImageUrl: prod.primaryImageUrl,
        highlights: prod.highlights,
        specs: prod.specs as Prisma.InputJsonValue,
        isTrending: prod.isTrending,
        isFeatured: prod.isFeatured,
      },
    });

    seededProductIds.push(productRecord.id);

    for (const v of prod.variants) {
      const variantRecord = await prisma.productVariant.upsert({
        where: { slug: v.slug },
        create: {
          productId: productRecord.id,
          sku: v.sku,
          variantName: v.variantName,
          slug: v.slug,
          gtin: v.gtin,
          ean: v.ean,
          asin: v.asin,
          flipkartFsn: v.flipkartFsn,
          mpn: v.mpn,
          color: v.color,
          storage: v.storage,
          ram: v.ram,
          size: v.size,
          condition: v.condition,
          imageUrl: v.imageUrl,
          status: "PUBLISHED",
        },
        update: {
          variantName: v.variantName,
          imageUrl: v.imageUrl,
        },
      });

      // Determine lowest eligible offer among verified in-stock offers
      const validTotals = v.offers
        .filter((o) => o.isPriceVerified && o.price !== null && o.stockStatus !== "OUT_OF_STOCK")
        .map((o) => (o.price as number) + (o.shippingCost ?? 0));
      const minTotal = validTotals.length > 0 ? Math.min(...validTotals) : null;

      for (const o of v.offers) {
        const retailerId = retailerMap.get(o.retailerSlug)!;
        const totalCost =
          o.isPriceVerified && o.price !== null ? o.price + (o.shippingCost ?? 0) : null;
        const discountPct =
          o.isPriceVerified && o.price !== null && o.mrp !== null && o.mrp > o.price
            ? Number((((o.mrp - o.price) / o.mrp) * 100).toFixed(1))
            : null;

        await prisma.retailerOffer.upsert({
          where: {
            variantId_retailerId: {
              variantId: variantRecord.id,
              retailerId,
            },
          },
          create: {
            variantId: variantRecord.id,
            retailerId,
            externalProductId: o.externalProductId,
            destinationUrl: o.destinationUrl,
            titleAtRetailer: o.titleAtRetailer,
            price: o.price !== null ? new Prisma.Decimal(o.price) : null,
            mrp: o.mrp !== null ? new Prisma.Decimal(o.mrp) : null,
            shippingCost: o.shippingCost !== null ? new Prisma.Decimal(o.shippingCost) : null,
            platformFeeInr: o.retailerSlug === "flipkart" ? new Prisma.Decimal(99) : new Prisma.Decimal(0),
            totalKnownCost: totalCost !== null ? new Prisma.Decimal(totalCost) : null,
            stockStatus: o.stockStatus,
            verificationStatus: o.isPriceVerified ? "VERIFIED" : "UNVERIFIED",
            isPriceVerified: o.isPriceVerified,
            isComparable: o.isComparable,
            isLowestEligible: minTotal !== null && totalCost === minTotal,
            warrantyDetails: "1 Year Official Brand Warranty (India)",
            deliveryEstimate: o.retailerSlug === "amazon-in" ? "1-2 days" : "2-3 days",
            sellerReliability: new Prisma.Decimal(4.7),
            verifiedDiscountPct: discountPct !== null ? new Prisma.Decimal(discountPct) : null,
            cardDiscounts: o.cardDiscounts ? (o.cardDiscounts as Prisma.InputJsonValue) : Prisma.JsonNull,
            exchangeOffer: o.exchangeOffer ?? null,
            membershipOffer: o.membershipOffer ?? null,
            lastVerifiedAt: o.isPriceVerified ? new Date() : null,
          },
          update: {
            price: o.price !== null ? new Prisma.Decimal(o.price) : null,
            mrp: o.mrp !== null ? new Prisma.Decimal(o.mrp) : null,
            platformFeeInr: o.retailerSlug === "flipkart" ? new Prisma.Decimal(99) : new Prisma.Decimal(0),
            totalKnownCost: totalCost !== null ? new Prisma.Decimal(totalCost) : null,
            warrantyDetails: "1 Year Official Brand Warranty (India)",
            deliveryEstimate: o.retailerSlug === "amazon-in" ? "1-2 days" : "2-3 days",
            sellerReliability: new Prisma.Decimal(4.7),
            isLowestEligible: minTotal !== null && totalCost === minTotal,
            lastVerifiedAt: o.isPriceVerified ? new Date() : null,
          },
        });
      }

      // Seed price history if none exists yet for this variant
      const existingHistoryCount = await prisma.priceHistory.count({
        where: { variantId: variantRecord.id },
      });

      if (existingHistoryCount === 0) {
        for (const point of v.priceHistorySeries) {
          const retailerId = retailerMap.get(point.retailerSlug)!;
          await prisma.priceHistory.create({
            data: {
              variantId: variantRecord.id,
              retailerId,
              price: new Prisma.Decimal(point.price),
              mrp: point.mrp ? new Prisma.Decimal(point.mrp) : null,
              shipping: new Prisma.Decimal(0),
              totalCost: new Prisma.Decimal(point.price),
              stockStatus: "IN_STOCK",
              source: "DEMO_SEED",
              recordedAt: new Date(Date.now() - point.daysAgo * 86400 * 1000),
            },
          });
        }
      }
    }
  }

  // 6. Buying Guides
  for (const g of DEMO_BUYING_GUIDES) {
    await prisma.buyingGuide.upsert({
      where: { slug: g.slug },
      create: {
        slug: g.slug,
        title: g.title,
        excerpt: g.excerpt,
        content: g.content,
        coverImage: g.coverImage,
        categoryId: categoryMap.get(g.categorySlug) ?? null,
        readMinutes: g.readMinutes,
        status: "PUBLISHED",
        publishedAt: new Date(),
      },
      update: {
        title: g.title,
        excerpt: g.excerpt,
        content: g.content,
        coverImage: g.coverImage,
      },
    });
  }

  // 7. Curated Sections & Default Website Settings
  await prisma.curatedSection.upsert({
    where: { slug: "verified-flagship-drops" },
    create: {
      slug: "verified-flagship-drops",
      title: "Verified Price Drops",
      subtitle: "Offers verified against recent authorized retail history",
      sectionType: "DEALS",
      ctaLabel: "Explore all verified deals",
      ctaHref: "/deals",
      productIds: seededProductIds.slice(0, 4),
      sortOrder: 1,
      status: "PUBLISHED",
    },
    update: {
      productIds: seededProductIds.slice(0, 4),
    },
  });

  await prisma.websiteSetting.upsert({
    where: { key: "site_identity" },
    create: {
      key: "site_identity",
      category: "BRANDING",
      isPublic: true,
      description: "Public brand metadata and tagline",
      value: {
        brandName: "Dealo",
        tagline: "Shop smarter. Save bigger.",
        supportEmail: "support@dealo.in",
        currency: "INR",
        demonstrationCatalogNotice: true,
      },
    },
    update: {},
  });

  await prisma.seoMetadata.upsert({
    where: { path: "/" },
    create: {
      path: "/",
      title: "Dealo — Don't just find a deal. Make one.",
      description:
        "Search. Compare. Negotiate. Save. India's AI-powered price comparison, TruePrice calculator, and Dealo Connect deal negotiation platform.",
      noIndex: false,
    },
    update: {
      title: "Dealo — Don't just find a deal. Make one.",
    },
  });

  // 8. Product Embeddings for Dealo Lens visual & keyword matching
  const allProducts = await prisma.product.findMany({
    include: { category: true, brand: true },
  });
  for (const prod of allProducts) {
    const catSlug = prod.category.slug;
    const vector = [
      catSlug === "smartphones" ? 0.95 : 0.15,
      catSlug === "laptops" ? 0.95 : 0.15,
      catSlug === "audio" ? 0.95 : 0.15,
      catSlug === "wearables" ? 0.95 : 0.15,
      catSlug === "cameras" ? 0.95 : 0.15,
      catSlug === "televisions" ? 0.95 : 0.15,
    ];
    await prisma.productEmbedding.upsert({
      where: { productId: prod.id },
      create: {
        productId: prod.id,
        visualKeywords: [
          prod.brand.name.toLowerCase(),
          prod.category.slug,
          ...prod.name.toLowerCase().split(/\s+/).slice(0, 4),
        ],
        dominantColors: ["black", "silver", "titanium", "navy"],
        categoryHints: [prod.category.slug, prod.brand.slug],
        embeddingVector: vector,
      },
      update: {
        embeddingVector: vector,
      },
    });
  }

  // 9. Authorized Hyderabad Local Merchants (Expandable across India)
  const localMerchants = [
    {
      firebaseUid: "merchant-seed-hyderabad-banjara",
      email: "banjara-electronics@example.in",
      displayName: "Deccan Flagship Electronics",
      businessName: "Deccan Flagship Electronics",
      slug: "deccan-flagship-electronics",
      city: "Hyderabad",
      state: "Telangana",
      pinCode: "500034",
      branchName: "Banjara Hills Road No. 12",
      addressLine: "Plot 44, Road No. 12, Banjara Hills",
      phone: "+91-40-2335-0100",
      hours: "10:30 AM – 9:30 PM",
      reliability: 4.8,
    },
    {
      firebaseUid: "merchant-seed-hyderabad-madhapur",
      email: "hitec-digital-hub@example.in",
      displayName: "HITEC Digital Hub",
      businessName: "HITEC Digital Hub",
      slug: "hitec-digital-hub",
      city: "Hyderabad",
      state: "Telangana",
      pinCode: "500081",
      branchName: "Madhapur Cyber Towers Ave",
      addressLine: "1st Floor, Trendz Arcade, Madhapur",
      phone: "+91-40-4018-2210",
      hours: "10:00 AM – 10:00 PM",
      reliability: 4.6,
    },
  ];

  for (const lm of localMerchants) {
    const userRec = await prisma.user.upsert({
      where: { firebaseUid: lm.firebaseUid },
      create: {
        firebaseUid: lm.firebaseUid,
        email: lm.email,
        displayName: lm.displayName,
        role: "MERCHANT",
        city: lm.city,
        pinCode: lm.pinCode,
      },
      update: {},
    });

    const merchantRec = await prisma.merchant.upsert({
      where: { slug: lm.slug },
      create: {
        ownerUserId: userRec.id,
        businessName: lm.businessName,
        slug: lm.slug,
        supportPhone: lm.phone,
        supportEmail: lm.email,
        status: "APPROVED",
        reliability: new Prisma.Decimal(lm.reliability),
        isLocalStore: true,
        description: `Verified retail store in ${lm.city} offering same-day store pickup and sealed GST invoice warranty.`,
      },
      update: {
        status: "APPROVED",
      },
    });

    const locCount = await prisma.merchantLocation.count({
      where: { merchantId: merchantRec.id },
    });
    if (locCount === 0) {
      await prisma.merchantLocation.create({
        data: {
          merchantId: merchantRec.id,
          branchName: lm.branchName,
          addressLine: lm.addressLine,
          city: lm.city,
          state: lm.state,
          pinCode: lm.pinCode,
          phone: lm.phone,
          openingHours: lm.hours,
          pickupAvailable: true,
          deliveryAvailable: true,
        },
      });
    }
  }

  console.log("Dealo demonstration seed complete.");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
