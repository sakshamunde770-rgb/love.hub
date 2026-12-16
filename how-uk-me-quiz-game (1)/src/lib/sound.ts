"use client";

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playCuteSound(type: "pop" | "correct" | "wrong" | "victory", enabled = true) {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime;

  const tone = (
    freq: number,
    startOffset: number,
    duration: number,
    wave: OscillatorType = "sine",
    gainPeak = 0.08
  ) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, now + startOffset);
    gain.gain.setValueAtTime(0.0001, now + startOffset);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + startOffset + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + startOffset);
    osc.stop(now + startOffset + duration + 0.02);
  };

  if (type === "pop") {
    tone(520, 0, 0.09, "sine", 0.06);
    tone(680, 0.03, 0.08, "triangle", 0.04);
  } else if (type === "correct") {
    tone(523.25, 0, 0.14, "sine", 0.075);
    tone(659.25, 0.08, 0.14, "sine", 0.075);
    tone(783.99, 0.16, 0.22, "triangle", 0.08);
  } else if (type === "wrong") {
    tone(320, 0, 0.13, "triangle", 0.06);
    tone(245, 0.09, 0.18, "sine", 0.055);
  } else if (type === "victory") {
    tone(523.25, 0, 0.14, "triangle", 0.08);
    tone(659.25, 0.1, 0.14, "triangle", 0.08);
    tone(783.99, 0.2, 0.16, "triangle", 0.085);
    tone(1046.5, 0.32, 0.36, "sine", 0.09);
  }
}
