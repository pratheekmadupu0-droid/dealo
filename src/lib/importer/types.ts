import type { ConditionType, ImportSourceType, StockStatus } from "@prisma/client";

export interface NormalizedFeedItem {
  externalId: string;
  title: string;
  brandName: string;
  categorySlug: string;
  modelNumber?: string;
  mpn?: string;
  gtin?: string;
  ean?: string;
  upc?: string;
  asin?: string;
  flipkartFsn?: string;
  variantName: string;
  color?: string;
  storage?: string;
  ram?: string;
  size?: string;
  condition: ConditionType;
  price: number | null;
  mrp: number | null;
  shippingCost: number | null;
  stockStatus: StockStatus;
  destinationUrl: string;
  imageUrl: string;
  specs?: Record<string, string>;
  highlights?: string[];
  expiresAt?: string;
}

export interface ImportPreviewRow {
  externalId: string;
  title: string;
  brandName: string;
  variantName: string;
  price: number | null;
  stockStatus: StockStatus;
  imageValid: boolean;
  urlValid: boolean;
  matchHint: "EXACT_ID" | "ATTRIBUTE_MATCH" | "NEW_PRODUCT" | "INVALID";
  issues: string[];
}

export interface ImportPreviewSummary {
  sourceType: ImportSourceType;
  totalRows: number;
  validRows: number;
  invalidRows: number;
  rows: ImportPreviewRow[];
}
