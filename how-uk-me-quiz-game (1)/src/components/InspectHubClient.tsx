"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  ScanSearch,
  ShieldCheck,
  Database,
  Download,
  Copy,
  Check,
  Layers,
  Globe,
  Smartphone,
  Terminal,
  FileCode2,
} from "lucide-react";
import { InstagramIcon } from "@/components/InstagramIcon";
import { inspectUrlString, type InspectionDetails } from "@/lib/inspector";

interface AppDetailsPayload {
  app: {
    name: string;
    version: string;
    defaultQuizCode: string;
    baseUrl: string;
    framework: string;
    database: string;
    styling: string;
    manifestUrl: string;
    characterEngine: string;
    features: string[];
  };
  stats: {
    totalQuizzes: number;
    totalQuestions: number;
    totalAttempts: number;
    totalInspections: number;
    instagramHits: number;
  };
  publicConfig: {
    audioEnabled: boolean;
    inspectorEnabled: boolean;
    databaseConnected: boolean;
  };
  routes: Array<{ path: string; purpose: string }>;
  envTemplate: string;
}

interface InspectHubClientProps {
  currentInspection: InspectionDetails;
  initialUrl: string;
  quizPreview: {
    code: string;
    title: string;
    creatorName: string;
  };
  appDetails: AppDetailsPayload;
}

