import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Fredoka, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { TopNav } from "@/components/TopNav";
import { getAppBaseUrl } from "@/lib/utils";

const fredoka = Fredoka({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-fredoka",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const baseUrl = getAppBaseUrl();

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: "how uk me ? — Cute 4D Cat Girl Instagram Quiz",
    template: "%s | how uk me ?",
  },
  description:
    "Play the viral 10-question Instagram friendship quiz hosted by an ultra-cute 4D animated cat-outfit girl. Enter your name, pick choices, inspect link details & top the leaderboard!",
  applicationName: "how uk me ?",
  keywords: [
    "how uk me",
    "instagram quiz game",
    "friendship quiz",
    "4d cat girl",
    "story quiz link",
    "how well do you know me",
  ],
  openGraph: {
    type: "website",
    siteName: "how uk me ?",
    title: "how uk me ? — Cute 4D Cat Girl Quiz Challenge!",
    description:
      "Tap to enter your name & answer 10 cute choice questions! Can you score 10/10 and beat my besties?",
    images: [
      {
        url: "/images/og-story-banner.png",
        width: 1200,
        height: 675,
        alt: "how uk me ? — 4D Cat Outfit Girl Quiz",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "how uk me ? — 4D Cat Girl Instagram Quiz",
    description:
      "Answer 10 fun questions hosted by our cute 4D cat-outfit girl and see your bestie rank!",
    images: ["/images/og-story-banner.png"],
  },
  icons: {
    icon: "/images/cat-girl-hero.png",
    apple: "/images/cat-girl-hero.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#FF4F8B",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${fredoka.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body className="font-sans antialiased text-[#23192D] min-h-screen flex flex-col selection:bg-pink-200 selection:text-pink-900">
        {/* Ambient Studio Bokeh Layer */}
        <div
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none overflow-hidden -z-10"
        >
          <div className="absolute -top-20 -left-16 w-72 h-72 rounded-full bg-pink-300/25 blur-3xl animate-pulse-glow" />
          <div className="absolute top-1/4 -right-24 w-96 h-96 rounded-full bg-violet-300/20 blur-3xl animate-float-reverse" />
          <div className="absolute bottom-0 left-1/4 w-80 h-80 rounded-full bg-sky-200/30 blur-3xl animate-float-slow" />
        </div>

        <TopNav />
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-4 pb-16">
          {children}
        </main>
        <footer className="w-full border-t border-pink-200/60 bg-white/60 backdrop-blur-md">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#6B5B7B]">
            <p className="font-medium">
              <span className="font-display font-semibold text-[#FF4F8B]">
                how uk me ?
              </span>{" "}
              • Cute 4D Cat Girl Instagram Quiz Game
            </p>
            <p className="text-[11px] opacity-90">
              Transparent link inspection • PostgreSQL leaderboard • Self-host ready
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
