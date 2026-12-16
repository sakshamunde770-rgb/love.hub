import {
  pgTable,
  uuid,
  varchar,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  index,
} from "drizzle-orm/pg-core";

export const quizzes = pgTable(
  "quizzes",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    code: varchar("code", { length: 16 }).notNull().unique(),
    creatorName: varchar("creator_name", { length: 60 }).notNull(),
    creatorHandle: varchar("creator_handle", { length: 60 }),
    title: varchar("title", { length: 140 }).notNull(),
    themeColor: varchar("theme_color", { length: 24 }).notNull().default("berry"),
    language: varchar("language", { length: 12 }).notNull().default("hinglish"),
    creatorToken: varchar("creator_token", { length: 64 }).notNull(),
    totalViews: integer("total_views").notNull().default(0),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("quizzes_code_idx").on(table.code)]
);

export const quizQuestions = pgTable(
  "quiz_questions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    quizId: uuid("quiz_id")
      .notNull()
      .references(() => quizzes.id, { onDelete: "cascade" }),
    orderIndex: integer("order_index").notNull(),
    questionText: text("question_text").notNull(),
    optionsJson: jsonb("options_json").$type<string[]>().notNull(),
    correctOptionIndex: integer("correct_option_index").notNull(),
    mood: varchar("mood", { length: 20 }).notNull().default("asking"),
  },
  (table) => [index("quiz_questions_quiz_id_idx").on(table.quizId)]
);

export type AnswerRecord = {
  questionId: string;
  orderIndex: number;
  selectedIndex: number;
  correctIndex: number;
  isCorrect: boolean;
};

export const attempts = pgTable(
  "attempts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    quizId: uuid("quiz_id")
      .notNull()
      .references(() => quizzes.id, { onDelete: "cascade" }),
    playerName: varchar("player_name", { length: 60 }).notNull(),
    playerHandle: varchar("player_handle", { length: 60 }),
    score: integer("score").notNull(),
    totalQuestions: integer("total_questions").notNull().default(10),
    answersJson: jsonb("answers_json").$type<AnswerRecord[]>().notNull(),
    referrerSource: varchar("referrer_source", { length: 40 })
      .notNull()
      .default("direct"),
    deviceHint: varchar("device_hint", { length: 60 }).notNull().default("Web"),
    completedAt: timestamp("completed_at").defaultNow().notNull(),
  },
  (table) => [index("attempts_quiz_id_score_idx").on(table.quizId, table.score)]
);

export const linkInspections = pgTable(
  "link_inspections",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    quizId: uuid("quiz_id").references(() => quizzes.id, { onDelete: "cascade" }),
    source: varchar("source", { length: 40 }).notNull().default("direct"),
    userAgent: varchar("user_agent", { length: 255 }).notNull(),
    isInAppBrowser: boolean("is_in_app_browser").notNull().default(false),
    browserName: varchar("browser_name", { length: 60 }).notNull(),
    osName: varchar("os_name", { length: 60 }).notNull(),
    hasFbclid: boolean("has_fbclid").notNull().default(false),
    hasIgsh: boolean("has_igsh").notNull().default(false),
    visitedAt: timestamp("visited_at").defaultNow().notNull(),
  },
  (table) => [index("link_inspections_quiz_id_idx").on(table.quizId)]
);
