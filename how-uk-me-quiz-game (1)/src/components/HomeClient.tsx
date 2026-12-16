"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  PlusCircle,
  ScanSearch,
  Sparkles,
  Trophy,
  Users,
  MousePointerClick,
  User,
} from "lucide-react";
import { CatGirl4DStage } from "@/components/CatGirl4DStage";
import { InspectionBadgePanel } from "@/components/InspectionBadgePanel";
import { InstagramIcon } from "@/components/InstagramIcon";
import { playCuteSound } from "@/lib/sound";
import type { InspectionDetails } from "@/lib/inspector";

interface FeaturedQuizCard {
  id: string;
  code: string;
  creatorName: string;
  creatorHandle: string | null;
  title: string;
  language: string;
  totalViews: number;
  playsCount: number;
}

interface HomeClientProps {
  activeQuiz: {
    code: string;
    creatorName: string;
    creatorHandle: string | null;
    title: string;
    language: string;
    totalAttempts: number;
    avgScore: number;
  };
  featuredQuizzes: FeaturedQuizCard[];
  globalStats: {
    totalQuizzes: number;
    totalAttempts: number;
    instagramHits: number;
  };
  inspection: InspectionDetails;
  cameViaSharedLink: boolean;
}

export function HomeClient({
  activeQuiz,
  featuredQuizzes,
  globalStats,
  inspection,
  cameViaSharedLink,
}: HomeClientProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [handle, setHandle] = useState("");
  const [error, setError] = useState("");
  const [soundEnabled, setSoundEnabled] = useState(true);

  const handleQuickPlay = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Pehle apna cute naam enter karo na!");
      return;
    }
    setError("");
    playCuteSound("pop", soundEnabled);
    const params = new URLSearchParams({ name: trimmed, autostart: "1" });
    if (handle.trim()) params.set("handle", handle.trim());
    router.push(`/play/${encodeURIComponent(activeQuiz.code)}?${params.toString()}`);
  };

  return (
    <div className="space-y-10 pt-2">
      {/* MAIN HERO SECTION */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center min-h-[calc(100vh-140px)] lg:min-h-0 py-2">
        {/* Left: 4D Cute Cat-Outfit Girl Companion */}
        <div className="lg:col-span-5 flex flex-col items-center order-1">
          <CatGirl4DStage
            mood="hero"
            soundEnabled={soundEnabled}
            onToggleSound={() => setSoundEnabled((v) => !v)}
            speechText={
              cameViaSharedLink
                ? `Hiii! ${activeQuiz.creatorName} ne link share kiya hai — apna naam likho aur khelo!`
                : `Meoww hi bestie! Ready to play "how uk me ?" with 10 cute questions?`
            }
            subBadge={cameViaSharedLink ? `Invite: ${activeQuiz.code}` : "Cute 4D Host"}
          />
        </div>

        {/* Right: Crisp Brand Headline + Start With Name Card */}
        <div className="lg:col-span-7 space-y-5 order-2">
          <div className="space-y-3 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 border border-pink-200 shadow-sm text-xs font-bold text-[#D82E6B]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Instagram Story Friendship Quiz</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-bold tracking-tight text-[#23192D] leading-[1.06]">
              how uk me{" "}
              <span className="bg-gradient-to-r from-[#FF3E80] via-[#D946EF] to-[#8B5CF6] bg-clip-text text-transparent">
                ?
              </span>
            </h1>

            <p className="text-sm sm:text-base text-[#6B5B7B] max-w-xl mx-auto lg:mx-0">
              {cameViaSharedLink
                ? `${activeQuiz.creatorName} challenged you! Enter your name, pick 10 pre-built choices, and see your score on the live leaderboard.`
                : `Apna cute 10-question quiz banao, Instagram Story pe share karo, aur dekho kaun tumhe sabse zyada jaanta hai!`}
            </p>
          </div>

          {/* Start Game Name Entry Card */}
          <div className="glass-card rounded-[34px] p-5 sm:p-7 space-y-4">
            <form onSubmit={handleQuickPlay} className="space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#6B5B7B]">
                  Start Playing • {activeQuiz.creatorName}&apos;s Quiz
                </span>
                <span className="font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-pink-50 text-[#FF3E80] border border-pink-200">
                  #{activeQuiz.code}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="relative">
                  <User className="w-4 h-4 text-pink-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    maxLength={40}
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (error) setError("");
                    }}
                    placeholder="Enter your name *"
                    className="w-full rounded-2xl border-2 border-pink-200 bg-white pl-11 pr-4 py-3.5 text-sm font-semibold text-[#23192D] placeholder:text-pink-300 focus:outline-none focus:border-[#FF4F8B] focus:ring-4 focus:ring-pink-100 transition-all"
                  />
                </div>
                <div className="relative">
                  <InstagramIcon className="w-4 h-4 text-violet-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    maxLength={32}
                    value={handle}
                    onChange={(e) => setHandle(e.target.value)}
                    placeholder="@insta_handle (optional)"
                    className="w-full rounded-2xl border-2 border-violet-100 bg-white pl-11 pr-4 py-3.5 text-sm font-medium text-[#23192D] placeholder:text-violet-300 focus:outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100 transition-all"
                  />
                </div>
              </div>

              {error && (
                <p className="text-xs font-semibold text-rose-600">{error}</p>
              )}

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="submit"
                  className="tactile-btn-primary flex-1 rounded-full py-3.5 px-6 text-sm sm:text-base font-display font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Play 10 Questions</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <Link
                  href="/create"
                  className="tactile-btn-secondary rounded-full py-3.5 px-5 text-sm font-bold flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <PlusCircle className="w-4 h-4 text-[#FF4F8B]" />
                  <span>Create My Link</span>
                </Link>
              </div>
            </form>
          </div>

          {/* Transparent Insta Inspection & App Details Strip */}
          <InspectionBadgePanel
            inspection={inspection}
            quizTitle={activeQuiz.title}
            quizCode={activeQuiz.code}
            totalAttempts={activeQuiz.totalAttempts}
            avgScore={activeQuiz.avgScore}
            defaultOpen={cameViaSharedLink}
          />
        </div>
      </section>

      {/* LIVE STATS PILL BAR */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-card rounded-3xl p-4 flex items-center gap-3.5">
          <span className="w-11 h-11 rounded-2xl bg-pink-100 text-[#FF3E80] flex items-center justify-center shrink-0">
            <Trophy className="w-5 h-5" />
          </span>
          <div>
            <p className="font-display text-2xl font-bold text-[#23192D] leading-none tabular-nums">
              {globalStats.totalQuizzes}
            </p>
            <p className="text-xs font-medium text-[#6B5B7B] mt-1">
              Active Shareable Quizzes
            </p>
          </div>
        </div>
        <div className="glass-card rounded-3xl p-4 flex items-center gap-3.5">
          <span className="w-11 h-11 rounded-2xl bg-violet-100 text-violet-600 flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </span>
          <div>
            <p className="font-display text-2xl font-bold text-[#23192D] leading-none tabular-nums">
              {globalStats.totalAttempts}
            </p>
            <p className="text-xs font-medium text-[#6B5B7B] mt-1">
              Friends Played So Far
            </p>
          </div>
        </div>
        <div className="glass-card rounded-3xl p-4 flex items-center gap-3.5">
          <span className="w-11 h-11 rounded-2xl bg-sky-100 text-sky-600 flex items-center justify-center shrink-0">
            <MousePointerClick className="w-5 h-5" />
          </span>
          <div>
            <p className="font-display text-2xl font-bold text-[#23192D] leading-none tabular-nums">
              {globalStats.instagramHits}
            </p>
            <p className="text-xs font-medium text-[#6B5B7B] mt-1">
              Inspected Instagram Clicks
            </p>
          </div>
        </div>
      </section>

      {/* FEATURED QUIZZES GALLERY */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#23192D]">
              Trending Friend Quizzes
            </h2>
            <p className="text-xs sm:text-sm text-[#6B5B7B]">
              Pick any quiz to play right away or inspect its Instagram link preview
            </p>
          </div>
          <Link
            href="/inspect"
            className="inline-flex items-center gap-1.5 rounded-full bg-white border border-pink-200 px-3.5 py-2 text-xs font-bold text-[#5B496C] hover:text-[#FF3E80] hover:border-pink-300 transition-colors"
          >
            <ScanSearch className="w-3.5 h-3.5" />
            Open Inspector & App Details
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {featuredQuizzes.map((q) => (
            <div
              key={q.id}
              className="glass-card rounded-3xl p-5 flex flex-col justify-between gap-4 hover:-translate-y-0.5 transition-transform"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-pink-100 text-[#D82E6B]">
                    {q.language === "en" ? "English" : "Hinglish"}
                  </span>
                  <span className="font-mono text-[11px] text-[#8B789E] font-semibold">
                    #{q.code}
                  </span>
                </div>
                <h3 className="font-display text-lg font-bold text-[#23192D] leading-snug">
                  {q.title}
                </h3>
                <p className="text-xs text-[#6B5B7B]">
                  By <strong>{q.creatorName}</strong>
                  {q.creatorHandle ? ` (${q.creatorHandle})` : ""} • {q.playsCount} plays
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  href={`/play/${q.code}`}
                  className="tactile-btn-primary flex-1 rounded-full py-2.5 px-4 text-xs font-bold text-center"
                >
                  Play Now
                </Link>
                <Link
                  href={`/share/${q.code}`}
                  className="tactile-btn-secondary rounded-full py-2.5 px-3.5 text-xs font-bold"
                >
                  Share
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
