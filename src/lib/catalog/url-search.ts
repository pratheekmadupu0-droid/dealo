import { extractAsinFromUrl, isAmazonIndiaUrl } from "@/lib/affiliate/amazon";
import { extractFlipkartFsnFromUrl, isFlipkartUrl } from "@/lib/affiliate/flipkart";

export interface ParsedSearchQuery {
  raw: string;
  isUrl: boolean;
  retailerHint?: "amazon-in" | "flipkart";
  extractedId?: string;
  textQuery: string;
}

/**
 * Supports product names, brands, model numbers, categories, and supported e-commerce URLs.
 */
export function parseUniversalSearchQuery(input: string): ParsedSearchQuery {
  const raw = input.trim();
  if (!raw) {
    return { raw: "", isUrl: false, textQuery: "" };
  }

  if (/^https?:\/\//i.test(raw)) {
    if (isAmazonIndiaUrl(raw)) {
      const asin = extractAsinFromUrl(raw);
      return {
        raw,
        isUrl: true,
        retailerHint: "amazon-in",
        extractedId: asin ?? undefined,
        textQuery: asin || raw,
      };
    }

    if (isFlipkartUrl(raw)) {
      const fsn = extractFlipkartFsnFromUrl(raw);
      return {
        raw,
        isUrl: true,
        retailerHint: "flipkart",
        extractedId: fsn ?? undefined,
        textQuery: fsn || raw,
      };
    }

    // Extract readable slug words from unsupported/generic product URLs
    try {
      const pathname = new URL(raw).pathname;
      const tokens = pathname
        .split(/[\/\-_]+/)
        .filter((t) => t.length > 2 && !/^(dp|gp|product|p|itm)$/i.test(t))
        .slice(0, 5)
        .join(" ");
      return { raw, isUrl: true, textQuery: tokens || raw };
    } catch {
      return { raw, isUrl: false, textQuery: raw };
    }
  }

  return { raw, isUrl: false, textQuery: raw };
}
