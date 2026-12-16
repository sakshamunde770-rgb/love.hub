"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Shuffle,
  CheckCircle2,
  Sparkles,
  Loader2,
  User,
  Wand2,
} from "lucide-react";
import { CatGirl4DStage } from "@/components/CatGirl4DStage";
import { InstagramIcon } from "@/components/InstagramIcon";
import {
  getDefaultTenQuestions,
  getQuestionBank,
  type CatMood,
} from "@/lib/question-bank";
import { playCuteSound } from "@/lib/sound";

interface EditableQuestion {
  questionText: string;
  options: [string, string, string, string];
  correctOptionIndex: number;
  mood: CatMood;
}

export function CreateQuizClient() {
  const router = useRouter();
  const [creatorName, setCreatorName] = useState("");
  const [creatorHandle, setCreatorHandle] = useState("");
  const [language, setLanguage] = useState<"hinglish" | "en">("hinglish");
  const [activeIdx, setActiveIdx] = useState(0);
  const [questions, setQuestions] = useState<EditableQuestion[]>(() =>
    getDefaultTenQuestions("hinglish").map((q) => ({
      questionText: q.questionText,
      options: [...q.options] as [string, string, string, string],
      correctOptionIndex: q.defaultCorrectIndex,
      mood: q.mood,
    }))
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleLanguageChange = (nextLang: "hinglish" | "en") => {
    setLanguage(nextLang);
    playCuteSound("pop", true);
    const defaults = getDefaultTenQuestions(nextLang);
    setQuestions(
      defaults.map((q) => ({
        questionText: q.questionText,
        options: [...q.options] as [string, string, string, string],
        correctOptionIndex: q.defaultCorrectIndex,
        mood: q.mood,
      }))
    );
  };

  const activeQ = questions[activeIdx];

  const updateQuestion = (idx: number, patch: Partial<EditableQuestion>) => {
    setQuestions((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, ...patch } : item))
    );
  };

  const updateOption = (qIdx: number, optIdx: number, val: string) => {
    setQuestions((prev) =>
      prev.map((item, i) => {
        if (i !== qIdx) return item;
        const nextOpts = [...item.options] as [string, string, string, string];
        nextOpts[optIdx] = val;
        return { ...item, options: nextOpts };
      })
    );
  };

  const shuffleActiveQuestion = () => {
    const bank = getQuestionBank(language);
    const currentText = questions[activeIdx].questionText;
    const unused = bank.filter(
      (b) =>
        b.questionText !== currentText &&
        !questions.some((q) => q.questionText === b.questionText)
    );
    const pool = unused.length > 0 ? unused : bank;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    updateQuestion(activeIdx, {
      questionText: pick.questionText,
      options: [...pick.options] as [string, string, string, string],
      correctOptionIndex: pick.defaultCorrectIndex,
      mood: pick.mood,
    });
    playCuteSound("pop", true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = creatorName.trim();
    if (!cleanedName) {
      setError("Please enter your name first so your friends know whose quiz it is!");
      return;
    }

    const emptyQ = questions.findIndex(
      (q) => !q.questionText.trim() || q.options.some((o) => !o.trim())
    );
    if (emptyQ !== -1) {
      setActiveIdx(emptyQ);
      setError(`Please finish Question ${emptyQ + 1} (question and all 4 choices).`);
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/quizzes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          creatorName: cleanedName,
          creatorHandle: creatorHandle.trim() || null,
          title: `how uk me ? — ${cleanedName}'s Quiz`,
          language,
          themeColor: "berry",
          questions,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        quiz?: { code: string };
        creatorToken?: string;
      };
      if (!res.ok || !data.quiz?.code) {
        throw new Error(data.error || "Failed to save quiz");
      }

      // Store creator token locally for optional deletion/management
      if (data.creatorToken) {
        try {
          localStorage.setItem(`howukme_token_${data.quiz.code}`, data.creatorToken);
        } catch {
          // ignore storage errors
        }
      }

      playCuteSound("victory", true);
      router.push(`/share/${data.quiz.code}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create quiz");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 pt-2">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-100 text-[#D82E6B] text-xs font-bold">
            <Wand2 className="w-3.5 h-3.5" />
            Creator Studio
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#23192D]">
            Make Your Own <span className="text-[#FF3E80]">how uk me ?</span> Link
          </h1>
          <p className="text-sm text-[#6B5B7B]">
            10 pre-built questions already loaded — bas apna right answer tap karo aur link generate karo!
          </p>
        </div>

        {/* Language Preset Switch */}
        <div className="inline-flex rounded-full bg-white border-2 border-pink-100 p-1 self-start">
          <button
            type="button"
            onClick={() => handleLanguageChange("hinglish")}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
              language === "hinglish"
                ? "bg-gradient-to-r from-[#FF4F8B] to-[#EC4899] text-white shadow-sm"
                : "text-[#6B5B7B] hover:text-[#23192D]"
            }`}
          >
            Hinglish Preset
          </button>
          <button
            type="button"
            onClick={() => handleLanguageChange("en")}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
              language === "en"
                ? "bg-gradient-to-r from-[#FF4F8B] to-[#EC4899] text-white shadow-sm"
                : "text-[#6B5B7B] hover:text-[#23192D]"
            }`}
          >
            English Preset
          </button>
        </div>
      </div>

      {/* Creator Identity Card */}
      <div className="glass-card rounded-[32px] p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="creatorName"
            className="block text-xs font-bold uppercase tracking-wider text-[#6B5B7B] mb-1.5"
          >
            Your Name (Shown to friends) *
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-pink-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              id="creatorName"
              type="text"
              maxLength={40}
              value={creatorName}
              onChange={(e) => {
                setCreatorName(e.target.value);
                if (error) setError("");
              }}
              placeholder="e.g. Priya / Aarav"
              className="w-full rounded-2xl border-2 border-pink-200 bg-white pl-11 pr-4 py-3 text-sm font-semibold text-[#23192D] placeholder:text-pink-300 focus:outline-none focus:border-[#FF4F8B]"
            />
          </div>
        </div>
        <div>
          <label
            htmlFor="creatorHandle"
            className="block text-xs font-bold uppercase tracking-wider text-[#6B5B7B] mb-1.5"
          >
            Your Instagram Handle (Optional)
          </label>
          <div className="relative">
            <InstagramIcon className="w-4 h-4 text-violet-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              id="creatorHandle"
              type="text"
              maxLength={32}
              value={creatorHandle}
              onChange={(e) => setCreatorHandle(e.target.value)}
              placeholder="@your_insta_handle"
              className="w-full rounded-2xl border-2 border-violet-100 bg-white pl-11 pr-4 py-3 text-sm font-medium text-[#23192D] placeholder:text-violet-300 focus:outline-none focus:border-violet-400"
            />
          </div>
        </div>
      </div>

      {/* 10 Question Number Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {questions.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setActiveIdx(i)}
            className={`px-3.5 py-2 rounded-2xl text-xs font-bold shrink-0 transition-all cursor-pointer border-2 ${
              activeIdx === i
                ? "bg-gradient-to-r from-[#FF4F8B] to-[#8B5CF6] text-white border-transparent shadow-md shadow-pink-300/40"
                : "bg-white text-[#5B496C] border-pink-100 hover:border-pink-300"
            }`}
          >
            Q{i + 1}
          </button>
        ))}
      </div>

      {/* Editor + Live 4D Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 glass-card rounded-[34px] p-5 sm:p-7 space-y-5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="font-display font-bold text-lg text-[#23192D]">
              Question {activeIdx + 1} of 10
            </span>
            <button
              type="button"
              onClick={shuffleActiveQuestion}
              className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 border border-violet-200 px-3.5 py-1.5 text-xs font-bold text-violet-700 hover:bg-violet-100 transition-colors cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" />
              Shuffle Question
            </button>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#6B5B7B] mb-1.5">
              Question Text
            </label>
            <textarea
              rows={2}
              maxLength={200}
              value={activeQ.questionText}
              onChange={(e) =>
                updateQuestion(activeIdx, { questionText: e.target.value })
              }
              className="w-full rounded-2xl border-2 border-pink-200 bg-white px-4 py-3 text-sm sm:text-base font-semibold text-[#23192D] focus:outline-none focus:border-[#FF4F8B]"
            />
          </div>

          <div className="space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#6B5B7B]">
              4 Choices — Click the checkmark to mark YOUR right answer
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activeQ.options.map((opt, optIdx) => {
                const isCorrect = activeQ.correctOptionIndex === optIdx;
                return (
                  <div
                    key={optIdx}
                    className={`rounded-2xl border-2 p-2.5 flex items-center gap-2 transition-all ${
                      isCorrect
                        ? "border-emerald-400 bg-emerald-50/70"
                        : "border-pink-100 bg-white"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        updateQuestion(activeIdx, { correctOptionIndex: optIdx });
                        playCuteSound("pop", true);
                      }}
                      title="Mark as correct answer"
                      className={`w-9 h-9 rounded-xl shrink-0 flex items-center justify-center transition-colors cursor-pointer ${
                        isCorrect
                          ? "bg-emerald-500 text-white"
                          : "bg-pink-50 text-pink-400 hover:bg-pink-100"
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                    </button>
                    <input
                      type="text"
                      maxLength={100}
                      value={opt}
                      onChange={(e) =>
                        updateOption(activeIdx, optIdx, e.target.value)
                      }
                      className="flex-1 min-w-0 bg-transparent text-sm font-semibold text-[#23192D] focus:outline-none"
                    />
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              type="button"
              disabled={activeIdx === 0}
              onClick={() => setActiveIdx((i) => Math.max(0, i - 1))}
              className="tactile-btn-secondary rounded-full px-5 py-2.5 text-xs font-bold disabled:opacity-40 cursor-pointer"
            >
              ← Prev Question
            </button>

            {activeIdx < 9 ? (
              <button
                type="button"
                onClick={() => setActiveIdx((i) => Math.min(9, i + 1))}
                className="tactile-btn-primary rounded-full px-5 py-2.5 text-xs font-bold cursor-pointer"
              >
                Next Question →
              </button>
            ) : (
              <span className="text-xs font-bold text-emerald-600">
                All 10 ready!
              </span>
            )}
          </div>
        </div>

        {/* Live 4D Preview */}
        <div className="lg:col-span-4 flex flex-col items-center">
          <CatGirl4DStage
            mood={activeQ.mood}
            size="sm"
            speechText={activeQ.questionText}
            subBadge={`Preview Q${activeIdx + 1}/10`}
          />
        </div>
      </div>

      {error && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-bold text-rose-700">
          {error}
        </div>
      )}

      {/* Save CTA */}
      <div className="flex justify-center pt-2">
        <button
          type="submit"
          disabled={submitting}
          className="tactile-btn-primary rounded-full px-10 py-4 text-base font-display font-bold inline-flex items-center gap-2 cursor-pointer"
        >
          {submitting ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Creating Your Share Link...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              Generate My Insta Quiz Link
            </>
          )}
        </button>
      </div>
    </form>
  );
}
