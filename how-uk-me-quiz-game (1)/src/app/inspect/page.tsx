import type { Metadata } from "next";
import { headers } from "next/headers";
import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  quizzes,
  quizQuestions,
  attempts,
  linkInspections,
} from "@/db/schema";
import { InspectHubClient } from "@/components/InspectHubClient";
import { inspectRequestMetadata } from "@/lib/inspector";
import { getAppBaseUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Insta Inspection & Application Details",
  description:
    "Inspect Instagram shared links, preview Open Graph rich cards, view live app details, and download .env.example for deployment.",
};

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function InspectPage({ searchParams }: Props) {
  const sp = await searchParams;
  const hdrs = await headers();
  const baseUrl = getAppBaseUrl();
  const defaultCode = (
    process.env.NEXT_PUBLIC_DEFAULT_QUIZ_CODE || "HOWUK1"
  ).toUpperCase();
  const requestedCode =
    typeof sp.code === "string" && sp.code.trim()
      ? sp.code.trim().toUpperCase()
      : defaultCode;

  const currentInspection = inspectRequestMetadata({
    userAgent: hdrs.get("user-agent") || "",
    referer: hdrs.get("referer"),
    searchParams: sp,
  });

  const [quizRow] = await db
    .select({
      code: quizzes.code,
      title: quizzes.title,
      creatorName: quizzes.creatorName,
    })
    .from(quizzes)
    .where(eq(quizzes.code, requestedCode))
    .limit(1);

  const [quizCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(quizzes);
  const [questionCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(quizQuestions);
  const [attemptCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(attempts);
  const [inspCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(linkInspections);
  const [igCount] = await db
    .select({
      count: sql<number>`count(*) filter (where ${linkInspections.source} in ('instagram_inapp', 'instagram_link'))::int`,
    })
    .from(linkInspections);

  const appName = process.env.NEXT_PUBLIC_APP_NAME || "how uk me ?";
  const appVersion = process.env.NEXT_PUBLIC_APP_VERSION || "1.0.0";

  const envTemplate = `# ============================================
# ${appName} — Environment Template (.env.example)
# Copy to .env and replace DATABASE_URL before deploying
# ============================================

DATABASE_URL="postgresql://postgres:postgres@127.0.0.1:5432/app_db"
NEXT_PUBLIC_APP_URL="${baseUrl}"
NEXT_PUBLIC_APP_NAME="${appName}"
NEXT_PUBLIC_APP_VERSION="${appVersion}"
NEXT_PUBLIC_DEFAULT_QUIZ_CODE="${defaultCode}"
NEXT_PUBLIC_ENABLE_AUDIO="true"
NEXT_PUBLIC_ENABLE_INSTA_INSPECTOR="true"
`;

  const previewQuiz = quizRow || {
    code: defaultCode,
    title: "how uk me ? — Cute Cat Girl Quiz",
    creatorName: "Riya",
  };

  const initialUrl = `${baseUrl}/?id=${previewQuiz.code}&q=m&fbclid=PAT01SAMPLEIGCLICK&igsh=demo123`;

  return (
    <InspectHubClient
      currentInspection={currentInspection}
      initialUrl={initialUrl}
      quizPreview={previewQuiz}
      appDetails={{
        app: {
          name: appName,
          version: appVersion,
          defaultQuizCode: defaultCode,
          baseUrl,
          framework: "Next.js 16 (App Router) + React 19",
          database: "PostgreSQL + Drizzle ORM",
          styling: "Tailwind CSS v4 + Framer Motion",
          manifestUrl: "/manifest.webmanifest",
          characterEngine: "4D Interactive Perspective Parallax Cat-Girl Stage",
          features: [
            "4D Interactive Cat-Outfit Girl Companion (5 cohesive moods)",
            "Name Entry & Optional @insta Handle before quiz starts",
            "10 Pre-Built Choice Questions (Hinglish & English banks)",
            "Transparent Instagram Link Inspector & Open Graph Previews",
            "Live PostgreSQL Friend Leaderboard & Share Analytics",
            "9:16 Downloadable Instagram Story PNG Card Generator",
            "Self-Host Ready with .env.example & Drizzle Seed",
          ],
        },
        stats: {
          totalQuizzes: quizCount?.count ?? 0,
          totalQuestions: questionCount?.count ?? 0,
          totalAttempts: attemptCount?.count ?? 0,
          totalInspections: inspCount?.count ?? 0,
          instagramHits: igCount?.count ?? 0,
        },
        publicConfig: {
          audioEnabled: process.env.NEXT_PUBLIC_ENABLE_AUDIO !== "false",
          inspectorEnabled:
            process.env.NEXT_PUBLIC_ENABLE_INSTA_INSPECTOR !== "false",
          databaseConnected: true,
        },
        routes: [
          { path: "/", purpose: "Home + ?id=CODE entry" },
          { path: "/play/[code]", purpose: "10-Q game & scores" },
          { path: "/create", purpose: "Quiz builder" },
          { path: "/share/[code]", purpose: "Share & IG analytics" },
          { path: "/inspect", purpose: "Link inspector & .env" },
          { path: "/api/health", purpose: "DB healthcheck" },
          { path: "/api/app-details", purpose: "Safe app info JSON" },
        ],
        envTemplate,
      }}
    />
  );
}
