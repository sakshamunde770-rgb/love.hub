import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { quizzes, attempts, linkInspections } from "@/db/schema";
import { ShareQuizClient } from "@/components/ShareQuizClient";
import { getAppBaseUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ code: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { code } = await params;
  return {
    title: `Share Quiz #${code.toUpperCase()}`,
    description:
      "Copy your shareable Instagram quiz link, download the 9:16 Story PNG card, and inspect live friend clicks & scores!",
  };
}

export default async function ShareQuizPage({ params }: Props) {
  const { code } = await params;
  const normalized = code.trim().toUpperCase();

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

  return (
    <ShareQuizClient
      quiz={quiz}
      leaderboard={leaderboard.map((r) => ({
        ...r,
        completedAt: r.completedAt.toISOString(),
      }))}
      stats={{
        totalAttempts: stats?.totalAttempts ?? 0,
        avgScore: Number(stats?.avgScore ?? 0),
        totalClicks: inspStats?.totalClicks ?? 0,
        instagramClicks: inspStats?.instagramClicks ?? 0,
        fbclidClicks: inspStats?.fbclidClicks ?? 0,
      }}
      recentInspections={recentInspections.map((i) => ({
        ...i,
        visitedAt: i.visitedAt.toISOString(),
      }))}
      baseUrl={getAppBaseUrl()}
    />
  );
}