export function InspectHubClient({
  currentInspection,
  initialUrl,
  quizPreview,
  appDetails,
}: InspectHubClientProps) {
  const [urlInput, setUrlInput] = useState(initialUrl);
  const [copiedEnv, setCopiedEnv] = useState(false);

  const viewportInfo = useSyncExternalStore(
    (onStoreChange) => {
      window.addEventListener("resize", onStoreChange);
      return () => window.removeEventListener("resize", onStoreChange);
    },
    () => `${window.innerWidth} × ${window.innerHeight} px`,
    () => "SSR / Responsive"
  );

  const parsed = inspectUrlString(urlInput);

  const handleDownloadEnv = () => {
    const blob = new Blob([appDetails.envTemplate], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = ".env.example";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopyEnv = async () => {
    try {
      await navigator.clipboard.writeText(appDetails.envTemplate);
      setCopiedEnv(true);
      setTimeout(() => setCopiedEnv(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-8 pt-2">
      {/* Header */}
      <div className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-100 text-violet-700 text-xs font-bold">
          <ScanSearch className="w-3.5 h-3.5" />
          Insta Inspection & Application Details
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#23192D]">
          Link Inspector, Open Graph Preview & App Details
        </h1>
        <p className="text-sm sm:text-base text-[#6B5B7B] max-w-2xl">
          Inspect how Instagram links (`?id=CODE&q=m&fbclid=...`) behave, preview rich share cards before posting, check live database stats, and download `.env.example` for self-hosting.
        </p>
      </div>

      {/* SECTION 1: LIVE VISITOR & URL INSPECTOR */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 glass-card rounded-[34px] p-6 space-y-5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h2 className="font-display text-xl font-bold text-[#23192D] flex items-center gap-2">
              <InstagramIcon className="w-5 h-5 text-fuchsia-500" />
              Instagram Link Inspector
            </h2>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <ShieldCheck className="w-3 h-3" />
              Privacy-Safe Headers
            </span>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="inspect-url"
              className="text-xs font-bold uppercase tracking-wider text-[#6B5B7B]"
            >
              Paste any quiz or Instagram referral URL to inspect
            </label>
            <input
              id="inspect-url"
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              className="w-full rounded-2xl border-2 border-pink-200 bg-white px-4 py-3 font-mono text-xs text-[#23192D] focus:outline-none focus:border-[#FF4F8B]"
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  setUrlInput(
                    `${appDetails.app.baseUrl}/?id=${quizPreview.code}&q=m&fbclid=PAT01SAMPLEIGCLICK&igsh=abc123`
                  )
                }
                className="px-3 py-1 rounded-full bg-pink-50 border border-pink-200 text-[11px] font-semibold text-[#D82E6B] hover:bg-pink-100 cursor-pointer"
              >
                Load Sample Instagram Click
              </button>
              <button
                type="button"
                onClick={() =>
                  setUrlInput(
                    "https://block.youtest.me/find?id=0PQvArY&q=m&fbclid=PAT01DUAWKTxhleHRu"
                  )
                }
                className="px-3 py-1 rounded-full bg-violet-50 border border-violet-200 text-[11px] font-semibold text-violet-700 hover:bg-violet-100 cursor-pointer"
              >
                Inspect Reference Pattern
              </button>
            </div>
          </div>

          {parsed.valid ? (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="rounded-2xl bg-pink-50/70 p-3 border border-pink-100">
                  <p className="text-[10px] font-bold uppercase text-pink-500">
                    Detected Attribution
                  </p>
                  <p className="font-bold text-[#23192D] mt-0.5">
                    {parsed.detectedSource}
                  </p>
                </div>
                <div className="rounded-2xl bg-violet-50/70 p-3 border border-violet-100">
                  <p className="text-[10px] font-bold uppercase text-violet-500">
                    Extracted Quiz Code
                  </p>
                  <p className="font-mono font-bold text-[#23192D] mt-0.5">
                    {parsed.extractedCode || "None detected"}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-pink-100 bg-white overflow-hidden">
                <div className="bg-pink-50/70 px-4 py-2 text-[11px] font-bold text-[#6B5B7B] border-b border-pink-100">
                  Parsed Query Parameters ({parsed.params.length})
                </div>
                {parsed.params.length === 0 ? (
                  <p className="p-3 text-xs text-[#8B789E]">
                    Clean URL — no query parameters found.
                  </p>
                ) : (
                  <div className="divide-y divide-pink-100/70">
                    {parsed.params.map((p) => (
                      <div
                        key={p.key}
                        className="px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs"
                      >
                        <div className="min-w-0">
                          <span className="font-mono font-bold text-[#FF3E80]">
                            {p.key}
                          </span>
                          <span className="text-[#8B789E] mx-1">=</span>
                          <span className="font-mono text-[#23192D] break-all">
                            {p.value}
                          </span>
                        </div>
                        <span className="text-[11px] text-[#6B5B7B] shrink-0">
                          {p.note}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <p className="text-xs font-semibold text-rose-600">
              Please enter a valid URL starting with https:// or a domain name.
            </p>
          )}
        </div>

        {/* Right: Current Browser + IG Preview Card */}
        <div className="lg:col-span-5 space-y-5">
          {/* Open Graph Social Preview */}
          <div className="glass-card rounded-[32px] p-5 space-y-3">
            <h3 className="text-sm font-bold text-[#23192D] flex items-center gap-1.5">
              <Globe className="w-4 h-4 text-[#FF4F8B]" />
              Instagram / WhatsApp Rich Preview
            </h3>
            <div className="rounded-2xl overflow-hidden border border-pink-200 bg-white shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/og-story-banner.png"
                alt="OG Story Preview"
                className="w-full h-40 object-cover object-right"
              />
              <div className="p-3.5 space-y-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-pink-500">
                  {appDetails.app.name} • open graph card
                </p>
                <p className="text-sm font-bold text-[#23192D]">
                  {quizPreview.title}
                </p>
                <p className="text-xs text-[#6B5B7B]">
                  Cute 4D cat-outfit girl asks 10 fun choice questions! Tap to play now.
                </p>
              </div>
            </div>
          </div>

          {/* Your Current Session Details */}
          <div className="glass-card rounded-[32px] p-5 space-y-3 text-xs">
            <h3 className="text-sm font-bold text-[#23192D] flex items-center gap-1.5">
              <Smartphone className="w-4 h-4 text-violet-500" />
              Your Live Browser Detection
            </h3>
            <div className="space-y-1.5 text-[#5B496C]">
              <div className="flex justify-between gap-2">
                <span>Detected Source</span>
                <strong className="text-[#23192D]">{currentInspection.sourceLabel}</strong>
              </div>
              <div className="flex justify-between gap-2">
                <span>Browser Engine</span>
                <strong className="text-[#23192D]">{currentInspection.browserName}</strong>
              </div>
              <div className="flex justify-between gap-2">
                <span>Operating System</span>
                <strong className="text-[#23192D]">{currentInspection.osName}</strong>
              </div>
              <div className="flex justify-between gap-2">
                <span>In-App WebView</span>
                <strong className="text-[#23192D]">
                  {currentInspection.isInAppBrowser ? "Yes (IG/Meta)" : "No (Standard)"}
                </strong>
              </div>
              <div className="flex justify-between gap-2">
                <span>Viewport Size</span>
                <strong className="font-mono text-[#23192D]">{viewportInfo}</strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: APPLICATION DETAILS */}
      <section id="app-details" className="glass-card rounded-[34px] p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3">
            <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#FF4F8B] to-[#8B5CF6] text-white flex items-center justify-center shadow-md shadow-pink-300/40">
              <Layers className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-display text-2xl font-bold text-[#23192D]">
                Application Details
              </h2>
              <p className="text-xs text-[#6B5B7B]">
                {appDetails.app.name} • Version {appDetails.app.version}
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-700">
            <Database className="w-3.5 h-3.5" />
            PostgreSQL Connected
          </span>
        </div>

        {/* Live Counters */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { label: "Quizzes", value: appDetails.stats.totalQuizzes },
            { label: "Questions", value: appDetails.stats.totalQuestions },
            { label: "Attempts", value: appDetails.stats.totalAttempts },
            { label: "Inspections", value: appDetails.stats.totalInspections },
            { label: "IG Clicks", value: appDetails.stats.instagramHits },
          ].map((s) => (
            <div
              key={s.label}
              className="rounded-2xl bg-pink-50/70 border border-pink-100 p-3 text-center"
            >
              <p className="font-display text-2xl font-bold text-[#FF3E80] tabular-nums">
                {s.value}
              </p>
              <p className="text-[11px] font-semibold text-[#6B5B7B]">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
          <div className="space-y-2.5">
            <h3 className="font-bold text-sm text-[#23192D]">Tech Stack & Architecture</h3>
            <div className="space-y-1.5 rounded-2xl bg-white border border-pink-100 p-4 text-[#5B496C]">
              <p>
                Framework: <strong className="text-[#23192D]">{appDetails.app.framework}</strong>
              </p>
              <p>
                Database: <strong className="text-[#23192D]">{appDetails.app.database}</strong>
              </p>
              <p>
                UI / Motion: <strong className="text-[#23192D]">{appDetails.app.styling}</strong>
              </p>
              <p>
                4D Engine: <strong className="text-[#23192D]">{appDetails.app.characterEngine}</strong>
              </p>
              <p>
                PWA Manifest:{" "}
                <Link
                  href={appDetails.app.manifestUrl}
                  target="_blank"
                  className="font-mono font-bold text-[#FF3E80] hover:underline"
                >
                  {appDetails.app.manifestUrl}
                </Link>
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            <h3 className="font-bold text-sm text-[#23192D]">App Routes</h3>
            <div className="rounded-2xl bg-white border border-pink-100 divide-y divide-pink-100/70">
              {appDetails.routes.map((r) => (
                <div
                  key={r.path}
                  className="px-3.5 py-2 flex items-center justify-between gap-2"
                >
                  <span className="font-mono font-bold text-[#FF3E80]">{r.path}</span>
                  <span className="text-[#6B5B7B] text-right">{r.purpose}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: .ENV.EXAMPLE & SELF-HOST DEPLOYMENT */}
      <section className="glass-card rounded-[34px] p-6 sm:p-8 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-10 h-10 rounded-2xl bg-slate-900 text-pink-300 flex items-center justify-center">
              <FileCode2 className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-display text-xl font-bold text-[#23192D]">
                Ready-to-Upload `.env.example` & Setup
              </h2>
              <p className="text-xs text-[#6B5B7B]">
                Copy or download `.env.example` — zero secret keys exposed!
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleCopyEnv}
              className="tactile-btn-secondary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold cursor-pointer"
            >
              {copiedEnv ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-violet-500" />
              )}
              {copiedEnv ? "Copied" : "Copy Template"}
            </button>
            <button
              type="button"
              onClick={handleDownloadEnv}
              className="tactile-btn-primary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Download .env.example
            </button>
          </div>
        </div>

        <pre className="rounded-2xl bg-[#1E1626] text-pink-100 p-4 overflow-x-auto font-mono text-xs leading-relaxed border border-violet-900/40">
          {appDetails.envTemplate}
        </pre>

        <div className="rounded-2xl bg-pink-50/70 border border-pink-100 p-4 flex flex-col sm:flex-row sm:items-center gap-3 text-xs text-[#5B496C]">
          <Terminal className="w-4 h-4 text-[#FF3E80] shrink-0" />
          <p className="font-mono">
            npm install &nbsp;→&nbsp; cp .env.example .env &nbsp;→&nbsp; npx drizzle-kit push &nbsp;→&nbsp; npx tsx src/db/seed.ts &nbsp;→&nbsp; npm run build
          </p>
        </div>
      </section>
    </div>
  );
}
