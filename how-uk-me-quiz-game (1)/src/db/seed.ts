import "dotenv/config";
import { eq } from "drizzle-orm";
import { db } from "./index";
import { quizzes, quizQuestions, attempts, linkInspections } from "./schema";
import {
  HINGLISH_QUESTION_BANK,
  ENGLISH_QUESTION_BANK,
} from "../lib/question-bank";

async function seedQuiz(params: {
  code: string;
  creatorName: string;
  creatorHandle: string;
  title: string;
  language: "hinglish" | "en";
  themeColor: string;
  totalViews: number;
  correctIndices: number[];
  samplePlayers: Array<{
    name: string;
    handle: string;
    score: number;
    source: string;
    device: string;
  }>;
  sampleInspections: Array<{
    source: string;
    browserName: string;
    osName: string;
    isInAppBrowser: boolean;
    hasFbclid: boolean;
    hasIgsh: boolean;
  }>;
}) {
  const existing = await db
    .select()
    .from(quizzes)
    .where(eq(quizzes.code, params.code))
    .limit(1);

  if (existing.length > 0) {
    console.log(`Seed quiz ${params.code} already exists, skipping.`);
    return;
  }

  const [created] = await db
    .insert(quizzes)
    .values({
      code: params.code,
      creatorName: params.creatorName,
      creatorHandle: params.creatorHandle,
      title: params.title,
      language: params.language,
      themeColor: params.themeColor,
      creatorToken: `seed_${params.code.toLowerCase()}_token`,
      totalViews: params.totalViews,
    })
    .returning();

  const bank =
    params.language === "en" ? ENGLISH_QUESTION_BANK : HINGLISH_QUESTION_BANK;
  const tenQuestions = bank.slice(0, 10);

  const insertedQuestions = await db
    .insert(quizQuestions)
    .values(
      tenQuestions.map((q, idx) => ({
        quizId: created.id,
        orderIndex: idx + 1,
        questionText: q.questionText,
        optionsJson: [...q.options],
        correctOptionIndex: params.correctIndices[idx] ?? q.defaultCorrectIndex,
        mood: q.mood,
      }))
    )
    .returning();

  await db.insert(attempts).values(
    params.samplePlayers.map((player) => {
      const answers = insertedQuestions.map((q, idx) => {
        const isCorrect = idx < player.score;
        const selectedIndex = isCorrect
          ? q.correctOptionIndex
          : (q.correctOptionIndex + 1) % 4;
        return {
          questionId: q.id,
          orderIndex: q.orderIndex,
          selectedIndex,
          correctIndex: q.correctOptionIndex,
          isCorrect,
        };
      });
      return {
        quizId: created.id,
        playerName: player.name,
        playerHandle: player.handle,
        score: player.score,
        totalQuestions: 10,
        answersJson: answers,
        referrerSource: player.source,
        deviceHint: player.device,
      };
    })
  );

  await db.insert(linkInspections).values(
    params.sampleInspections.map((insp) => ({
      quizId: created.id,
      source: insp.source,
      userAgent: insp.isInAppBrowser
        ? "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) Instagram 352.0.0"
        : "Mozilla/5.0 (Linux; Android 14) Chrome/131.0 Mobile Safari/537.36",
      isInAppBrowser: insp.isInAppBrowser,
      browserName: insp.browserName,
      osName: insp.osName,
      hasFbclid: insp.hasFbclid,
      hasIgsh: insp.hasIgsh,
    }))
  );

  console.log(`Seeded quiz ${params.code} with 10 questions & sample data.`);
}

async function main() {
  await seedQuiz({
    code: "HOWUK1",
    creatorName: "Riya",
    creatorHandle: "@riya.meows",
    title: "how uk me ? — Riya's Cute Cat Edition",
    language: "hinglish",
    themeColor: "berry",
    totalViews: 48,
    correctIndices: [1, 0, 2, 0, 1, 1, 0, 0, 0, 0],
    samplePlayers: [
      {
        name: "Ananya",
        handle: "@ananya.vibes",
        score: 9,
        source: "instagram_inapp",
        device: "iOS • Instagram WebView",
      },
      {
        name: "Kabir",
        handle: "@kabir_s",
        score: 8,
        source: "instagram_link",
        device: "Android • Chrome",
      },
      {
        name: "Simran",
        handle: "@simran.xo",
        score: 7,
        source: "instagram_inapp",
        device: "iOS • Instagram WebView",
      },
      {
        name: "Rohan",
        handle: "@rohan.dev",
        score: 5,
        source: "direct",
        device: "Desktop • Chrome",
      },
    ],
    sampleInspections: [
      {
        source: "instagram_inapp",
        browserName: "Instagram WebView",
        osName: "iOS",
        isInAppBrowser: true,
        hasFbclid: true,
        hasIgsh: false,
      },
      {
        source: "instagram_inapp",
        browserName: "Instagram WebView",
        osName: "Android",
        isInAppBrowser: true,
        hasFbclid: true,
        hasIgsh: true,
      },
      {
        source: "instagram_link",
        browserName: "Google Chrome",
        osName: "Android",
        isInAppBrowser: false,
        hasFbclid: true,
        hasIgsh: false,
      },
      {
        source: "direct",
        browserName: "Apple Safari",
        osName: "iOS",
        isInAppBrowser: false,
        hasFbclid: false,
        hasIgsh: false,
      },
    ],
  });

  await seedQuiz({
    code: "KITTY7",
    creatorName: "Aarav",
    creatorHandle: "@aarav.plays",
    title: "how uk me ? — Bestie Challenge",
    language: "en",
    themeColor: "lavender",
    totalViews: 32,
    correctIndices: [0, 1, 2, 1, 0, 3, 0, 0, 0, 0],
    samplePlayers: [
      {
        name: "Maya",
        handle: "@maya.sky",
        score: 10,
        source: "instagram_inapp",
        device: "iOS • Instagram WebView",
      },
      {
        name: "Dev",
        handle: "@dev.k",
        score: 7,
        source: "whatsapp",
        device: "Android • Chrome",
      },
      {
        name: "Zoya",
        handle: "@zoya.art",
        score: 6,
        source: "instagram_link",
        device: "iOS • Safari",
      },
    ],
    sampleInspections: [
      {
        source: "instagram_inapp",
        browserName: "Instagram WebView",
        osName: "iOS",
        isInAppBrowser: true,
        hasFbclid: true,
        hasIgsh: false,
      },
      {
        source: "whatsapp",
        browserName: "Google Chrome",
        osName: "Android",
        isInAppBrowser: false,
        hasFbclid: false,
        hasIgsh: false,
      },
    ],
  });

  console.log("Seeding complete!");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });
