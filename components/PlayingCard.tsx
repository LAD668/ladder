"use client";

import { motion } from "framer-motion";
import { Card, rankLabel } from "@/lib/deck";

export type CardTone = "neutral" | "win" | "loss" | "muted";

interface PlayingCardProps {
  card: Card | null;
  faceDown?: boolean;
  tone?: CardTone;
  size?: "sm" | "md" | "lg";
  flip?: boolean;
  label?: string;
}

const SIZES = {
  sm: { w: 46, h: 66, corner: "text-[0.7rem]", center: "text-2xl" },
  md: { w: 92, h: 132, corner: "text-sm", center: "text-5xl" },
  lg: { w: 132, h: 190, corner: "text-lg", center: "text-7xl" },
};

const TONE_GLOW: Record<CardTone, string> = {
  neutral: "0 24px 48px -20px rgba(0,0,0,0.7), 0 0 0 1px rgba(148,163,184,0.15)",
  muted: "0 16px 32px -16px rgba(0,0,0,0.6)",
  win: "0 0 40px -4px rgba(52,211,153,0.5), 0 24px 48px -20px rgba(0,0,0,0.7)",
  loss: "0 0 40px -4px rgba(248,113,113,0.5), 0 24px 48px -20px rgba(0,0,0,0.7)",
};

export function PlayingCard({
  card,
  faceDown = false,
  tone = "neutral",
  size = "md",
  flip = false,
  label,
}: PlayingCardProps) {
  const s = SIZES[size];
  const value = card ? rankLabel(card.rank) : "";
  const toneInk =
    tone === "win"
      ? "var(--color-win)"
      : tone === "loss"
        ? "var(--color-loss)"
        : "var(--color-card-ink)";

  return (
    <div
      className="relative select-none"
      style={{ width: s.w, height: s.h, perspective: 900 }}
    >
      <motion.div
        className="relative h-full w-full"
        style={{ transformStyle: "preserve-3d" }}
        initial={flip ? { rotateY: 180, y: -14, opacity: 0.4 } : false}
        animate={{ rotateY: faceDown ? 180 : 0, y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 24 }}
      >
        <div
          className="card-face absolute inset-0 flex flex-col justify-between rounded-xl p-2"
          style={{
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            boxShadow: TONE_GLOW[tone],
            opacity: tone === "muted" ? 0.72 : 1,
          }}
        >
          <span
            className="absolute inset-1.5 rounded-lg"
            style={{ boxShadow: `inset 0 0 0 1px ${toneInk}18` }}
          />
          <span
            className={`text-tabular font-bold leading-none ${s.corner}`}
            style={{ color: toneInk }}
          >
            {value}
          </span>
          <span
            className={`text-tabular absolute inset-0 flex items-center justify-center font-semibold ${s.center}`}
            style={{ color: toneInk }}
          >
            {value}
          </span>
          <span
            className={`text-tabular self-end font-bold leading-none ${s.corner}`}
            style={{ color: toneInk, transform: "rotate(180deg)" }}
          >
            {value}
          </span>
        </div>
        <div
          className="card-back absolute inset-0 rounded-xl"
          style={{
            transform: "rotateY(180deg)",
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
          }}
        />
      </motion.div>
      {label ? (
        <span className="text-tabular absolute -bottom-5 left-1/2 -translate-x-1/2 text-[0.65rem] font-medium uppercase tracking-wider text-faint">
          {label}
        </span>
      ) : null}
    </div>
  );
}
