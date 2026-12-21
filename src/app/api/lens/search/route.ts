import { NextResponse } from "next/server";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { checkRateLimit, getClientIpIdentifier } from "@/lib/security/rate-limit";

const ALLOWED_IMAGE_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length === 0 || b.length === 0 || a.length !== b.length) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

export async function POST(request: Request) {
  const ip = getClientIpIdentifier(request.headers);
  const rl = checkRateLimit(`lens:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "PostgreSQL not configured." }, { status: 503 });
  }

  const formData = await request.formData().catch(() => null);
  if (!formData) {
    return NextResponse.json({ error: "Multipart form-data required." }, { status: 400 });
  }

  const file = formData.get("image");
  const hintQuery = String(formData.get("hint") || "").trim().toLowerCase();

  let detectedLabels: string[] = [];
  if (file instanceof File) {
    if (!ALLOWED_IMAGE_MIME.has(file.type)) {
      return NextResponse.json(
        { error: "Only JPEG, PNG, WebP, or AVIF images are permitted." },
        { status: 400 }
      );
    }
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: "Image must be 5 MB or smaller." }, { status: 400 });
    }

    // Extract clean filename tokens (privacy: image buffer is never written to disk)
    const cleanName = file.name
      .replace(/\.[^.]+$/, "")
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((t) => t.length >= 2);
    detectedLabels.push(...cleanName);

    // Optional Gemini Vision classification when GEMINI_API_KEY is configured
    const geminiKey = process.env.GEMINI_API_KEY?.trim();
    if (geminiKey) {
      try {
        const bytes = Buffer.from(await file.arrayBuffer()).toString("base64");
        const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
            model
          )}:generateContent?key=${encodeURIComponent(geminiKey)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [
                {
                  role: "user",
                  parts: [
                    {
                      text: "Identify the consumer product category (smartphones, laptops, audio, wearables, cameras, televisions) and likely brand/model keywords in 6 comma-separated lowercase words.",
                    },
                    { inlineData: { mimeType: file.type, data: bytes } },
                  ],
                },
              ],
            }),
            signal: AbortSignal.timeout(8000),
          }
        );
        if (res.ok) {
          const json = (await res.json()) as {
            candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
          };
          const text = json.candidates?.[0]?.content?.parts?.[0]?.text || "";
          detectedLabels.push(
            ...text
              .toLowerCase()
              .split(/[,\s]+/)
              .filter((w) => w.length >= 2)
          );
        }
      } catch {
        // Fall back to deterministic token + embedding similarity
      }
    }
  }

  if (hintQuery) {
    detectedLabels.push(...hintQuery.split(/\s+/).filter((t) => t.length >= 2));
  }
  detectedLabels = Array.from(new Set(detectedLabels));

  const queryVec = [
    detectedLabels.some((l) => /phone|iphone|galaxy|oneplus|mobile/.test(l)) ? 0.95 : 0.2,
    detectedLabels.some((l) => /laptop|macbook|xps|ideapad|notebook/.test(l)) ? 0.95 : 0.2,
    detectedLabels.some((l) => /headphone|earbud|audio|sony|xm5/.test(l)) ? 0.95 : 0.2,
    detectedLabels.some((l) => /watch|wearable|garmin/.test(l)) ? 0.95 : 0.2,
    detectedLabels.some((l) => /camera|fuji|mirrorless|lens/.test(l)) ? 0.95 : 0.2,
    detectedLabels.some((l) => /tv|oled|bravia|television/.test(l)) ? 0.95 : 0.2,
  ];

  const embeddings = await prisma.productEmbedding.findMany({
    include: {
      product: {
        include: {
          brand: true,
          category: true,
          variants: {
            include: {
              offers: {
                where: { isPriceVerified: true },
                orderBy: { totalKnownCost: "asc" },
                take: 1,
              },
            },
            take: 1,
          },
        },
      },
    },
  });

  const scored = embeddings
    .map((emb) => {
      const vecSim = cosineSimilarity(queryVec, emb.embeddingVector);
      const keywordHits = emb.visualKeywords.filter((k) =>
        detectedLabels.some((dl) => k.includes(dl) || dl.includes(k))
      ).length;
      const confidence = Math.min(
        98,
        Math.round(vecSim * 70 + Math.min(keywordHits, 3) * 10)
      );
      const v = emb.product.variants[0];
      const bestOffer = v?.offers[0];
      return {
        productId: emb.product.id,
        slug: emb.product.slug,
        name: emb.product.name,
        brandName: emb.product.brand.name,
        categoryName: emb.product.category.name,
        imageUrl: emb.product.primaryImageUrl,
        lowestPriceInr: bestOffer?.totalKnownCost ? Number(bestOffer.totalKnownCost) : null,
        confidence,
      };
    })
    .sort((a, b) => b.confidence - a.confidence);

  return NextResponse.json({
    detectedKeywords: detectedLabels.slice(0, 8),
    exactMatches: scored.filter((s) => s.confidence >= 80).slice(0, 3),
    visuallySimilar: scored.filter((s) => s.confidence < 80).slice(0, 4),
    privacyNotice: "Uploaded image was analyzed in memory and not retained.",
  });
}
