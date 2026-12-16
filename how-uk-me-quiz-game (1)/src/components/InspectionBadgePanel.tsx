"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Smartphone,
  Info,
  ChevronDown,
  ChevronUp,
  Globe,
  ExternalLink,
} from "lucide-react";
import { InstagramIcon } from "@/components/InstagramIcon";
import type { InspectionDetails } from "@/lib/inspector";

interface InspectionBadgePanelProps {
  inspection: InspectionDetails;
  quizTitle: string;
  quizCode: string;
  totalAttempts: number;
  avgScore: number;
  defaultOpen?: boolean;
}

export function InspectionBadgePanel({
  inspection,
  quizTitle,
  quizCode,
  totalAttempts,
  avgScore,
  defaultOpen = false,
}: InspectionBadgePanelProps) {
  const [open, setOpen] = useState(defaultOpen);
  const isInsta =
    inspection.source === "instagram_inapp" ||
    inspection.source === "instagram_link" ||
    inspection.hasFbclid ||
    inspection.hasIgsh;

  return (
    <div className="rounded-3xl bg-white/90 border-2 border-pink-100 shadow-[0_12px_32px_-16px_rgba(139,92,246,0.28)] overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-pink-50/50 transition-colors"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className={`w-9 h-9 rounded-2xl shrink-0 flex items-center justify-center ${
              isInsta
                ? "bg-gradient-to-br from-fuchsia-500 via-pink-500 to-amber-400 text-white"
                : "bg-violet-100 text-violet-600"
            }`}
          >
            {isInsta ? (
              <InstagramIcon className="w-4 h-4" />
            ) : (
              <Globe className="w-4 h-4" />
            )}
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs font-bold text-[#23192D]">
                Insta Inspection & App Details
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <ShieldCheck className="w-2.5 h-2.5" />
                Verified Link
              </span>
            </div>
            <p className="text-[11px] text-[#6B5B7B] truncate">
              {inspection.sourceLabel} • {inspection.osName} • {inspection.browserName}
            </p>
          </div>
        </div>
        <span className="w-7 h-7 rounded-full bg-pink-50 flex items-center justify-center text-[#FF4F8B] shrink-0">
          {open ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </span>
      </button>

      {open && (
        <div className="px-4 pb-4 pt-1 border-t border-pink-100/80 space-y-3 text-xs">
          {/* Grid of Transparent Link Details */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            <div className="rounded-2xl bg-pink-50/70 p-2.5 border border-pink-100">
              <p className="text-[10px] uppercase tracking-wider font-bold text-pink-500">
                Traffic Source
              </p>
              <p className="mt-0.5 font-semibold text-[#23192D] truncate">
                {inspection.sourceLabel}
              </p>
            </div>
            <div className="rounded-2xl bg-violet-50/70 p-2.5 border border-violet-100">
              <p className="text-[10px] uppercase tracking-wider font-bold text-violet-500">
                Device / Browser
              </p>
              <p className="mt-0.5 font-semibold text-[#23192D] flex items-center gap-1 truncate">
                <Smartphone className="w-3 h-3 shrink-0" />
                {inspection.osName} ({inspection.deviceType})
              </p>
            </div>
            <div className="rounded-2xl bg-sky-50/70 p-2.5 border border-sky-100 col-span-2 sm:col-span-1">
              <p className="text-[10px] uppercase tracking-wider font-bold text-sky-600">
                Tracking Flags
              </p>
              <p className="mt-0.5 font-mono text-[11px] font-semibold text-[#23192D]">
                fbclid:{inspection.hasFbclid ? "YES" : "NO"} • igsh:
                {inspection.hasIgsh ? "YES" : "NO"}
              </p>
            </div>
          </div>

          {/* Application Details Mini Strip */}
          <div className="rounded-2xl bg-gradient-to-r from-[#FFF5FA] to-[#F5F2FF] border border-pink-100 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="space-y-0.5">
              <p className="text-[11px] font-bold text-[#23192D] flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-[#FF4F8B]" />
                App: how uk me ? v1.0.0 • Quiz Code{" "}
                <span className="font-mono text-[#FF3E80]">{quizCode}</span>
              </p>
              <p className="text-[11px] text-[#6B5B7B]">
                {quizTitle} • {totalAttempts} plays • Avg {avgScore}/10
              </p>
            </div>
            <Link
              href={`/inspect?code=${encodeURIComponent(quizCode)}`}
              className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-full bg-white border border-pink-200 text-[11px] font-bold text-[#FF3E80] hover:bg-pink-50 transition-colors shrink-0"
            >
              Full Inspector
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
          <p className="text-[10px] text-[#8B789E]">
            Privacy safe: Only standard browser headers & URL flags are inspected transparently.
          </p>
        </div>
      )}
    </div>
  );
}
