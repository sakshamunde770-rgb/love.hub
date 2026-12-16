import { desc, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { quizzes, quizQuestions, attempts } from "@/db/schema";
import {
  cleanHandle,
  generateCreatorToken,
  generateShareCode,
} from "@/lib/utils";

export const dynamic = "force-dynamic";

const questionInputSchema = z.object({
  questionText: z.string().trim().min(4).max(200),
  options: z.array(z.string().trim().min(1).max(100)).length(4),
  correctOptionIndex: z.number().int().min(0).max(3),
  mood: z
    .enum(["hero", "asking", "happy", "shy", "trophy"])
    .optional()
    .default("asking"),
});

const createQuizSchema = z.object({
  creatorName: z.string().trim().min(1, "Enter your name").max(40),
  creatorHandle: z.string().trim().max(40).optional().nullable(),
  title: z.string().trim().min(3).max(120).optional(),
  language: z.enum(["hinglish", "en"]).default("hinglish"),
  themeColor: z.enum(["berry", "lavender", "sky"]).default("berry"),
  questions: z.array(questionInputSchema).length(10),
});

export async function GET() {
  try {
    const rows = await db
      .select({
        id: quizzes.id,
        code: quizzes.code,
        creatorName: quizzes.creatorName,
        creatorHandle: quizzes.creatorHandle,
        title: quizzes.title,
        themeColor: quizzes.themeColor,
        language: quizzes.language,
        totalViews: quizzes.totalViews,
        createdAt: quizzes.createdAt,
        playsCount: sql<number>`count(${attempts.id})::int`,
      })
      .from(quizzes)
      .leftJoin(attempts, eq(attempts.quizId, quizzes.id))
      .groupBy(quizzes.id)
      .orderBy(desc(quizzes.createdAt))
      .limit(12);

    return Response.json({ quizzes: rows });
  } catch (err) {
    console.error("GET /api/quizzes error:", err);
    return Response.json(
      { error: "Failed to load quizzes" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createQuizSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        {
          error: "Invalid quiz data",
          issues: parsed.error.issues.map((i) => ({
            path: i.path.join("."),
            message: i.message,
          })),
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const creatorToken = generateCreatorToken();

    let code = generateShareCode(6);
    for (let attempt = 0; attempt < 5; attempt++) {
      const existing = await db
        .select({ id: quizzes.id })
        .from(quizzes)
        .where(eq(quizzes.code, code))
        .limit(1);
      if (existing.length === 0) break;
      code = generateShareCode(6);
    }

    const title =
      data.title && data.title.trim().length > 0
        ? data.title.trim()
        : `how uk me ? — ${data.creatorName}`;

    const [created] = await db
      .insert(quizzes)
      .values({
        code,
        creatorName: data.creatorName,
        creatorHandle: cleanHandle(data.creatorHandle),
        title,
        language: data.language,
        themeColor: data.themeColor,
        creatorToken,
        totalViews: 1,
      })
      .returning();

    await db.insert(quizQuestions).values(
      data.questions.map((q, idx) => ({
        quizId: created.id,
        orderIndex: idx + 1,
        questionText: q.questionText,
        optionsJson: q.options,
        correctOptionIndex: q.correctOptionIndex,
        mood: q.mood ?? "asking",
      }))
    );

    return Response.json(
      {
        quiz: {
          id: created.id,
          code: created.code,
          creatorName: created.creatorName,
          creatorHandle: created.creatorHandle,
          title: created.title,
          language: created.language,
          themeColor: created.themeColor,
          createdAt: created.createdAt,
        },
        creatorToken,
        sharePath: `/play/${created.code}`,
        youtestStylePath: `/?id=${created.code}&q=m`,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/quizzes error:", err);
    return Response.json(
      { error: "Could not create quiz" },
      { status: 500 }
    );
  }
}
