import { describe, it, expect, afterEach } from "vitest";
import { resolveAffiliateLink, stripConflictingAffiliateParams } from "@/lib/affiliate/engine";

describe("Affiliate Marketing Engine", () => {
  const origTag = process.env.AMAZON_ASSOCIATES_TAG;

  afterEach(() => {
    if (origTag !== undefined) process.env.AMAZON_ASSOCIATES_TAG = origTag;
    else delete process.env.AMAZON_ASSOCIATES_TAG;
  });

  it("strips conflicting affiliate tags and applies configured Amazon Associates IN tag", async () => {
    process.env.AMAZON_ASSOCIATES_TAG = "dealo21-21";

    const result = await resolveAffiliateLink({
      destinationUrl: "https://www.amazon.in/dp/B0DGJ7R9YQ?tag=oldtag-21&ascsubtag=xyz",
      retailerSlug: "amazon-in",
      retailerAllowedDomains: ["amazon.in"],
      activePrograms: [
        {
          id: "prog-amz",
          networkType: "AMAZON_ASSOCIATES_IN",
          isEnabled: true,
          isWebsiteApproved: true,
        },
        {
          id: "prog-cue",
          networkType: "CUELINKS",
          isEnabled: true,
          isWebsiteApproved: true,
        },
      ],
      campaigns: [
        {
          id: "camp-amz",
          programId: "prog-amz",
          networkType: "AMAZON_ASSOCIATES_IN",
          externalCampaign: "amazon-in-default",
          approvalStatus: "APPROVED",
          isActive: true,
          priority: 1,
          allowedDomains: ["amazon.in"],
        },
      ],
    });

    expect(result.validDestination).toBe(true);
    expect(result.isMonetized).toBe(true);
    expect(result.trackingMode).toBe("AMAZON_ASSOCIATES_DIRECT");
    expect(result.monetizedUrl).toContain("tag=dealo21-21");
    expect(result.monetizedUrl).not.toContain("oldtag-21");
    expect(result.monetizedUrl).not.toContain("ascsubtag");
  });

  it("falls back to normal link when campaign is pending or credentials missing", async () => {
    delete process.env.AMAZON_ASSOCIATES_TAG;

    const result = await resolveAffiliateLink({
      destinationUrl: "https://www.amazon.in/dp/B0DGJ7R9YQ",
      retailerSlug: "amazon-in",
      retailerAllowedDomains: ["amazon.in"],
      activePrograms: [],
      campaigns: [],
    });

    expect(result.validDestination).toBe(true);
    expect(result.isMonetized).toBe(false);
    expect(result.trackingMode).toBe("NORMAL_LINK");
    expect(result.monetizedUrl).toBe("https://www.amazon.in/dp/B0DGJ7R9YQ");
  });

  it("blocks unapproved merchant domains and SSRF targets", async () => {
    const result = await resolveAffiliateLink({
      destinationUrl: "http://169.254.169.254/latest/meta-data",
      retailerSlug: "amazon-in",
      retailerAllowedDomains: ["amazon.in"],
      activePrograms: [],
      campaigns: [],
    });

    expect(result.validDestination).toBe(false);
    expect(result.trackingMode).toBe("BLOCKED_DESTINATION");
  });

  it("strips conflicting query params cleanly", () => {
    const cleaned = stripConflictingAffiliateParams(
      "https://www.flipkart.com/item?pid=123&affid=someone&cmpid=old"
    );
    expect(cleaned).toContain("pid=123");
    expect(cleaned).not.toContain("affid");
  });
});
