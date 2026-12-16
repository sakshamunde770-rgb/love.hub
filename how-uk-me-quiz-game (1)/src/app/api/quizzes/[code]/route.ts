import { asc, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  quizzes,
  quizQuestions,
  attempts,
  linkInspections,
} from "@/db/schema";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await context.params;
    const normalizedCode = code.trim().toUpperCase();
    if (!/^[A-Z0-9_-]{3,16}$/.test(normalizedCode)) {
      return Response.json({ error: "Invalid quiz code" }, { status: 400 });
    }

    const [quiz] = await db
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
      })
      .from(quizzes)
      .where(eq(quizzes.code, normalizedCode))
      .limit(1);

    if (!quiz) {
      return Response.json({ error: "Quiz not found" }, { status: 404 });
    }

    // Never expose correctOptionIndex to players before submitting
    const questions = await db
      .select({
        id: quizQuestions.id,
        orderIndex: quizQuestions.orderIndex,
        questionText: quizQuestions.questionText,
        options: quizQuestions.optionsJson,
        mood: quizQuestions.mood,
      })
      .from(quizQuestions)
      .where(eq(quizQuestions.quizId, quiz.id))
      .orderBy(asc(quizQuestions.orderIndex));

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

    const recentInspections = await db
      .select({
        id: linkInspections.id,
        source: linkInspections.source,
        isInAppBrowser: linkInspections.isInAppBrowser,
        browserName: linkInspections.browserName,
        osName: linkInspections.osName,
        hasFbclid: linkInspections.hasFbclid,
        hasIgsh: linkInspections.hasIgsh,
        visitedAt: linkInspections.visitedAt,
      })
      .from(linkInspections)
      .where(eq(linkInspections.quizId, quiz.id))
      .orderBy(desc(linkInspections.visitedAt))
      .limit(20);

    const [stats] = await db
      .select({
        totalAttempts: sql<number>`count(*)::int`,
        avgScore: sql<number>`coalesce(round(avg(${attempts.score})::numeric, 1), 0)::float`,
      })
      .from(attempts)
      .where(eq(attempts.quizId, quiz.id));

    const [inspStats] = await db
      .select({
        totalClicks: sql<number>`count(*)::int`,
        instagramClicks: sql<number>`count(*) filter (where ${linkInspections.source} in ('instagram_inapp', 'instagram_link'))::int`,
        fbclidClicks: sql<number>`count(*) filter (where ${linkInspections.hasFbclid} = true)::int`,
      })
      .from(linkInspections)
      .where(eq(linkInspections.quizId, quiz.id));

    return Response.json({
      quiz,
      questions,
      leaderboard,
      stats: {
        totalAttempts: stats?.totalAttempts ?? 0,
        avgScore: Number(stats?.avgScore ?? 0),
        totalClicks: inspStats?.totalClicks ?? 0,
        instagramClicks: inspStats?.instagramClicks ?? 0,
        fbclidClicks: inspStats?.fbclidClicks ?? 0,
      },
      recentInspections,
    });
  } catch (err) {
    console.error("GET /api/quizzes/[code] error:", err);
    return Response.json({ error: "Failed to load quiz" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await context.params;
    const normalizedCode = code.trim().toUpperCase();
    const token = request.headers.get("x-creator-token")?.trim();

    if (!token) {
      return Response.json(
        { error: "Creator token required" },
        { status: 401 }
      );
    }

    const [existing] = await db
      .select({ id: quizzes.id, creatorToken: quizzes.creatorToken })
      .from(quizzes)
      .where(eq(quizzes.code, normalizedCode))
      .limit(1);

    if (!existing) {
      return Response.json({ error: "Quiz not found" }, { status: 404 });
    }

    if (existing.creatorToken !== token) {
      return Response.json(
        { error: "Invalid creator token" },
        { status: 403 }
      );
    }

    await db.delete(quizzes).where(eq(quizzes.id, existing.id));
    return Response.json({ deleted: true, code: normalizedCode });
  } catch (err) {
    console.error("DELETE /api/quizzes/[code] error:", err);
    return Response.json({ error: "Failed to delete quiz" }, { status: 500 });
  }
}
