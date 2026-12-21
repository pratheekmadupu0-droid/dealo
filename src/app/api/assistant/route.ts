import { NextResponse } from "next/server";
import { z } from "zod";
import { getPublishedProducts } from "@/lib/catalog/queries";
import { checkRateLimit, getClientIpIdentifier } from "@/lib/security/rate-limit";
import { formatInr } from "@/lib/catalog/comparison";

const assistantSchema = z.object({
  prompt: z.string().trim().min(2).max(400),
});

export async function POST(request: Request) {
  const ip = getClientIpIdentifier(request.headers);
  const rl = checkRateLimit(`assistant:${ip}`, 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Please wait a moment before asking again." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = assistantSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Prompt must be between 2 and 400 characters." }, { status: 400 });
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const prompt = parsed.data.prompt;

  // Parse optional budget ceiling like "under 50000" or "under ₹50,000"
  const budgetMatch = prompt.match(/(?:under|below|less than)\s*₹?\s*([\d,]+)/i);
  const maxPrice = budgetMatch
    ? Number(budgetMatch[1].replace(/,/g, ""))
    : undefined;

  const { data: allProducts } = await getPublishedProducts({
    maxPrice: maxPrice && Number.isFinite(maxPrice) ? maxPrice : undefined,
    limit: 24,
  });

  // Grounded catalog context only (never invent prices or specs)
  const catalogContext = allProducts.map((p) => {
    const v = p.variants[0];
    return {
      slug: p.slug,
      name: p.name,
      brand: p.brand.name,
      category: p.category.name,
      variant: v?.variantName || "Standard",
      lowestDisplayPrice: v?.lowestOffer?.displayPrice || "Check Price",
      lowestTotalInr: v?.lowestOffer?.totalKnownCost ?? null,
      lowestRetailer: v?.lowestOffer?.retailerName ?? null,
      highlights: p.highlights.slice(0, 3),
    };
  });

  if (!apiKey) {
    return NextResponse.json(
      {
        configured: false,
        message:
          "The AI Shopping Assistant provider key (GEMINI_API_KEY) is not configured on the server yet. Below are real verified matches directly from Dealo's catalog.",
        recommendations: catalogContext.slice(0, 4),
      },
      { status: 200 }
    );
  }

  const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";
  const systemInstruction = `You are Dealo's grounded shopping assistant for India.
Rules:
1. Recommend ONLY products present in the PROVIDED_CATALOG JSON below.
2. NEVER invent product prices, discounts, specs, or retailer names.
3. Quote exact INR prices from lowestDisplayPrice or state "Check Price".
4. Keep your answer concise, factual, and helpful.

PROVIDED_CATALOG:
${JSON.stringify(catalogContext)}`;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.2,
            maxOutputTokens: 500,
          },
        }),
        signal: AbortSignal.timeout(12_000),
      }
    );

    if (!res.ok) {
      return NextResponse.json({
        configured: true,
        message: `AI provider returned HTTP ${res.status}. Showing verified catalog matches instead.`,
        recommendations: catalogContext.slice(0, 4),
      });
    }

    const data = (await res.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };

    const replyText =
      data.candidates?.[0]?.content?.parts?.[0]?.text ||
      `Found ${catalogContext.length} verified catalog matches${
        maxPrice ? ` under ${formatInr(maxPrice)}` : ""
      }.`;

    return NextResponse.json({
      configured: true,
      message: replyText,
      recommendations: catalogContext.slice(0, 4),
    });
  } catch {
    return NextResponse.json({
      configured: true,
      message: "AI request timed out. Showing verified catalog matches.",
      recommendations: catalogContext.slice(0, 4),
    });
  }
}
