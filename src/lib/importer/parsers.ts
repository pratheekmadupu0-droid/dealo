import { z } from "zod";
import { validateExternalUrl } from "@/lib/security/url-validator";
import type { NormalizedFeedItem } from "./types";

const feedItemSchema = z.object({
  externalId: z.string().min(1).max(120),
  title: z.string().min(2).max(240),
  brandName: z.string().min(1).max(100),
  categorySlug: z.string().min(1).max(100).default("electronics"),
  modelNumber: z.string().max(120).optional(),
  mpn: z.string().max(120).optional(),
  gtin: z.string().max(32).optional(),
  ean: z.string().max(32).optional(),
  upc: z.string().max(32).optional(),
  asin: z.string().max(20).optional(),
  flipkartFsn: z.string().max(32).optional(),
  variantName: z.string().min(1).max(160).default("Standard"),
  color: z.string().max(60).optional(),
  storage: z.string().max(60).optional(),
  ram: z.string().max(60).optional(),
  size: z.string().max(60).optional(),
  condition: z.enum(["NEW", "REFURBISHED", "OPEN_BOX"]).default("NEW"),
  price: z.number().positive().nullable().default(null),
  mrp: z.number().positive().nullable().default(null),
  shippingCost: z.number().min(0).nullable().default(null),
  stockStatus: z
    .enum(["IN_STOCK", "OUT_OF_STOCK", "LIMITED_STOCK", "PREORDER", "UNKNOWN"])
    .default("UNKNOWN"),
  destinationUrl: z.string().min(8),
  imageUrl: z.string().min(1),
  specs: z.record(z.string(), z.string()).optional(),
  highlights: z.array(z.string()).optional(),
  expiresAt: z.string().optional(),
});

export function validateProductImageUrl(raw: string): boolean {
  if (!raw) return false;
  if (raw.startsWith("/images/")) return true;
  const check = validateExternalUrl(raw);
  if (!check.valid) return false;
  return /\.(png|jpe?g|webp|avif|svg)(\?.*)?$/i.test(raw) || raw.includes("images");
}

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function toNumberOrNull(raw: string | undefined): number | null {
  if (!raw) return null;
  const cleaned = raw.replace(/[₹,\s]/g, "");
  if (!cleaned) return null;
  const num = Number(cleaned);
  return Number.isFinite(num) && num > 0 ? num : null;
}

/**
 * Parses an approved merchant CSV product feed into normalized feed items.
 */
export function parseCsvFeed(csvText: string): {
  items: NormalizedFeedItem[];
  errors: string[];
} {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    return { items: [], errors: ["CSV feed must contain a header row and at least one item."] };
  }

  const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
  const items: NormalizedFeedItem[] = [];
  const errors: string[] = [];

  for (let idx = 1; idx < lines.length; idx++) {
    const cols = parseCsvLine(lines[idx]);
    const row: Record<string, string> = {};
    headers.forEach((h, i) => {
      row[h] = cols[i] ?? "";
    });

    const candidate = {
      externalId: row.external_id || row.externalid || row.sku || row.asin || row.fsn,
      title: row.title || row.name,
      brandName: row.brand || row.brandname || "Unknown",
      categorySlug: row.category || row.categoryslug || "electronics",
      modelNumber: row.model || row.modelnumber || undefined,
      mpn: row.mpn || undefined,
      gtin: row.gtin || undefined,
      ean: row.ean || undefined,
      upc: row.upc || undefined,
      asin: row.asin || undefined,
      flipkartFsn: row.fsn || row.flipkartfsn || undefined,
      variantName: row.variant || row.variantname || "Standard",
      color: row.color || undefined,
      storage: row.storage || undefined,
      ram: row.ram || undefined,
      size: row.size || undefined,
      condition: (row.condition?.toUpperCase() as "NEW" | "REFURBISHED" | "OPEN_BOX") || "NEW",
      price: toNumberOrNull(row.price),
      mrp: toNumberOrNull(row.mrp),
      shippingCost: row.shipping === "0" ? 0 : toNumberOrNull(row.shipping),
      stockStatus:
        (row.stock?.toUpperCase() as NormalizedFeedItem["stockStatus"]) || "IN_STOCK",
      destinationUrl: row.url || row.destinationurl || "",
      imageUrl: row.image || row.imageurl || "",
    };

    const parsed = feedItemSchema.safeParse(candidate);
    if (!parsed.success) {
      errors.push(`Row ${idx + 1}: ${parsed.error.issues[0]?.message || "Invalid row"}`);
    } else {
      items.push(parsed.data);
    }
  }

  return { items, errors };
}

