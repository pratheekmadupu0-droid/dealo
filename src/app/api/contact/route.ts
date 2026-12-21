import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { checkRateLimit, getClientIpIdentifier } from "@/lib/security/rate-limit";
import { safeText } from "@/lib/security/sanitize";

const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(160),
  subject: z.string().trim().min(3).max(160),
  message: z.string().trim().min(10).max(2000),
});

export async function POST(request: Request) {
  const ip = getClientIpIdentifier(request.headers);
  const rl = checkRateLimit(`contact:${ip}`, 5, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many submissions. Please try later." }, { status: 429 });
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Please complete all fields." },
      { status: 400 }
    );
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          "PostgreSQL is not configured on this server yet; message could not be persisted.",
      },
      { status: 503 }
    );
  }

  await prisma.contactSubmission.create({
    data: {
      name: safeText(parsed.data.name, 100),
      email: parsed.data.email.toLowerCase(),
      subject: safeText(parsed.data.subject, 160),
      message: safeText(parsed.data.message, 2000),
    },
  });

  return NextResponse.json({ ok: true, message: "Inquiry received." }, { status: 201 });
}
