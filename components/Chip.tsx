"use client";

import { motion } from "framer-motion";

interface ChipStyle {
  base: string;
  ring: string;
  text: string;
}

const CHIP_STYLES: Record<number, ChipStyle> = {
  1: { base: "#e8e2d2", ring: "#b7ae95", text: "#2b2b2b" },
  5: { base: "#b23b30", ring: "#7c261e", text: "#fbeee6" },
  25: { base: "#1f6a44", ring: "#124026", text: "#eafaef" },
  100: { base: "#1b1f22", ring: "#0a0c0d", text: "#ece5d4" },
  500: { base: "#4a2d64", ring: "#2c1a3d", text: "#eecf8b" },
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
      whileHover={interactive && !disabled ? { y: -6, scale: 1.05 } : undefined}
      whileTap={interactive && !disabled ? { scale: 0.94 } : undefined}
      className="relative shrink-0 rounded-full disabled:cursor-not-allowed disabled:opacity-35"
      style={{ width: size, height: size, cursor: interactive ? "pointer" : "default" }}
      aria-label={`${value} chip`}
    >
      <span
        className="absolute inset-0 rounded-full"
        style={{
          background: `radial-gradient(circle at 38% 32%, ${style.base}, color-mix(in srgb, ${style.base} 70%, #000) 100%)`,
          boxShadow: `inset 0 0 0 ${Math.max(2, size * 0.06)}px ${style.ring}, 0 6px 14px -6px rgba(0,0,0,0.8)`,
        }}
      />
      {dashes.map((_, i) => {
        const angle = (360 / dashCount) * i;
        return (
          <span
            key={i}
            className="absolute left-1/2 top-1/2 rounded-full"
            style={{
              width: size * 0.14,
              height: size * 0.07,
              background: "rgba(255,255,255,0.85)",
              transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(-${size * 0.43}px)`,
              opacity: 0.65,
            }}
          />
        );
      })}
      <span
        className="absolute inset-[18%] rounded-full"
        style={{
          boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${style.text} 30%, transparent)`,
          background: `color-mix(in srgb, ${style.base} 85%, #000)`,
        }}
      />
      <span
        className="text-tabular absolute inset-0 flex items-center justify-center font-semibold"
        style={{ color: style.text, fontSize: size * 0.3 }}
      >
        {value}
      </span>
    </motion.button>
  );
}
