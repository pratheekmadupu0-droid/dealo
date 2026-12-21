import { describe, it, expect } from "vitest";
import { areVariantsEquivalent, evaluateVariantOffers } from "@/lib/catalog/comparison";
import { parseCsvFeed, parseXmlFeed } from "@/lib/importer/parsers";
import { isApprovedMerchantDestination, validateExternalUrl } from "@/lib/security/url-validator";

describe("Variant Equivalence & Price Comparison", () => {
  it("prevents comparing mismatched storage, RAM, or condition variants", () => {
    const base = {
      brandSlug: "apple",
      modelNumber: "A3293",
      storage: "256GB",
      ram: "8GB",
      condition: "NEW" as const,
    };

    expect(
      areVariantsEquivalent(base, { ...base, storage: "128GB" }).equivalent
    ).toBe(false);

    expect(
      areVariantsEquivalent(base, { ...base, condition: "REFURBISHED" }).equivalent
    ).toBe(false);

    expect(areVariantsEquivalent(base, { ...base }).equivalent).toBe(true);
  });

  it("renders Check Price for unverified offers and picks lowest verified total", () => {
    const evaluated = evaluateVariantOffers([
      {
        id: "o1",
        retailerId: "r1",
        retailerName: "Amazon India",
        price: 50000,
        mrp: 60000,
        shippingCost: 0,
        stockStatus: "IN_STOCK",
        verificationStatus: "VERIFIED",
        isPriceVerified: true,
        isComparable: true,
      },
      {
        id: "o2",
        retailerId: "r2",
        retailerName: "Flipkart",
        price: 49500,
        mrp: 60000,
        shippingCost: 1000,
        stockStatus: "IN_STOCK",
        verificationStatus: "VERIFIED",
        isPriceVerified: true,
        isComparable: true,
      },
      {
        id: "o3",
        retailerId: "r3",
        retailerName: "Croma",
        price: null,
        mrp: 60000,
        shippingCost: null,
        stockStatus: "UNKNOWN",
        verificationStatus: "UNVERIFIED",
        isPriceVerified: false,
        isComparable: true,
      },
    ]);

    const amazon = evaluated.find((o) => o.id === "o1")!;
    const flipkart = evaluated.find((o) => o.id === "o2")!;
    const croma = evaluated.find((o) => o.id === "o3")!;

    expect(amazon.totalKnownCost).toBe(50000);
    expect(amazon.isLowestPrice).toBe(true);
    expect(flipkart.totalKnownCost).toBe(50500);
    expect(flipkart.isLowestPrice).toBe(false);
    expect(croma.displayPrice).toBe("Check Price");
    expect(croma.isLowestPrice).toBe(false);
  });
});

describe("Feed Parsers & URL Security", () => {
  it("parses valid CSV product feeds", () => {
    const csv = `external_id,title,brand,category,variant,price,mrp,shipping,stock,url,image
SKU1,Test Phone,Samsung,smartphones,256GB,45000,50000,0,IN_STOCK,https://www.amazon.in/dp/B012345678,/images/products/smartphone-pro.svg`;
    const res = parseCsvFeed(csv);
    expect(res.errors).toHaveLength(0);
    expect(res.items).toHaveLength(1);
    expect(res.items[0].price).toBe(45000);
  });

  it("rejects XML feeds with XXE DOCTYPE/ENTITY declarations", () => {
    const xxe = `<?xml version="1.0"?><!DOCTYPE foo [<!ENTITY xxe SYSTEM "file:///etc/passwd">]><items><item><title>&xxe;</title></item></items>`;
    const res = parseXmlFeed(xxe);
    expect(res.items).toHaveLength(0);
    expect(res.errors[0]).toContain("DOCTYPE");
  });

  it("blocks SSRF private/loopback URLs and enforces merchant domain allowlists", () => {
    expect(validateExternalUrl("http://127.0.0.1:8080/admin").valid).toBe(false);
    expect(validateExternalUrl("javascript:alert(1)").valid).toBe(false);
    expect(
      isApprovedMerchantDestination("https://evil.com/phish", ["amazon.in"]).valid
    ).toBe(false);
    expect(
      isApprovedMerchantDestination("https://www.amazon.in/dp/B0DGJ7R9YQ", ["amazon.in"])
        .valid
    ).toBe(true);
  });
});
