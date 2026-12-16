import { asc, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { quizzes, quizQuestions, attempts, type AnswerRecord } from "@/db/schema";
import { cleanHandle, getScoreVerdict } from "@/lib/utils";
import { inspectRequestMetadata } from "@/lib/inspector";

export const dynamic = "force-dynamic";

const submitAttemptSchema = z.object({
  playerName: z.string().trim().min(1, "Please enter your name").max(40),
  playerHandle: z.string().trim().max(40).optional().nullable(),
  answers: z
    .array(
      z.object({
        questionId: z.string().uuid(),
        selectedIndex: z.number().int().min(0).max(3),
      })
    )
    .min(1)
    .max(10),
  referrerSource: z.string().trim().max(40).optional(),
  hasFbclid: z.boolean().optional(),
  hasIgsh: z.boolean().optional(),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await context.params;
    const normalizedCode = code.trim().toUpperCase();
    const body = await request.json();
    const parsed = submitAttemptSchema.safeParse(body);

    if (!parsed.success) {
      return Response.json(
        { error: "Invalid submission", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const [quiz] = await db
      .select()
      .from(quizzes)
      .where(eq(quizzes.code, normalizedCode))
      .limit(1);

    if (!quiz) {
      return Response.json({ error: "Quiz not found" }, { status: 404 });
    }

    const questions = await db
      .select()
      .from(quizQuestions)
      .where(eq(quizQuestions.quizId, quiz.id))
      .orderBy(asc(quizQuestions.orderIndex));

    const answerMap = new Map(
      parsed.data.answers.map((a) => [a.questionId, a.selectedIndex])
    );

    let score = 0;
    const breakdown: Array<
      AnswerRecord & {
        questionText: string;
        options: string[];
      }
    > = [];

    for (const q of questions) {
      const selectedIndex = answerMap.get(q.id) ?? -1;
      const isCorrect = selectedIndex === q.correctOptionIndex;
      if (isCorrect) score += 1;
      breakdown.push({
        questionId: q.id,
        orderIndex: q.orderIndex,
        selectedIndex,
        correctIndex: q.correctOptionIndex,
        isCorrect,
        questionText: q.questionText,
        options: q.optionsJson,
      });
    }

    const ua = request.headers.get("user-agent") || "";
    const referer = request.headers.get("referer") || "";
    const insp = inspectRequestMetadata({
      userAgent: ua,
      referer,
      searchParams: {
        ...(parsed.data.hasFbclid ? { fbclid: "present" } : {}),
        ...(parsed.data.hasIgsh ? { igsh: "present" } : {}),
      },
    });

    const sourceToSave =
      parsed.data.referrerSource && parsed.data.referrerSource.length > 0
        ? parsed.data.referrerSource
        : insp.source;

    const deviceHint = `${insp.osName} • ${insp.browserName}`;

    const [saved] = await db
      .insert(attempts)
      .values({
        quizId: quiz.id,
        playerName: parsed.data.playerName,
        playerHandle: cleanHandle(parsed.data.playerHandle),
        score,
        totalQuestions: questions.length,
        answersJson: breakdown.map((b) => ({
          questionId: b.questionId,
          orderIndex: b.orderIndex,
          selectedIndex: b.selectedIndex,
          correctIndex: b.correctIndex,
          isCorrect: b.isCorrect,
        })),
        referrerSource: sourceToSave,
        deviceHint,
      })
      .returning();

    const leaderboard = await db
      .select({
        id: attempts.id,
        playerName: attempts.playerName,
        playerHandle: attempts.playerHandle,
        score: attempts.score,
        totalQuestions: attempts.totalQuestions,
        referrerSource: attempts.referrerSource,
        deviceHint: attempts.deviceHint,
        completedAt: attempts.completedAt,
      })
      .from(attempts)
      .where(eq(attempts.quizId, quiz.id))
      .orderBy(desc(attempts.score), desc(attempts.completedAt))
      .limit(50);

    const verdict = getScoreVerdict(
      score,
      questions.length,
      quiz.creatorName,
      quiz.language
    );

    return Response.json(
      {
        attempt: {
          id: saved.id,
          playerName: saved.playerName,
          playerHandle: saved.playerHandle,
          score: saved.score,
          totalQuestions: saved.totalQuestions,
          completedAt: saved.completedAt,
        },
        verdict,
        breakdown,
        leaderboard,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/quizzes/[code]/attempts error:", err);
    return Response.json(
      { error: "Failed to save score" },
      { status: 500 }
    );
  }
}
