"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  Copy,
  Check,
  Share2,
  Play,
  Crown,
  MousePointerClick,
  ScanSearch,
  Smartphone,
} from "lucide-react";
import { CatGirl4DStage } from "@/components/CatGirl4DStage";
import { StoryCardButton } from "@/components/StoryCardButton";
import { InstagramIcon } from "@/components/InstagramIcon";
import { formatRelativeTime } from "@/lib/utils";
import type { LeaderboardRow, PublicQuizInfo } from "@/components/QuizGameClient";

interface InspectionLogItem {
  id: string;
  source: string;
  isInAppBrowser: boolean;
  browserName: string;
  osName: string;
  hasFbclid: boolean;
  hasIgsh: boolean;
  visitedAt: string | Date;
}

interface ShareQuizClientProps {
  quiz: PublicQuizInfo;
  leaderboard: LeaderboardRow[];
  stats: {
    totalAttempts: number;
    avgScore: number;
    totalClicks: number;
    instagramClicks: number;
    fbclidClicks: number;
  };
  recentInspections: InspectionLogItem[];
  baseUrl: string;
}

export function ShareQuizClient({
  quiz,
  leaderboard,
  stats,
  recentInspections,
  baseUrl,
}: ShareQuizClientProps) {
  const [copiedPlay, setCopiedPlay] = useState(false);
  const [copiedYoutest, setCopiedYoutest] = useState(false);

  const origin = useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => baseUrl
  );

  const playLink = `${origin}/play/${quiz.code}`;
  const youtestStyleLink = `${origin}/?id=${quiz.code}&q=m`;

  const copyText = async (text: string, type: "play" | "youtest") => {
    try {
      await navigator.clipboard.writeText(text);
      if (type === "play") {
        setCopiedPlay(true);
        setTimeout(() => setCopiedPlay(false), 2000);
      } else {
        setCopiedYoutest(true);
        setTimeout(() => setCopiedYoutest(false), 2000);
      }
    } catch {
      // ignore
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: quiz.title,
          text: `Hey! Play my cute 4D cat girl quiz "how uk me ?" and see how well you know me!`,
          url: youtestStyleLink,
        });
      } catch {
        // cancelled
      }
    } else {
      copyText(youtestStyleLink, "youtest");
    }
  };

  return (
    <div className="space-y-6 pt-2">
      {/* Top Hero Share Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-4 flex justify-center">
          <CatGirl4DStage
            mood="happy"
            size="md"
            speechText={`Yayyy ${quiz.creatorName}! Ye link apni Instagram Story pe sticker laga ke share karo!`}
            subBadge={`Code: ${quiz.code}`}
          />
        </div>

        <div className="lg:col-span-8 glass-card rounded-[34px] p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold">
              Quiz Live & Share Ready
            </span>
            <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-full bg-pink-50 border border-pink-200 text-[#FF3E80]">
              #{quiz.code}
            </span>
          </div>

          <div>
            <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#23192D]">
              {quiz.title}
            </h1>
            <p className="text-sm text-[#6B5B7B] mt-1">
              Share either link on Instagram Stories, Bio, or DMs — both load your 4D cat girl quiz with full link inspection & Open Graph preview!
            </p>
          </div>

          {/* Link 1: Short Youtest-Style Link */}
          <div className="space-y-2">
            <label className="text-[11px] font-bold uppercase tracking-wider text-[#6B5B7B]">
              Instagram Bio / Story Link (Youtest-style query link)
            </label>
            <div className="flex items-center gap-2 rounded-2xl bg-pink-50/70 border-2 border-pink-200 p-2 pl-4">
              <span className="flex-1 truncate font-mono text-xs sm:text-sm font-semibold text-[#23192D]">
                {youtestStyleLink}
              </span>
              <button
                type="button"
                onClick={() => copyText(youtestStyleLink, "youtest")}
                className="tactile-btn-primary rounded-xl px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                {copiedYoutest ? (
                  <Check className="w-3.5 h-3.5" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                {copiedYoutest ? "Copied!" : "Copy"}
              </button>
            </div>
          </div>

          {/* Link 2: Direct /play/ Link */}
          <div className="space-y-2">
            <label className="text-[11px] font-bold uppercase tracking-wider text-[#6B5B7B]">
              Direct Play Link
            </label>
            <div className="flex items-center gap-2 rounded-2xl bg-violet-50/60 border-2 border-violet-200 p-2 pl-4">
              <span className="flex-1 truncate font-mono text-xs sm:text-sm font-semibold text-[#23192D]">
                {playLink}
              </span>
              <button
                type="button"
                onClick={() => copyText(playLink, "play")}
                className="tactile-btn-secondary rounded-xl px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                {copiedPlay ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-violet-500" />
                )}
                {copiedPlay ? "Copied!" : "Copy"}
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3 pt-1">
            <StoryCardButton
              creatorName={quiz.creatorName}
              quizCode={quiz.code}
              moodImage="/images/cat-girl-hero.png"
              label="Download 9:16 IG Story PNG"
            />
            <button
              type="button"
              onClick={handleNativeShare}
              className="tactile-btn-secondary inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-bold cursor-pointer"
            >
              <Share2 className="w-4 h-4 text-[#FF4F8B]" />
              Share via Apps
            </button>
            <Link
              href={`/play/${quiz.code}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-violet-100 hover:bg-violet-200 text-violet-800 px-5 py-3 text-sm font-bold transition-colors"
            >
              <Play className="w-4 h-4" />
              Preview Game
            </Link>
          </div>
        </div>
      </div>

      {/* Analytics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Plays", value: stats.totalAttempts, color: "text-[#FF3E80]" },
          { label: "Average Score", value: `${stats.avgScore}/10`, color: "text-violet-600" },
          { label: "Link Clicks", value: stats.totalClicks, color: "text-sky-600" },
          { label: "Instagram Hits", value: stats.instagramClicks, color: "text-fuchsia-600" },
        ].map((item) => (
          <div key={item.label} className="glass-card rounded-3xl p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B5B7B]">
              {item.label}
            </p>
            <p className={`font-display text-3xl font-bold mt-1 tabular-nums ${item.color}`}>
              {item.value}
            </p>
          </div>
        ))}
      </div>

      {/* DM Rich Preview + Click Inspection + Leaderboard */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Leaderboard */}
        <div className="lg:col-span-7 glass-card rounded-[32px] p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center">
              <Crown className="w-4 h-4" />
            </span>
            <div>
              <h2 className="font-display text-xl font-bold text-[#23192D]">
                Friend Leaderboard
              </h2>
              <p className="text-xs text-[#6B5B7B]">
                Live scores submitted by people who clicked your link
              </p>
            </div>
          </div>

          {leaderboard.length === 0 ? (
            <p className="text-sm text-[#6B5B7B] py-8 text-center">
              Share your link on Instagram to start collecting friend scores!
            </p>
          ) : (
            <div className="divide-y divide-pink-100/80">
              {leaderboard.map((row, idx) => (
                <div
                  key={row.id}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#23192D] truncate">
                      #{idx + 1} {row.playerName}{" "}
                      {row.playerHandle && (
                        <span className="font-normal text-xs text-violet-600">
                          {row.playerHandle}
                        </span>
                      )}
                    </p>
                    <p className="text-[11px] text-[#8B789E]">
                      {row.deviceHint} • {formatRelativeTime(row.completedAt)}
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-pink-50 border border-pink-200 font-display font-bold text-sm text-[#FF3E80] tabular-nums">
                    {row.score}/{row.totalQuestions}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: IG Preview Card + Live Click Log */}
        <div className="lg:col-span-5 space-y-5">
          {/* Open Graph DM Mockup */}
          <div className="glass-card rounded-[32px] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#23192D] flex items-center gap-1.5">
                <InstagramIcon className="w-3.5 h-3.5 text-fuchsia-500" />
                Instagram DM Link Preview
              </span>
              <Link
                href={`/inspect?code=${quiz.code}`}
                className="text-[11px] font-bold text-[#FF3E80] hover:underline inline-flex items-center gap-1"
              >
                <ScanSearch className="w-3 h-3" />
                Inspect
              </Link>
            </div>
            <div className="rounded-2xl overflow-hidden border border-pink-200 bg-white shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/og-story-banner.png"
                alt="Instagram Link Preview Card"
                className="w-full h-36 object-cover object-right"
              />
              <div className="p-3 space-y-0.5">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-[#8B789E]">
                  how uk me ?
                </p>
                <p className="text-xs font-bold text-[#23192D] truncate">
                  {quiz.title}
                </p>
                <p className="text-[11px] text-[#6B5B7B] line-clamp-1">
                  Enter your name & answer 10 cute questions!
                </p>
              </div>
            </div>
          </div>

          {/* Transparent Click Inspection Feed */}
          <div className="glass-card rounded-[32px] p-5 space-y-3">
            <h3 className="text-sm font-bold text-[#23192D] flex items-center gap-1.5">
              <MousePointerClick className="w-4 h-4 text-sky-500" />
              Recent Insta Inspection Hits
            </h3>
            {recentInspections.length === 0 ? (
              <p className="text-xs text-[#6B5B7B] py-4 text-center">
                Visits will appear here when friends click your link.
              </p>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {recentInspections.map((hit) => (
                  <div
                    key={hit.id}
                    className="rounded-2xl bg-pink-50/50 border border-pink-100 p-2.5 flex items-center justify-between gap-2 text-[11px]"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Smartphone className="w-3.5 h-3.5 text-violet-500 shrink-0" />
                      <div className="min-w-0">
                        <p className="font-bold text-[#23192D] truncate">
                          {hit.browserName} • {hit.osName}
                        </p>
                        <p className="text-[#8B789E]">
                          {hit.source}
                          {hit.hasFbclid ? " • fbclid" : ""}
                          {hit.hasIgsh ? " • igsh" : ""}
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] text-[#8B789E] shrink-0">
                      {formatRelativeTime(hit.visitedAt)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
