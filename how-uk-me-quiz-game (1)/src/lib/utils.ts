import type { CatMood } from "./question-bank";

export function generateShareCode(length = 6): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export function generateCreatorToken(): string {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let out = "";
  for (let i = 0; i < 32; i++) {
    out += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return out;
}

export function cleanHandle(handle?: string | null): string | null {
  if (!handle) return null;
  const trimmed = handle.trim().replace(/\s+/g, "");
  if (!trimmed) return null;
  return trimmed.startsWith("@") ? trimmed.slice(0, 32) : `@${trimmed.slice(0, 31)}`;
}

export interface ScoreVerdict {
  title: string;
  subtitle: string;
  badge: string;
  mood: CatMood;
  colorClass: string;
}

export function getScoreVerdict(
  score: number,
  total: number,
  creatorName: string,
  language: string
): ScoreVerdict {
  const pct = total > 0 ? score / total : 0;
  if (pct >= 0.9) {
    return language === "en"
      ? {
          title: "True Soulmate Bestie!",
          subtitle: `You know ${creatorName} inside out! Absolute legend energy.`,
          badge: "Purr-fect 10/10 Vibe",
          mood: "trophy",
          colorClass: "text-amber-600 bg-amber-50 border-amber-200",
        }
      : {
          title: "Asli Bestie! Soulmate Vibes",
          subtitle: `Tum ${creatorName} ko ekdum dil se jaante ho! Trophy banti hai.`,
          badge: "Purr-fect Top Rank",
          mood: "trophy",
          colorClass: "text-amber-600 bg-amber-50 border-amber-200",
        };
  }
  if (pct >= 0.7) {
    return language === "en"
      ? {
          title: "Certified Close Friend!",
          subtitle: `So close to perfection — ${creatorName} definitely trusts you.`,
          badge: "Inner Circle",
          mood: "happy",
          colorClass: "text-emerald-600 bg-emerald-50 border-emerald-200",
        }
      : {
          title: "Pakke Yaar! Close Friend",
          subtitle: `Bahut sahi! Tumhe ${creatorName} ke kaafi secrets pata hain.`,
          badge: "Inner Circle",
          mood: "happy",
          colorClass: "text-emerald-600 bg-emerald-50 border-emerald-200",
        };
  }
  if (pct >= 0.4) {
    return language === "en"
      ? {
          title: "Pretty Good Guess!",
          subtitle: `Not bad! Grab a coffee with ${creatorName} to unlock the rest.`,
          badge: "Good Vibes",
          mood: "asking",
          colorClass: "text-violet-600 bg-violet-50 border-violet-200",
        }
      : {
          title: "Thik-Thak Pehchaan!",
          subtitle: `Coffee pe milo ${creatorName} ke saath, baaki secrets bhi jaan lena!`,
          badge: "Growing Bond",
          mood: "asking",
          colorClass: "text-violet-600 bg-violet-50 border-violet-200",
        };
  }
  return language === "en"
    ? {
        title: "Oops! Need More Chats",
        subtitle: `Looks like ${creatorName} is still a mystery to you — DM them right now!`,
        badge: "Playful Oops",
        mood: "shy",
        colorClass: "text-rose-600 bg-rose-50 border-rose-200",
      }
    : {
        title: "Oho! Thoda Aur Janna Padega",
        subtitle: `Lagta hai ${creatorName} se baat kam hoti hai — jaldi DM bhejo!`,
        badge: "Oopsie Mode",
        mood: "shy",
        colorClass: "text-rose-600 bg-rose-50 border-rose-200",
      };
}

export function getAppBaseUrl(requestUrl?: string): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL;
  if (configured && configured.trim().length > 0) {
    return configured.replace(/\/+$/, "");
  }
  if (requestUrl) {
    try {
      const u = new URL(requestUrl);
      return `${u.protocol}//${u.host}`;
    } catch {
      // fallback
    }
  }
  return "http://localhost:3000";
}

export function formatRelativeTime(dateInput: string | Date): string {
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  const diffSec = Math.max(0, Math.floor((Date.now() - d.getTime()) / 1000));
  if (diffSec < 60) return "just now";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
