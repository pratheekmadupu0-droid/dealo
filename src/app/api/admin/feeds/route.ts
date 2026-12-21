import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { gateAdminApi, writeAdminAuditLog } from "@/lib/auth/admin-api";
import { parseCsvFeed, parseXmlFeed, parseJsonFeed } from "@/lib/importer/parsers";
import { buildImportPreview, executeImportJob } from "@/lib/importer/worker";

const feedActionSchema = z.object({
  mode: z.enum(["PREVIEW", "EXECUTE"]),
  name: z.string().trim().min(2).max(160).default("Manual Feed Import"),
  sourceType: z.enum([
    "AMAZON_CREATORS_API",
    "FLIPKART_API",
    "ADMITAD_FEED",
    "CSV_FEED",
    "XML_FEED",
    "MANUAL_JSON",
  ]),
  retailerId: z.string().uuid(),
  payloadText: z.string().min(4).max(500_000),
  publishNewProducts: z.boolean().default(false),
});

export async function GET(request: Request) {
  const gate = await gateAdminApi(request);
  if (!gate.ok) return gate.response;

  const [jobs, mappings] = await Promise.all([
    prisma.importJob.findMany({
      include: { retailer: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
    prisma.productSourceMapping.findMany({
      where: { needsManualReview: true },
      include: { retailer: { select: { name: true } } },
      take: 30,
    }),
  ]);

  return NextResponse.json({ jobs, reviewMappings: mappings });
}

export async function POST(request: Request) {
  const gate = await gateAdminApi(request);
  if (!gate.ok) return gate.response;

  const parsed = feedActionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid feed import payload." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  let parseOut: ReturnType<typeof parseCsvFeed>;

  if (d.sourceType === "CSV_FEED") {
    parseOut = parseCsvFeed(d.payloadText);
  } else if (d.sourceType === "XML_FEED") {
    parseOut = parseXmlFeed(d.payloadText);
  } else {
    try {
      const jsonParsed = JSON.parse(d.payloadText);
      parseOut = parseJsonFeed(jsonParsed);
    } catch {
      return NextResponse.json({ error: "Invalid JSON feed payload." }, { status: 400 });
    }
  }

  if (parseOut.items.length === 0) {
    return NextResponse.json(
      { error: parseOut.errors[0] || "No valid feed items found.", errors: parseOut.errors },
      { status: 400 }
    );
  }

  if (d.mode === "PREVIEW") {
    const preview = await buildImportPreview(d.sourceType, d.retailerId, parseOut.items);
    return NextResponse.json({ preview, parseErrors: parseOut.errors });
  }

  const job = await prisma.importJob.create({
    data: {
      name: d.name,
      sourceType: d.sourceType,
      retailerId: d.retailerId,
      status: "PENDING",
      totalRows: parseOut.items.length,
      triggeredByUid: gate.admin.uid,
    },
  });

  const summary = await executeImportJob({
    jobId: job.id,
    retailerId: d.retailerId,
    items: parseOut.items,
    publishNewProducts: d.publishNewProducts,
  });

  await writeAdminAuditLog({
    admin: gate.admin,
    action: "FEED_IMPORT_EXECUTE",
    entityType: "ImportJob",
    entityId: job.id,
    summary: `Executed ${d.sourceType} import "${d.name}" (created=${summary.createdCount}, updated=${summary.updatedCount}, skipped=${summary.skippedCount}, failed=${summary.failedCount})`,
    ipHash: gate.ipHash,
  });

  return NextResponse.json({ jobId: job.id, summary, parseErrors: parseOut.errors }, { status: 201 });
}
