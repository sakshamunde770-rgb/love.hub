"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import {
  ArrowRight,
  CheckCircle2,
  XCircle,
  Trophy,
  Sparkles,
  PlusCircle,
  Copy,
  Check,
  RotateCcw,
  Share2,
  User,
  ChevronDown,
  ChevronUp,
  Crown,
} from "lucide-react";
import { CatGirl4DStage } from "@/components/CatGirl4DStage";
import { InspectionBadgePanel } from "@/components/InspectionBadgePanel";
import { StoryCardButton } from "@/components/StoryCardButton";
import { InstagramIcon } from "@/components/InstagramIcon";
import { playCuteSound } from "@/lib/sound";
import { formatRelativeTime, type ScoreVerdict } from "@/lib/utils";
import type { CatMood } from "@/lib/question-bank";
import type { InspectionDetails } from "@/lib/inspector";

export interface PublicQuizInfo {
  id: string;
  code: string;
  creatorName: string;
  creatorHandle: string | null;
  title: string;
  themeColor: string;
  language: string;
  totalViews: number;
}

export interface PublicQuestion {
  id: string;
  orderIndex: number;
  questionText: string;
  options: string[];
  mood: string;
}

export interface LeaderboardRow {
  id: string;
  playerName: string;
  playerHandle: string | null;
  score: number;
  totalQuestions: number;
  referrerSource: string;
  deviceHint: string;
  completedAt: string | Date;
}

interface BreakdownRow {
  questionId: string;
  orderIndex: number;
  selectedIndex: number;
  correctIndex: number;
  isCorrect: boolean;
  questionText: string;
  options: string[];
}

interface QuizGameClientProps {
  quiz: PublicQuizInfo;
  questions: PublicQuestion[];
  initialLeaderboard: LeaderboardRow[];
  stats: {
    totalAttempts: number;
    avgScore: number;
  };
  inspection: InspectionDetails;
  initialPlayerName?: string;
  initialPlayerHandle?: string;
  autoStart?: boolean;
}

const OPTION_LETTERS = ["A", "B", "C", "D"];

