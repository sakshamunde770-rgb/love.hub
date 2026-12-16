"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles, Heart, Volume2, VolumeX } from "lucide-react";
import type { CatMood } from "@/lib/question-bank";

const MOOD_IMAGES: Record<CatMood, { src: string; alt: string; pill: string; ring: string }> = {
  hero: {
    src: "/images/cat-girl-hero.png",
    alt: "Cute 4D animated girl in fluffy pink cat outfit waving hello",
    pill: "Heyy Bestie!",
    ring: "from-pink-400 via-rose-300 to-violet-400",
  },
  asking: {
    src: "/images/cat-girl-asking.png",
    alt: "Cute 4D cat girl playfully asking a quiz question",
    pill: "Hmm… Guess Karo!",
    ring: "from-violet-400 via-fuchsia-300 to-pink-400",
  },
  happy: {
    src: "/images/cat-girl-happy.png",
    alt: "Cute 4D cat girl cheering with paws happily",
    pill: "Yayy! Sahi Jawab",
    ring: "from-emerald-400 via-pink-300 to-amber-300",
  },
  shy: {
    src: "/images/cat-girl-shy.png",
    alt: "Cute 4D cat girl blushing shyly after a playful wrong guess",
    pill: "Oopsie! Close One",
    ring: "from-rose-400 via-pink-300 to-purple-400",
  },
  trophy: {
    src: "/images/cat-girl-trophy.png",
    alt: "Cute 4D cat girl winking with golden heart trophy",
    pill: "Champion Energy!",
    ring: "from-amber-400 via-pink-400 to-violet-400",
  },
};

interface CatGirl4DStageProps {
  mood: CatMood;
  speechText?: string;
  subBadge?: string;
  size?: "sm" | "md" | "lg";
  soundEnabled?: boolean;
  onToggleSound?: () => void;
  className?: string;
}

