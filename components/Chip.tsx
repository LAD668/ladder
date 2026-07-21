"use client";

import { motion } from "framer-motion";

interface ChipStyle {
  base: string;
  ring: string;
  text: string;
  glow: string;
}

const CHIP_STYLES: Record<number, ChipStyle> = {
  1: { base: "#f1f5f9", ring: "#cbd5e1", text: "#1e293b", glow: "rgba(241,245,249,0.3)" },
  5: { base: "#f87171", ring: "#dc2626", text: "#fef2f2", glow: "rgba(248,113,113,0.35)" },
  25: { base: "#34d399", ring: "#059669", text: "#ecfdf5", glow: "rgba(52,211,153,0.35)" },
  100: { base: "#1e293b", ring: "#0f172a", text: "#e2e8f0", glow: "rgba(30,41,59,0.4)" },
  500: { base: "#a78bfa", ring: "#7c3aed", text: "#f5f3ff", glow: "rgba(167,139,250,0.35)" },
};

interface ChipProps {
  value: number;
  onClick?: () => void;
  disabled?: boolean;
  size?: number;
  interactive?: boolean;
}

export function Chip({
  value,
  onClick,
  disabled = false,
  size = 58,
  interactive = true,
}: ChipProps) {
  const style = CHIP_STYLES[value] ?? CHIP_STYLES[1];
  const dashCount = 8;
  const dashes = Array.from({ length: dashCount });

  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={disabled}
      whileHover={interactive && !disabled ? { y: -8, scale: 1.06 } : undefined}
      whileTap={interactive && !disabled ? { scale: 0.94 } : undefined}
      className="relative shrink-0 rounded-full disabled:cursor-not-allowed disabled:opacity-35"
      style={{ width: size, height: size, cursor: interactive ? "pointer" : "default" }}
      aria-label={`${value} chip`}
    >
      <span
        className="absolute inset-0 rounded-full"
        style={{
          background: `radial-gradient(circle at 35% 30%, ${style.base}, color-mix(in srgb, ${style.base} 65%, #000) 100%)`,
          boxShadow: `inset 0 0 0 ${Math.max(2, size * 0.06)}px ${style.ring}, 0 8px 20px -6px ${style.glow}`,
        }}
      />
      {dashes.map((_, i) => {
        const angle = (360 / dashCount) * i;
        return (
          <span
            key={i}
            className="absolute left-1/2 top-1/2 rounded-full"
            style={{
              width: size * 0.12,
              height: size * 0.06,
              background: "rgba(255,255,255,0.75)",
              transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(-${size * 0.43}px)`,
              opacity: 0.7,
            }}
          />
        );
      })}
      <span
        className="absolute inset-[20%] rounded-full"
        style={{
          boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${style.text} 25%, transparent)`,
          background: `color-mix(in srgb, ${style.base} 80%, #000)`,
        }}
      />
      <span
        className="text-tabular absolute inset-0 flex items-center justify-center font-bold"
        style={{ color: style.text, fontSize: size * 0.28 }}
      >
        {value}
      </span>
    </motion.button>
  );
}
