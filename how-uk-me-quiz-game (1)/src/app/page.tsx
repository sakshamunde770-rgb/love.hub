import type { Metadata } from "next";
import { headers } from "next/headers";
import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { quizzes, attempts, linkInspections } from "@/db/schema";
import { HomeClient } from "@/components/HomeClient";
import { inspectRequestMetadata } from "@/lib/inspector";

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({
  searchParams,
}: PageProps): Promise<Metadata> {
  const sp = await searchParams;
  const rawId = typeof sp.id === "string" ? sp.id.trim().toUpperCase() : "";
  if (rawId) {
    try {
      const [quiz] = await db
        .select({ title: quizzes.title, creatorName: quizzes.creatorName })
        .from(quizzes)
        .where(eq(quizzes.code, rawId))
        .limit(1);
      if (quiz) {
        return {
          title: quiz.title,
          description: `${quiz.creatorName} challenged you to "how uk me ?"! Enter your name & answer 10 cute choice questions.`,
          openGraph: {
            title: quiz.title,
            description: `Can you score 10/10 on ${quiz.creatorName}'s cute 4D cat girl quiz?`,
            images: ["/images/og-story-banner.png"],
          },
        };
      }
    } catch {
      // fall through to default metadata
    }
  }
  return {
    title: "how uk me ? — Cute 4D Cat Girl Instagram Quiz",
    description:
      "Shareable Instagram Story quiz with a cute 4D animated cat-outfit girl, 10 built-in choice questions, name entry, and link inspection details!",
  };
}

export default async function HomePage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const hdrs = await headers();
  const inspection = inspectRequestMetadata({
    userAgent: hdrs.get("user-agent") || "",
    referer: hdrs.get("referer"),
    searchParams: sp,
  });

  const rawId = typeof sp.id === "string" ? sp.id.trim().toUpperCase() : "";
  const defaultCode = (
    process.env.NEXT_PUBLIC_DEFAULT_QUIZ_CODE || "HOWUK1"
  ).toUpperCase();

  const featuredRows = await db
    .select({
      id: quizzes.id,
      code: quizzes.code,
      creatorName: quizzes.creatorName,
      creatorHandle: quizzes.creatorHandle,
      title: quizzes.title,
      language: quizzes.language,
      totalViews: quizzes.totalViews,
      playsCount: sql<number>`count(${attempts.id})::int`,
    })
    .from(quizzes)
    .leftJoin(attempts, eq(attempts.quizId, quizzes.id))
    .groupBy(quizzes.id)
    .orderBy(desc(quizzes.createdAt))
    .limit(6);

  let activeRow =
    (rawId
      ? featuredRows.find((r) => r.code === rawId)
      : featuredRows.find((r) => r.code === defaultCode)) || featuredRows[0];

  if (rawId && !activeRow) {
    const [found] = await db
      .select({
        id: quizzes.id,
        code: quizzes.code,
        creatorName: quizzes.creatorName,
        creatorHandle: quizzes.creatorHandle,
        title: quizzes.title,
        language: quizzes.language,
        totalViews: quizzes.totalViews,
      })
      .from(quizzes)
      .where(eq(quizzes.code, rawId))
      .limit(1);
    if (found) {
      activeRow = { ...found, playsCount: 0 };
    }
  }

  // Fallback safe shape if DB has no seeded rows yet
  const activeQuizCode = activeRow?.code || defaultCode;

  const [activeStats] = activeRow
    ? await db
        .select({
          totalAttempts: sql<number>`count(*)::int`,
          avgScore: sql<number>`coalesce(round(avg(${attempts.score})::numeric, 1), 0)::float`,
        })
        .from(attempts)
        .where(eq(attempts.quizId, activeRow.id))
    : [{ totalAttempts: 0, avgScore: 0 }];

  const [qCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(quizzes);
  const [aCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(attempts);
  const [igCount] = await db
    .select({
      count: sql<number>`count(*) filter (where ${linkInspections.source} in ('instagram_inapp', 'instagram_link'))::int`,
    })
    .from(linkInspections);

  const cameViaSharedLink = Boolean(
    rawId ||
      inspection.hasFbclid ||
      inspection.hasIgsh ||
      inspection.source === "instagram_inapp" ||
      inspection.source === "instagram_link"
  );

  return (
    <HomeClient
      activeQuiz={{
        code: activeQuizCode,
        creatorName: activeRow?.creatorName || "Riya",
        creatorHandle: activeRow?.creatorHandle || "@riya.meows",
        title: activeRow?.title || "how uk me ? — Cute Cat Edition",
        language: activeRow?.language || "hinglish",
        totalAttempts: activeStats?.totalAttempts ?? 0,
        avgScore: Number(activeStats?.avgScore ?? 0),
      }}
      featuredQuizzes={featuredRows}
      globalStats={{
        totalQuizzes: qCount?.count ?? 0,
        totalAttempts: aCount?.count ?? 0,
        instagramHits: igCount?.count ?? 0,
      }}
      inspection={inspection}
      cameViaSharedLink={cameViaSharedLink}
    />
  );
}
