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
  neutral: "0 20px 40px -20px rgba(0,0,0,0.85)",
  muted: "0 12px 24px -16px rgba(0,0,0,0.7)",
  win: "0 0 34px -4px rgba(121,185,140,0.7), 0 20px 40px -20px rgba(0,0,0,0.85)",
  loss: "0 0 34px -4px rgba(193,74,60,0.75), 0 20px 40px -20px rgba(0,0,0,0.85)",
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
          className="card-face absolute inset-0 flex flex-col justify-between rounded-[10px] p-1.5"
          style={{
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            boxShadow: TONE_GLOW[tone],
            opacity: tone === "muted" ? 0.72 : 1,
          }}
        >
          <span
            className="absolute inset-1 rounded-[7px]"
            style={{ boxShadow: `inset 0 0 0 1px ${toneInk}22` }}
          />
          <span
            className={`text-tabular font-semibold leading-none ${s.corner}`}
            style={{ color: toneInk }}
          >
            {value}
          </span>
          <span
            className={`text-tabular absolute inset-0 flex items-center justify-center font-medium ${s.center}`}
            style={{ color: toneInk }}
          >
            {value}
          </span>
          <span
            className={`text-tabular self-end font-semibold leading-none ${s.corner}`}
            style={{ color: toneInk, transform: "rotate(180deg)" }}
          >
            {value}
          </span>
        </div>
        <div
          className="card-back absolute inset-0 rounded-[10px]"
          style={{
            transform: "rotateY(180deg)",
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
          }}
        />
      </motion.div>
      {label ? (
        <span className="text-tabular absolute -bottom-5 left-1/2 -translate-x-1/2 text-[0.6rem] uppercase tracking-[0.2em] text-faint">
          {label}
        </span>
      ) : null}
    </div>
  );
}