/**
 * Parses an approved merchant XML product feed into normalized feed items.
 * Safely extracts simple <item>/<product> nodes without executing DTD/XXE entities.
 */
export function parseXmlFeed(xmlText: string): {
  items: NormalizedFeedItem[];
  errors: string[];
} {
  // Reject DTD / ENTITY declarations to protect against XXE attacks
  if (/<!DOCTYPE|<!ENTITY/i.test(xmlText)) {
    return {
      items: [],
      errors: ["XML feeds containing DOCTYPE or ENTITY declarations are rejected for security."],
    };
  }

  const itemBlocks = xmlText.match(/<(?:item|product)\b[^>]*>([\s\S]*?)<\/(?:item|product)>/gi) ?? [];
  if (itemBlocks.length === 0) {
    return { items: [], errors: ["No <item> or <product> nodes found in XML feed."] };
  }

  const readTag = (block: string, tag: string): string | undefined => {
    const match = block.match(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i"));
    if (!match) return undefined;
    return match[1].replace(/^<!\[CDATA\[([\s\S]*?)\]\]>$/, "$1").trim();
  };

  const items: NormalizedFeedItem[] = [];
  const errors: string[] = [];

  itemBlocks.forEach((block, idx) => {
    const candidate = {
      externalId: readTag(block, "id") || readTag(block, "sku") || readTag(block, "asin") || "",
      title: readTag(block, "title") || readTag(block, "name") || "",
      brandName: readTag(block, "brand") || "Unknown",
      categorySlug: readTag(block, "category") || "electronics",
      modelNumber: readTag(block, "model") || readTag(block, "modelNumber"),
      mpn: readTag(block, "mpn"),
      gtin: readTag(block, "gtin"),
      ean: readTag(block, "ean"),
      upc: readTag(block, "upc"),
      asin: readTag(block, "asin"),
      flipkartFsn: readTag(block, "fsn"),
      variantName: readTag(block, "variant") || "Standard",
      color: readTag(block, "color"),
      storage: readTag(block, "storage"),
      ram: readTag(block, "ram"),
      size: readTag(block, "size"),
      condition:
        (readTag(block, "condition")?.toUpperCase() as "NEW" | "REFURBISHED" | "OPEN_BOX") ||
        "NEW",
      price: toNumberOrNull(readTag(block, "price")),
      mrp: toNumberOrNull(readTag(block, "mrp")),
      shippingCost:
        readTag(block, "shipping") === "0" ? 0 : toNumberOrNull(readTag(block, "shipping")),
      stockStatus:
        (readTag(block, "stock")?.toUpperCase() as NormalizedFeedItem["stockStatus"]) ||
        "IN_STOCK",
      destinationUrl: readTag(block, "url") || readTag(block, "link") || "",
      imageUrl: readTag(block, "image") || readTag(block, "imageUrl") || "",
    };

    const parsed = feedItemSchema.safeParse(candidate);
    if (!parsed.success) {
      errors.push(`XML item ${idx + 1}: ${parsed.error.issues[0]?.message || "Invalid item"}`);
    } else {
      items.push(parsed.data);
    }
  });

  return { items, errors };
}

export function parseJsonFeed(rawJson: unknown): {
  items: NormalizedFeedItem[];
  errors: string[];
} {
  if (!Array.isArray(rawJson)) {
    return { items: [], errors: ["JSON feed payload must be an array of product objects."] };
  }

  const items: NormalizedFeedItem[] = [];
  const errors: string[] = [];

  rawJson.forEach((entry, idx) => {
    const parsed = feedItemSchema.safeParse(entry);
    if (!parsed.success) {
      errors.push(`JSON item ${idx + 1}: ${parsed.error.issues[0]?.message || "Invalid item"}`);
    } else {
      items.push(parsed.data);
    }
  });

  return { items, errors };
}
