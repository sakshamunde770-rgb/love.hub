import { eq, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { quizzes, linkInspections } from "@/db/schema";
import { inspectRequestMetadata } from "@/lib/inspector";

export const dynamic = "force-dynamic";

const logInspectionSchema = z.object({
  quizCode: z.string().trim().max(16).optional().nullable(),
  hasFbclid: z.boolean().optional().default(false),
  hasIgsh: z.boolean().optional().default(false),
  utmSource: z.string().trim().max(40).optional().nullable(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const parsed = logInspectionSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: "Invalid payload" }, { status: 400 });
    }

    const ua = request.headers.get("user-agent") || "Unknown";
    const referer = request.headers.get("referer") || "";
    const details = inspectRequestMetadata({
      userAgent: ua,
      referer,
      searchParams: {
        ...(parsed.data.hasFbclid ? { fbclid: "present" } : {}),
        ...(parsed.data.hasIgsh ? { igsh: "present" } : {}),
        ...(parsed.data.utmSource ? { utm_source: parsed.data.utmSource } : {}),
      },
    });

    let quizId: string | null = null;
    if (parsed.data.quizCode) {
      const normalized = parsed.data.quizCode.toUpperCase();
      const [quiz] = await db
        .select({ id: quizzes.id })
        .from(quizzes)
        .where(eq(quizzes.code, normalized))
        .limit(1);
      if (quiz) {
        quizId = quiz.id;
        await db
          .update(quizzes)
          .set({ totalViews: sql`${quizzes.totalViews} + 1` })
          .where(eq(quizzes.id, quiz.id));
      }
    }

    await db.insert(linkInspections).values({
      quizId,
      source: details.source,
      userAgent: details.sanitizedUserAgent,
      isInAppBrowser: details.isInAppBrowser,
      browserName: details.browserName,
      osName: details.osName,
      hasFbclid: details.hasFbclid,
      hasIgsh: details.hasIgsh,
    });

    return Response.json({ ok: true, inspection: details });
  } catch (err) {
    console.error("POST /api/inspections error:", err);
    return Response.json(
      { error: "Failed to log inspection" },
      { status: 500 }
    );
  }
}