export function QuizGameClient({
  quiz,
  questions,
  initialLeaderboard,
  stats,
  inspection,
  initialPlayerName = "",
  initialPlayerHandle = "",
  autoStart = false,
}: QuizGameClientProps) {
  const router = useRouter();
  const [stage, setStage] = useState<"intro" | "playing" | "submitting" | "result">(
    autoStart && initialPlayerName.trim().length > 0 ? "playing" : "intro"
  );
  const [playerName, setPlayerName] = useState(initialPlayerName);
  const [playerHandle, setPlayerHandle] = useState(initialPlayerHandle);
  const [nameError, setNameError] = useState("");
  const [soundEnabled, setSoundEnabled] = useState(true);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Array<{ questionId: string; selectedIndex: number }>>([]);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [reactionMood, setReactionMood] = useState<CatMood>("hero");
  const [reactionSpeech, setReactionSpeech] = useState<string>("");

  const [resultScore, setResultScore] = useState<number>(0);
  const [verdict, setVerdict] = useState<ScoreVerdict | null>(null);
  const [breakdown, setBreakdown] = useState<BreakdownRow[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardRow[]>(initialLeaderboard);
  const [showReview, setShowReview] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [submitError, setSubmitError] = useState("");

  // Log transparent visit inspection once per load
  useEffect(() => {
    fetch("/api/inspections", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        quizCode: quiz.code,
        hasFbclid: inspection.hasFbclid,
        hasIgsh: inspection.hasIgsh,
        utmSource: inspection.detectedParams.utm_source || null,
      }),
    }).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quiz.code]);

  const currentQuestion = questions[currentIdx];
  const progressPct =
    questions.length > 0
      ? Math.round(((currentIdx + (selectedChoice !== null ? 1 : 0)) / questions.length) * 100)
      : 0;

  const isHinglish = quiz.language !== "en";

  const fireConfetti = (big = false) => {
    confetti({
      particleCount: big ? 110 : 38,
      spread: big ? 88 : 60,
      origin: { y: big ? 0.52 : 0.62 },
      colors: ["#FF4F8B", "#8B5CF6", "#38BDF8", "#FBBF24", "#34D399"],
    });
  };

  const handleStart = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleaned = playerName.trim();
    if (!cleaned) {
      setNameError(
        isHinglish
          ? "Pehle apna cute naam enter karo na!"
          : "Please enter your name first!"
      );
      return;
    }
    setNameError("");
    playCuteSound("pop", soundEnabled);
    setStage("playing");
    setCurrentIdx(0);
    setAnswers([]);
    setSelectedChoice(null);
    const firstMood = (questions[0]?.mood as CatMood) || "asking";
    setReactionMood(firstMood);
    setReactionSpeech(
      isHinglish
        ? `Chalo ${cleaned}! Dekhte hain tum ${quiz.creatorName} ko kitna jaante ho!`
        : `Okay ${cleaned}! Let's see how well you know ${quiz.creatorName}!`
    );
  };

  const submitAllAnswers = async (
    finalAnswers: Array<{ questionId: string; selectedIndex: number }>
  ) => {
    setStage("submitting");
    setSubmitError("");
    try {
      const res = await fetch(`/api/quizzes/${encodeURIComponent(quiz.code)}/attempts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          playerName: playerName.trim(),
          playerHandle: playerHandle.trim() || null,
          answers: finalAnswers,
          referrerSource: inspection.source,
          hasFbclid: inspection.hasFbclid,
          hasIgsh: inspection.hasIgsh,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        attempt?: { score: number };
        verdict?: ScoreVerdict;
        breakdown?: BreakdownRow[];
        leaderboard?: LeaderboardRow[];
      };
      if (!res.ok || !data.attempt || !data.verdict) {
        throw new Error(data.error || "Could not save your score");
      }
      setResultScore(data.attempt.score);
      setVerdict(data.verdict);
      setBreakdown(data.breakdown || []);
      setLeaderboard(data.leaderboard || []);
      setReactionMood(data.verdict.mood || "trophy");
      setStage("result");

      if (data.attempt.score >= 7) {
        playCuteSound("victory", soundEnabled);
        fireConfetti(true);
      } else {
        playCuteSound("pop", soundEnabled);
      }
      router.refresh();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Something went wrong");
      setStage("playing");
    }
  };

  const handleSelectOption = (optionIdx: number) => {
    if (selectedChoice !== null || !currentQuestion) return;
    setSelectedChoice(optionIdx);
    playCuteSound("pop", soundEnabled);

    const updated = [
      ...answers,
      { questionId: currentQuestion.id, selectedIndex: optionIdx },
    ];
    setAnswers(updated);

    // Playful immediate reaction animation from the 4D cat girl
    const quickMoods: CatMood[] = ["happy", "shy", "happy"];
    const moodPick = quickMoods[optionIdx % quickMoods.length];
    setReactionMood(moodPick);
    setReactionSpeech(
      isHinglish
        ? `Locked "${OPTION_LETTERS[optionIdx]}"! Agla sawaal ready?`
        : `Locked choice ${OPTION_LETTERS[optionIdx]}! Ready for next?`
    );

    setTimeout(() => {
      if (currentIdx + 1 < questions.length) {
        const nextIdx = currentIdx + 1;
        setCurrentIdx(nextIdx);
        setSelectedChoice(null);
        const nextMood = (questions[nextIdx]?.mood as CatMood) || "asking";
        setReactionMood(nextMood);
        setReactionSpeech(
          isHinglish
            ? `Sawaal ${nextIdx + 1}/10 — soch samajh ke choose karo!`
            : `Question ${nextIdx + 1} of 10 — pick the best option!`
        );
      } else {
        submitAllAnswers(updated);
      }
    }, 520);
  };

  const handleCopyShareLink = async () => {
    try {
      const shareUrl = `${window.location.origin}/?id=${quiz.code}&q=m`;
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      // ignore
    }
  };

  const handleReplay = () => {
    setStage("intro");
    setCurrentIdx(0);
    setAnswers([]);
    setSelectedChoice(null);
    setReactionMood("hero");
    setShowReview(false);
  };

  return (
    <div className="space-y-6 pt-2">
      {/* INTRO / START WITH NAME ENTRY */}
      {stage === "intro" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
          <div className="lg:col-span-5 flex flex-col items-center">
            <CatGirl4DStage
              mood="hero"
              soundEnabled={soundEnabled}
              onToggleSound={() => setSoundEnabled((v) => !v)}
              speechText={
                isHinglish
                  ? `Hiii! ${quiz.creatorName} ne 10 cute questions bheje hain. Apna naam daalo aur start karo!`
                  : `Hi bestie! ${quiz.creatorName} made a 10-question quiz. Enter your name to start!`
              }
              subBadge={`Quiz • ${quiz.code}`}
            />
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="glass-card rounded-[34px] p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-100 text-[#D82E6B] text-xs font-bold">
                  <Sparkles className="w-3.5 h-3.5" />
                  how uk me ?
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-violet-100 text-violet-700 text-xs font-semibold">
                  10 Built-in Choices
                </span>
                {quiz.creatorHandle && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sky-50 border border-sky-200 text-sky-700 text-xs font-semibold">
                    <InstagramIcon className="w-3 h-3" />
                    {quiz.creatorHandle}
                  </span>
                )}
              </div>

              <div>
                <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#23192D] leading-tight">
                  {quiz.title}
                </h1>
                <p className="mt-2 text-sm sm:text-base text-[#6B5B7B]">
                  {isHinglish
                    ? `Apna naam enter karo aur 10 easy choice questions ka jawab do. End me score & Instagram Story card milega!`
                    : `Enter your name below and tap through 10 fun pre-built choices to unlock your score and leaderboard rank!`}
                </p>
              </div>

              <form onSubmit={handleStart} className="space-y-3.5">
                <div>
                  <label
                    htmlFor="playerName"
                    className="block text-xs font-bold uppercase tracking-wider text-[#6B5B7B] mb-1.5"
                  >
                    Your Name *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-pink-400 absolute left-4 top-1/2 -translate-y-1/2" />
                    <input
                      id="playerName"
                      type="text"
                      maxLength={40}
                      value={playerName}
                      onChange={(e) => {
                        setPlayerName(e.target.value);
                        if (nameError) setNameError("");
                      }}
                      placeholder={
                        isHinglish ? "Apna naam likho (e.g. Kabir)" : "Enter your name (e.g. Maya)"
                      }
                      className="w-full rounded-2xl border-2 border-pink-200 bg-white pl-11 pr-4 py-3.5 text-sm sm:text-base font-semibold text-[#23192D] placeholder:text-pink-300 focus:outline-none focus:border-[#FF4F8B] focus:ring-4 focus:ring-pink-100 transition-all"
                    />
                  </div>
                  {nameError && (
                    <p className="mt-1.5 text-xs font-semibold text-rose-600">
                      {nameError}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="playerHandle"
                    className="block text-xs font-bold uppercase tracking-wider text-[#6B5B7B] mb-1.5"
                  >
                    Instagram Handle (Optional)
                  </label>
                  <div className="relative">
                    <InstagramIcon className="w-4 h-4 text-violet-400 absolute left-4 top-1/2 -translate-y-1/2" />
                    <input
                      id="playerHandle"
                      type="text"
                      maxLength={32}
                      value={playerHandle}
                      onChange={(e) => setPlayerHandle(e.target.value)}
                      placeholder="@your_insta_id"
                      className="w-full rounded-2xl border-2 border-violet-100 bg-white pl-11 pr-4 py-3 text-sm font-medium text-[#23192D] placeholder:text-violet-300 focus:outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100 transition-all"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="tactile-btn-primary w-full rounded-full py-4 px-6 text-base font-display font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>
                    {isHinglish ? "Start 10 Questions" : "Start 10 Questions"}
                  </span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </form>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-[#6B5B7B]">
                <span>
                  Played by <strong className="text-[#23192D]">{stats.totalAttempts}</strong>{" "}
                  friends • Avg <strong className="text-[#23192D]">{stats.avgScore}/10</strong>
                </span>
                <Link
                  href="/create"
                  className="font-bold text-[#FF3E80] hover:underline inline-flex items-center gap-1"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  Create your own quiz
                </Link>
              </div>
            </div>

            {/* Transparent Insta Inspection & App Details Card */}
            <InspectionBadgePanel
              inspection={inspection}
              quizTitle={quiz.title}
              quizCode={quiz.code}
              totalAttempts={stats.totalAttempts}
              avgScore={stats.avgScore}
              defaultOpen={true}
            />
          </div>
        </div>
      )}

      {/* PLAYING — 10 PRE-BUILT CHOICE QUESTIONS */}
      {(stage === "playing" || stage === "submitting") && currentQuestion && (
        <div className="max-w-5xl mx-auto space-y-5">
          {/* Progress Bar */}
          <div className="glass-card rounded-full px-4 sm:px-6 py-3 flex items-center gap-4">
            <span className="font-display font-bold text-sm text-[#FF3E80] whitespace-nowrap tabular-nums">
              Q {currentIdx + 1} / {questions.length}
            </span>
            <div className="flex-1 h-3 rounded-full bg-pink-100 overflow-hidden relative">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-[#FF4F8B] via-[#C084FC] to-[#38BDF8]"
                initial={false}
                animate={{ width: `${Math.max(8, progressPct)}%` }}
                transition={{ duration: 0.35, ease: "easeOut" }}
              />
            </div>
            <span className="text-xs font-bold text-[#6B5B7B] whitespace-nowrap">
              {playerName}
            </span>
          </div>

          {submitError && (
            <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-semibold text-rose-700">
              {submitError}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* 4D Animated Cat Girl Asking Question */}
            <div className="lg:col-span-5 flex flex-col items-center">
              <CatGirl4DStage
                mood={reactionMood}
                size="md"
                soundEnabled={soundEnabled}
                onToggleSound={() => setSoundEnabled((v) => !v)}
                speechText={reactionSpeech || currentQuestion.questionText}
                subBadge={
                  stage === "submitting"
                    ? "Calculating Score..."
                    : `Question ${currentIdx + 1} of ${questions.length}`
                }
              />
            </div>

            {/* Built-in Options Card */}
            <div className="lg:col-span-7">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentQuestion.id}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -24 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="glass-card rounded-[34px] p-6 sm:p-8 space-y-5"
                >
                  <div className="space-y-2">
                    <span className="inline-block px-3 py-1 rounded-full bg-violet-100 text-violet-700 text-xs font-bold">
                      Tap 1 Option • About {quiz.creatorName}
                    </span>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#23192D] leading-snug">
                      {currentQuestion.questionText}
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {currentQuestion.options.map((opt, i) => {
                      const picked = selectedChoice === i;
                      return (
                        <motion.button
                          key={i}
                          type="button"
                          whileHover={selectedChoice === null ? { scale: 1.02 } : {}}
                          whileTap={selectedChoice === null ? { scale: 0.97 } : {}}
                          disabled={selectedChoice !== null || stage === "submitting"}
                          onClick={() => handleSelectOption(i)}
                          className={`text-left rounded-2xl p-4 border-2 transition-all flex items-center gap-3 cursor-pointer ${
                            picked
                              ? "bg-gradient-to-r from-[#FF4F8B] to-[#EC4899] border-[#D82E6B] text-white shadow-lg shadow-pink-300/60"
                              : "bg-white border-pink-100 hover:border-[#FF4F8B] hover:bg-pink-50/60 text-[#23192D] shadow-sm"
                          }`}
                        >
                          <span
                            className={`w-9 h-9 rounded-xl shrink-0 font-display font-bold text-sm flex items-center justify-center ${
                              picked
                                ? "bg-white/25 text-white"
                                : "bg-pink-100 text-[#D82E6B]"
                            }`}
                          >
                            {OPTION_LETTERS[i]}
                          </span>
                          <span className="text-sm sm:text-[15px] font-semibold leading-snug">
                            {opt}
                          </span>
                        </motion.button>
                      );
                    })}
                  </div>

                  <p className="text-[11px] text-[#8B789E] font-medium">
                    {stage === "submitting"
                      ? "Saving your answers & updating the friend leaderboard..."
                      : "Just tap your guess — no typing needed!"}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      )}

      {/* RESULTS & LEADERBOARD */}
      {stage === "result" && verdict && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-5 flex flex-col items-center">
              <CatGirl4DStage
                mood={verdict.mood}
                soundEnabled={soundEnabled}
                onToggleSound={() => setSoundEnabled((v) => !v)}
                speechText={verdict.subtitle}
                subBadge={verdict.badge}
              />
            </div>

            <div className="lg:col-span-7 glass-card rounded-[34px] p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${verdict.colorClass}`}
                >
                  <Trophy className="w-3.5 h-3.5" />
                  {verdict.badge}
                </span>
                <span className="font-mono text-xs font-semibold text-[#8B789E]">
                  #{quiz.code}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                {/* Tactile Score Ring */}
                <div className="w-28 h-28 shrink-0 rounded-full bg-gradient-to-br from-[#FF4F8B] via-[#EC4899] to-[#8B5CF6] p-1.5 shadow-xl shadow-pink-300/50">
                  <div className="w-full h-full rounded-full bg-white flex flex-col items-center justify-center">
                    <span className="font-display text-3xl font-bold text-[#23192D] tabular-nums leading-none">
                      {resultScore}/{questions.length}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-pink-500 mt-1">
                      Score
                    </span>
                  </div>
                </div>
                <div className="space-y-1">
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#23192D]">
                    {verdict.title}
                  </h2>
                  <p className="text-sm text-[#6B5B7B]">
                    Nice try, <strong className="text-[#23192D]">{playerName}</strong>!{" "}
                    {verdict.subtitle}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3 pt-1">
                <StoryCardButton
                  creatorName={quiz.creatorName}
                  quizCode={quiz.code}
                  playerName={playerName}
                  score={resultScore}
                  totalQuestions={questions.length}
                  verdictTitle={verdict.title}
                  moodImage={
                    verdict.mood === "trophy"
                      ? "/images/cat-girl-trophy.png"
                      : verdict.mood === "happy"
                      ? "/images/cat-girl-happy.png"
                      : verdict.mood === "shy"
                      ? "/images/cat-girl-shy.png"
                      : "/images/cat-girl-hero.png"
                  }
                  label="Download IG Story Score Card"
                />

                <Link
                  href="/create"
                  className="tactile-btn-primary inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-display font-bold"
                >
                  <PlusCircle className="w-4 h-4" />
                  Make My Own Quiz
                </Link>

                <button
                  type="button"
                  onClick={handleCopyShareLink}
                  className="tactile-btn-secondary inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-bold cursor-pointer"
                >
                  {copiedLink ? (
                    <Check className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <Copy className="w-4 h-4 text-violet-500" />
                  )}
                  {copiedLink ? "Link Copied!" : "Copy Quiz Link"}
                </button>

                <button
                  type="button"
                  onClick={handleReplay}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-[#6B5B7B] hover:text-[#FF3E80] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Play Again
                </button>
              </div>

              {/* Answer Breakdown Toggle */}
              {breakdown.length > 0 && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setShowReview((v) => !v)}
                    className="w-full rounded-2xl bg-pink-50/80 border border-pink-100 px-4 py-3 flex items-center justify-between text-xs font-bold text-[#23192D] hover:bg-pink-100/70 transition-colors cursor-pointer"
                  >
                    <span>See All 10 Answers Review</span>
                    {showReview ? (
                      <ChevronUp className="w-4 h-4 text-[#FF4F8B]" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#FF4F8B]" />
                    )}
                  </button>

                  {showReview && (
                    <div className="mt-3 space-y-2 max-h-96 overflow-y-auto pr-1">
                      {breakdown.map((b) => (
                        <div
                          key={b.questionId}
                          className={`rounded-2xl p-3 border text-xs ${
                            b.isCorrect
                              ? "bg-emerald-50/70 border-emerald-200"
                              : "bg-rose-50/70 border-rose-200"
                          }`}
                        >
                          <div className="flex items-start gap-2">
                            {b.isCorrect ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                            ) : (
                              <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                            )}
                            <div className="space-y-0.5">
                              <p className="font-bold text-[#23192D]">
                                Q{b.orderIndex}. {b.questionText}
                              </p>
                              <p className="text-[#5B496C]">
                                You picked:{" "}
                                <strong>
                                  {b.options[b.selectedIndex] ?? "None"}
                                </strong>
                              </p>
                              {!b.isCorrect && (
                                <p className="text-emerald-700 font-semibold">
                                  Right answer: {b.options[b.correctIndex]}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Live Leaderboard */}
          <div className="glass-card rounded-[34px] p-6 sm:p-8 space-y-4">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2.5">
                <span className="w-10 h-10 rounded-2xl bg-amber-100 flex items-center justify-center text-amber-600">
                  <Crown className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="font-display text-xl font-bold text-[#23192D]">
                    {quiz.creatorName}&apos;s Friend Leaderboard
                  </h3>
                  <p className="text-xs text-[#6B5B7B]">
                    Live rankings saved in PostgreSQL
                  </p>
                </div>
              </div>
              <Link
                href={`/share/${quiz.code}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 border border-violet-200 px-3.5 py-1.5 text-xs font-bold text-violet-700 hover:bg-violet-100 transition-colors"
              >
                <Share2 className="w-3.5 h-3.5" />
                Share & Click Stats
              </Link>
            </div>

            {leaderboard.length === 0 ? (
              <p className="text-sm text-[#6B5B7B] py-4 text-center">
                No scores yet — you&apos;re the first!
              </p>
            ) : (
              <div className="divide-y divide-pink-100/80">
                {leaderboard.map((row, idx) => (
                  <div
                    key={row.id}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-8 h-8 rounded-full shrink-0 font-display font-bold text-xs flex items-center justify-center ${
                          idx === 0
                            ? "bg-amber-400 text-white"
                            : idx === 1
                            ? "bg-slate-300 text-slate-800"
                            : idx === 2
                            ? "bg-orange-300 text-white"
                            : "bg-pink-50 text-pink-600"
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#23192D] truncate">
                          {row.playerName}{" "}
                          {row.playerHandle && (
                            <span className="font-normal text-xs text-violet-600">
                              {row.playerHandle}
                            </span>
                          )}
                        </p>
                        <p className="text-[11px] text-[#8B789E] truncate">
                          {row.deviceHint} • {formatRelativeTime(row.completedAt)}
                        </p>
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-pink-50 border border-pink-200 font-display font-bold text-sm text-[#FF3E80] tabular-nums shrink-0">
                      {row.score}/{row.totalQuestions}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
