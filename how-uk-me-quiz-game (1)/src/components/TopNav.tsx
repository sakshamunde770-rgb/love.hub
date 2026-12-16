"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles, PlusCircle, ScanSearch, Play } from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "Play", icon: Play },
  { href: "/create", label: "Create Quiz", icon: PlusCircle },
  { href: "/inspect", label: "Insta Inspect", icon: ScanSearch },
];

export function TopNav() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 w-full px-3 sm:px-6 pt-3">
      <div className="max-w-6xl mx-auto rounded-full bg-white/85 backdrop-blur-xl border-2 border-pink-100/90 shadow-[0_10px_30px_-14px_rgba(244,114,182,0.35)] px-3 sm:px-5 h-14 flex items-center justify-between gap-2">
        <Link
          href="/"
          className="flex items-center gap-2.5 shrink-0 whitespace-nowrap group"
        >
          <span className="w-9 h-9 rounded-full bg-gradient-to-br from-[#FF6499] via-[#FF4F8B] to-[#8B5CF6] flex items-center justify-center shadow-md shadow-pink-300/60 group-hover:scale-105 transition-transform">
            {/* Cute Cat Paw / Ear Mark */}
            <svg
              viewBox="0 0 24 24"
              className="w-5 h-5 text-white"
              fill="currentColor"
              aria-hidden="true"
            >
              <circle cx="7.2" cy="8.5" r="2.1" />
              <circle cx="12" cy="6.7" r="2.2" />
              <circle cx="16.8" cy="8.5" r="2.1" />
              <path d="M12 11.2c-3.1 0-5.8 2.2-5.8 4.8 0 1.8 1.4 3.2 3.2 3.2 1 0 1.9-.4 2.6-.9.7.5 1.6.9 2.6.9 1.8 0 3.2-1.4 3.2-3.2 0-2.6-2.7-4.8-5.8-4.8z" />
            </svg>
          </span>
          <span className="font-display text-lg sm:text-xl font-bold tracking-tight bg-gradient-to-r from-[#FF3E80] to-[#8B5CF6] bg-clip-text text-transparent">
            how uk me ?
          </span>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto no-scrollbar">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/" || pathname.startsWith("/play")
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-all ${
                  active
                    ? "bg-gradient-to-r from-[#FF4F8B] to-[#F43F8E] text-white shadow-sm shadow-pink-300"
                    : "text-[#5B496C] hover:bg-pink-50 hover:text-[#FF3E80]"
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
          <Link
            href="/inspect#app-details"
            className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 text-violet-700 bg-violet-50 border border-violet-200/80 hover:bg-violet-100 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>App Details</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
