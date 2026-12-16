import { sql } from "drizzle-orm";
import { db } from "@/db";
import {
  quizzes,
  quizQuestions,
  attempts,
  linkInspections,
} from "@/db/schema";
import { getAppBaseUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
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

    const baseUrl = getAppBaseUrl(request.url);
    const defaultQuizCode = process.env.NEXT_PUBLIC_DEFAULT_QUIZ_CODE || "HOWUK1";
    const appName = process.env.NEXT_PUBLIC_APP_NAME || "how uk me ?";
    const appVersion = process.env.NEXT_PUBLIC_APP_VERSION || "1.0.0";

    const envTemplate = `# how uk me ? — Environment Template (.env.example)
DATABASE_URL="postgresql://postgres:postgres@127.0.0.1:5432/app_db"
NEXT_PUBLIC_APP_URL="${baseUrl}"
NEXT_PUBLIC_APP_NAME="${appName}"
NEXT_PUBLIC_APP_VERSION="${appVersion}"
NEXT_PUBLIC_DEFAULT_QUIZ_CODE="${defaultQuizCode}"
NEXT_PUBLIC_ENABLE_AUDIO="true"
NEXT_PUBLIC_ENABLE_INSTA_INSPECTOR="true"
`;

    return Response.json({
      app: {
        name: appName,
        version: appVersion,
        defaultQuizCode,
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
        { path: "/", purpose: "Home + Youtest-style ?id=CODE landing & name entry" },
        { path: "/play/[code]", purpose: "10-question game, 4D reactions & leaderboard" },
        { path: "/create", purpose: "Create your own custom 10-question quiz" },
        { path: "/share/[code]", purpose: "Copy link, IG Story PNG & click analytics" },
        { path: "/inspect", purpose: "Insta Link Inspector, OG Simulator & App Details" },
        { path: "/api/health", purpose: "Live database health check" },
        { path: "/api/app-details", purpose: "Safe app metadata & .env template" },
      ],
      envTemplate,
    });
  } catch (err) {
    console.error("GET /api/app-details error:", err);
    return Response.json(
      { error: "Failed to load application details" },
      { status: 500 }
    );
  }
}
