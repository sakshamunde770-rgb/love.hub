"use client";

import { useState } from "react";
import { Download, Loader2, Check } from "lucide-react";

interface StoryCardButtonProps {
  creatorName: string;
  quizCode: string;
  playerName?: string;
  score?: number;
  totalQuestions?: number;
  verdictTitle?: string;
  moodImage?: string;
  label?: string;
  className?: string;
}

export function StoryCardButton({
  creatorName,
  quizCode,
  playerName,
  score,
  totalQuestions = 10,
  verdictTitle,
  moodImage = "/images/cat-girl-hero.png",
  label = "Download IG Story Card",
  className = "",
}: StoryCardButtonProps) {
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const generateAndDownload = async () => {
    setLoading(true);
    setDone(false);
    try {
      const width = 1080;
      const height = 1920;
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Dreamy pastel cotton-candy background
      const bg = ctx.createLinearGradient(0, 0, width, height);
      bg.addColorStop(0, "#FFE4F1");
      bg.addColorStop(0.5, "#F3E8FF");
      bg.addColorStop(1, "#DCF4FF");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      // Soft glowing bokeh circles
      const orbs = [
        { x: 180, y: 240, r: 220, c: "rgba(255, 79, 139, 0.22)" },
        { x: 920, y: 420, r: 260, c: "rgba(139, 92, 246, 0.2)" },
        { x: 240, y: 1580, r: 260, c: "rgba(56, 189, 248, 0.22)" },
        { x: 860, y: 1640, r: 220, c: "rgba(255, 114, 172, 0.2)" },
      ];
      for (const o of orbs) {
        const g = ctx.createRadialGradient(o.x, o.y, 10, o.x, o.y, o.r);
        g.addColorStop(0, o.c);
        g.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Outer rounded white story card
      const drawRoundRect = (
        x: number,
        y: number,
        w: number,
        h: number,
        r: number
      ) => {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + w, y, x + w, y + h, r);
        ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r);
        ctx.arcTo(x, y, x + w, y, r);
        ctx.closePath();
      };

      ctx.fillStyle = "rgba(255,255,255,0.92)";
      drawRoundRect(84, 130, 912, 1660, 68);
      ctx.fill();
      ctx.lineWidth = 8;
      ctx.strokeStyle = "#FBCFE8";
      ctx.stroke();

      // Top Brand Pill
      ctx.fillStyle = "#FF4F8B";
      drawRoundRect(310, 195, 460, 90, 45);
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "700 42px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("how uk me ?", width / 2, 240);

      // Load 4D Cat Girl Image
      const img = new Image();
      img.crossOrigin = "anonymous";
      await new Promise<void>((resolve) => {
        img.onload = () => resolve();
        img.onerror = () => resolve();
        img.src = moodImage;
      });

      // Framed character portrait
      const px = 210;
      const py = 335;
      const pw = 660;
      const ph = 790;
      ctx.save();
      drawRoundRect(px, py, pw, ph, 56);
      ctx.clip();
      if (img.naturalWidth > 0) {
        const scale = Math.max(pw / img.naturalWidth, ph / img.naturalHeight);
        const dw = img.naturalWidth * scale;
        const dh = img.naturalHeight * scale;
        ctx.drawImage(img, px + (pw - dw) / 2, py + (ph - dh) / 5, dw, dh);
      } else {
        ctx.fillStyle = "#FCE7F3";
        ctx.fillRect(px, py, pw, ph);
      }
      ctx.restore();

      ctx.lineWidth = 10;
      ctx.strokeStyle = "#F472B6";
      drawRoundRect(px, py, pw, ph, 56);
      ctx.stroke();

      // Main Headline
      ctx.fillStyle = "#23192D";
      ctx.textAlign = "center";
      if (typeof score === "number" && playerName) {
        ctx.font = "700 54px system-ui, sans-serif";
        ctx.fillText(`${playerName}'s Score`, width / 2, 1210);

        // Big score badge
        const grad = ctx.createLinearGradient(290, 1260, 790, 1390);
        grad.addColorStop(0, "#FF4F8B");
        grad.addColorStop(1, "#8B5CF6");
        ctx.fillStyle = grad;
        drawRoundRect(290, 1265, 500, 145, 72);
        ctx.fill();

        ctx.fillStyle = "#FFFFFF";
        ctx.font = "800 84px system-ui, sans-serif";
        ctx.fillText(`${score} / ${totalQuestions}`, width / 2, 1338);

        ctx.fillStyle = "#6B5B7B";
        ctx.font = "600 38px system-ui, sans-serif";
        ctx.fillText(
          verdictTitle || `How well do u know ${creatorName}?`,
          width / 2,
          1475
        );
      } else {
        ctx.font = "700 56px system-ui, sans-serif";
        ctx.fillText(`How well do you know`, width / 2, 1215);
        ctx.fillStyle = "#FF3E80";
        ctx.font = "800 72px system-ui, sans-serif";
        ctx.fillText(`${creatorName}?`, width / 2, 1300);

        ctx.fillStyle = "#6B5B7B";
        ctx.font = "600 38px system-ui, sans-serif";
        ctx.fillText("10 cute questions • Tap link sticker!", width / 2, 1385);
      }

      // Share sticker slot hint box
      ctx.fillStyle = "#FDF2F8";
      drawRoundRect(180, 1545, 720, 165, 38);
      ctx.fill();
      ctx.setLineDash([14, 10]);
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#F472B6";
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = "#BE185D";
      ctx.font = "700 34px system-ui, sans-serif";
      ctx.fillText("ADD YOUR IG LINK STICKER HERE", width / 2, 1605);
      ctx.fillStyle = "#5B496C";
      ctx.font = "600 32px monospace";
      ctx.fillText(`CODE: ${quizCode}`, width / 2, 1662);

      const url = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = `how-uk-me-${quizCode}${playerName ? `-${playerName}` : ""}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      setDone(true);
      setTimeout(() => setDone(false), 2600);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={generateAndDownload}
      disabled={loading}
      className={`tactile-btn-secondary inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-bold ${className}`}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin text-[#FF4F8B]" />
      ) : done ? (
        <Check className="w-4 h-4 text-emerald-600" />
      ) : (
        <Download className="w-4 h-4 text-[#FF4F8B]" />
      )}
      <span>{done ? "Saved 9:16 PNG!" : label}</span>
    </button>
  );
}