export function CatGirl4DStage({
  mood,
  speechText,
  subBadge,
  size = "lg",
  soundEnabled,
  onToggleSound,
  className = "",
}: CatGirl4DStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 30 });
  const [isHovering, setIsHovering] = useState(false);

  const info = MOOD_IMAGES[mood] ?? MOOD_IMAGES.hero;

  const sizeClass =
    size === "sm"
      ? "w-44 h-52 sm:w-52 sm:h-60"
      : size === "md"
      ? "w-60 h-72 sm:w-72 sm:h-[340px]"
      : "w-[290px] h-[348px] sm:w-[336px] sm:h-[404px]";

  // Subtle mobile gyroscope 4D tilt
  useEffect(() => {
    const onOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma === null || e.beta === null) return;
      const ry = Math.max(-12, Math.min(12, e.gamma * 0.45));
      const rx = Math.max(-10, Math.min(10, (e.beta - 45) * 0.25));
      setTilt({
        rx: -rx,
        ry,
        gx: 50 + ry * 2.5,
        gy: 35 - rx * 2,
      });
    };
    window.addEventListener("deviceorientation", onOrientation, { passive: true });
    return () => window.removeEventListener("deviceorientation", onOrientation);
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setIsHovering(true);
    setTilt({
      rx: (0.5 - py) * 14,
      ry: (px - 0.5) * 16,
      gx: px * 100,
      gy: py * 100,
    });
  };

  const handlePointerLeave = () => {
    setIsHovering(false);
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 30 });
  };

  return (
    <div className={`flex flex-col items-center select-none ${className}`}>
      {/* Interactive Speech Bubble */}
      {speechText && (
        <motion.div
          key={speechText}
          initial={{ opacity: 0, y: 8, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: "spring", stiffness: 320, damping: 24 }}
          className="relative mb-3 max-w-[330px] sm:max-w-[370px] rounded-3xl bg-white/95 border-2 border-pink-200 px-4 py-2.5 shadow-[0_12px_28px_-12px_rgba(255,79,139,0.35)] text-center"
        >
          <p className="text-xs sm:text-sm font-semibold text-[#2E1F3B] leading-snug">
            {speechText}
          </p>
          <span
            aria-hidden="true"
            className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-3.5 h-3.5 rotate-45 bg-white border-r-2 border-b-2 border-pink-200"
          />
        </motion.div>
      )}

      {/* 4D Perspective Stage */}
      <div
        ref={stageRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{ perspective: "1100px" }}
        className={`relative ${sizeClass} cursor-grab active:cursor-grabbing`}
      >
        {/* Back Depth Halo */}
        <div
          aria-hidden="true"
          className={`absolute -inset-4 rounded-[44px] bg-gradient-to-tr ${info.ring} opacity-35 blur-2xl animate-pulse-glow -z-10 transition-colors duration-500`}
        />

        {/* Rotating 3D Layered Container */}
        <div
          style={{
            transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            transformStyle: "preserve-3d",
            transition: isHovering
              ? "transform 0.08s ease-out"
              : "transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)",
          }}
          className="relative w-full h-full"
        >
          {/* Outer Glass Rim Frame */}
          <div
            className={`absolute inset-0 rounded-[36px] p-[4px] bg-gradient-to-br ${info.ring} shadow-[0_26px_54px_-16px_rgba(255,79,139,0.45),0_10px_28px_-12px_rgba(139,92,246,0.3)]`}
          >
            <div className="relative w-full h-full rounded-[32px] overflow-hidden bg-gradient-to-b from-pink-100 to-purple-100">
              {/* Breathing Animated 4D Cat Girl Portrait */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={mood}
                  initial={{ opacity: 0, scale: 1.06 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                  className="w-full h-full"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={info.src}
                    alt={info.alt}
                    draggable={false}
                    className="w-full h-full object-cover object-top animate-breath-4d scale-[1.03]"
                  />
                </motion.div>
              </AnimatePresence>

              {/* Real-time 4D Specular Gloss Reflection */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                style={{
                  background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.36) 0%, rgba(255,255,255,0.08) 28%, transparent 62%)`,
                }}
              />

              {/* Subtle Bottom Gradient Scrim for Mood Pill */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#23192D]/45 via-[#23192D]/10 to-transparent"
              />

              {/* Bottom Mood Pill + Audio Toggle */}
              <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/92 backdrop-blur-md px-3 py-1 text-[11px] font-bold text-[#23192D] shadow-sm border border-pink-100">
                  <Sparkles className="w-3 h-3 text-[#FF4F8B]" />
                  {subBadge ?? info.pill}
                </span>

                {typeof soundEnabled === "boolean" && onToggleSound && (
                  <button
                    type="button"
                    onClick={onToggleSound}
                    aria-label={soundEnabled ? "Mute cute sound effects" : "Enable cute sound effects"}
                    className="w-8 h-8 rounded-full bg-white/92 backdrop-blur-md border border-pink-100 flex items-center justify-center text-[#5B496C] hover:text-[#FF4F8B] hover:scale-105 transition-all shadow-sm"
                  >
                    {soundEnabled ? (
                      <Volume2 className="w-3.5 h-3.5" />
                    ) : (
                      <VolumeX className="w-3.5 h-3.5 opacity-60" />
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Floating 4D Depth Ornament Top-Left */}
          <div
            aria-hidden="true"
            style={{ transform: "translateZ(42px)" }}
            className="pointer-events-none absolute -top-3 -left-3 w-11 h-11 rounded-2xl bg-white/95 border-2 border-pink-100 shadow-lg shadow-pink-300/40 flex items-center justify-center animate-float-slow"
          >
            <Heart className="w-5 h-5 text-[#FF4F8B] fill-[#FF4F8B]" />
          </div>

          {/* Floating 4D Depth Ornament Top-Right */}
          <div
            aria-hidden="true"
            style={{ transform: "translateZ(38px)" }}
            className="pointer-events-none absolute -top-2 -right-3 px-2.5 py-1 rounded-full bg-gradient-to-r from-[#FF4F8B] to-[#8B5CF6] text-white text-[10px] font-bold tracking-wide shadow-lg shadow-violet-300/50 animate-float-reverse"
          >
            4D LIVE
          </div>

          {/* Floating 4D Paw Badge Bottom-Right Outside */}
          <div
            aria-hidden="true"
            style={{ transform: "translateZ(34px)" }}
            className="pointer-events-none hidden sm:flex absolute -bottom-2 -right-4 w-10 h-10 rounded-full bg-white/95 border-2 border-violet-100 shadow-lg shadow-violet-200/60 items-center justify-center animate-float-slow"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5 text-violet-500" fill="currentColor">
              <circle cx="7.2" cy="8.5" r="2.1" />
              <circle cx="12" cy="6.7" r="2.2" />
              <circle cx="16.8" cy="8.5" r="2.1" />
              <path d="M12 11.2c-3.1 0-5.8 2.2-5.8 4.8 0 1.8 1.4 3.2 3.2 3.2 1 0 1.9-.4 2.6-.9.7.5 1.6.9 2.6.9 1.8 0 3.2-1.4 3.2-3.2 0-2.6-2.7-4.8-5.8-4.8z" />
            </svg>
          </div>
        </div>
      </div>

      {/* Subtle Interactive Hint */}
      <p className="mt-2.5 text-[11px] font-medium text-[#8B789E] tracking-wide">
        Move cursor or tilt phone for 4D depth
      </p>
    </div>
  );
}
