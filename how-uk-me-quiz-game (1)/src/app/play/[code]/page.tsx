import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { asc, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { quizzes, quizQuestions, attempts } from "@/db/schema";
import { QuizGameClient } from "@/components/QuizGameClient";
import { inspectRequestMetadata } from "@/lib/inspector";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ code: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { code } = await params;
  const normalized = code.trim().toUpperCase();
  const [quiz] = await db
    .select({ title: quizzes.title, creatorName: quizzes.creatorName })
    .from(quizzes)
    .where(eq(quizzes.code, normalized))
    .limit(1);

  if (!quiz) {
    return { title: "Quiz Not Found" };
  }

  return {
    title: quiz.title,
    description: `Enter your name and answer 10 cute choice questions about ${quiz.creatorName}! Hosted by our 4D cat-outfit girl.`,
    openGraph: {
      title: quiz.title,
      description: `Can you score 10/10 on ${quiz.creatorName}'s Instagram quiz?`,
      images: [
        {
          url: "/images/og-story-banner.png",
          width: 1200,
          height: 675,
          alt: quiz.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: quiz.title,
      description: `Play ${quiz.creatorName}'s 10-question "how uk me ?" challenge!`,
      images: ["/images/og-story-banner.png"],
    },
  };
}

export default async function PlayQuizPage({ params, searchParams }: Props) {
  const { code } = await params;
  const sp = await searchParams;
  const normalized = code.trim().toUpperCase();
  const hdrs = await headers();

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
    })
    .from(quizzes)
    .where(eq(quizzes.code, normalized))
    .limit(1);

  if (!quiz) {
    notFound();
  }

  // Never send correctOptionIndex to the client before submission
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

  const [stats] = await db
    .select({
      totalAttempts: sql<number>`count(*)::int`,
      avgScore: sql<number>`coalesce(round(avg(${attempts.score})::numeric, 1), 0)::float`,
    })
    .from(attempts)
    .where(eq(attempts.quizId, quiz.id));

  const inspection = inspectRequestMetadata({
    userAgent: hdrs.get("user-agent") || "",
    referer: hdrs.get("referer"),
    searchParams: sp,
  });

  const initialName = typeof sp.name === "string" ? sp.name.slice(0, 40) : "";
  const initialHandle = typeof sp.handle === "string" ? sp.handle.slice(0, 32) : "";
  const autoStart = sp.autostart === "1" && initialName.trim().length > 0;

  return (
    <QuizGameClient
      quiz={quiz}
      questions={questions}
      initialLeaderboard={leaderboard.map((r) => ({
        ...r,
        completedAt: r.completedAt.toISOString(),
      }))}
      stats={{
        totalAttempts: stats?.totalAttempts ?? 0,
        avgScore: Number(stats?.avgScore ?? 0),
      }}
      inspection={inspection}
      initialPlayerName={initialName}
      initialPlayerHandle={initialHandle}
      autoStart={autoStart}
    />
  );
}
