"use client";

import { motion } from "framer-motion";
import { RUNGS } from "@/lib/payouts";

interface MultiplierLadderProps {
  currentRung: number;
  active: boolean;
}

export function MultiplierLadder({ currentRung, active }: MultiplierLadderProps) {
  const rungs = [...RUNGS].reverse();

  return (
    <div className="panel panel-brass flex h-full flex-col rounded-3xl p-4">
      <div className="mb-3 flex items-center justify-between px-1">
        <h2 className="font-display text-sm font-700 text-cream">The Ladder</h2>
        <span className="rounded-full bg-[rgba(56,189,248,0.1)] px-2.5 py-0.5 text-tabular text-[0.65rem] font-medium uppercase tracking-wider text-accent">
          Multiplier
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2">
        {rungs.map((rung) => {
          const isCurrent = currentRung === rung.level && active;
          const isCleared = currentRung > rung.level;
          const isApex = rung.level === 5;
          return (
            <div
              key={rung.level}
              className="relative flex flex-1 items-center overflow-hidden rounded-2xl px-3.5 py-2 transition-all duration-300"
              style={{
                background: isCurrent
                  ? "linear-gradient(100deg, rgba(240,180,41,0.2), rgba(240,180,41,0.04))"
                  : isCleared
                    ? "linear-gradient(100deg, rgba(52,211,153,0.12), transparent)"
                    : "rgba(255,255,255,0.02)",
                border: isCurrent
                  ? "1px solid rgba(253,230,138,0.35)"
                  : "1px solid rgba(148,163,184,0.08)",
                boxShadow: isCurrent ? "0 0 20px -8px rgba(240,180,41,0.35)" : "none",
              }}
            >
              {isCurrent ? (
                <motion.span
                  layoutId="rung-marker"
                  className="absolute left-0 top-0 h-full w-1 rounded-r-full"
                  style={{ background: "var(--color-brass-bright)" }}
                />
              ) : null}
              <div className="flex w-full items-center justify-between">
                <div className="flex flex-col gap-0.5">
                  <span
                    className="text-tabular text-[0.65rem] font-medium uppercase tracking-wider"
                    style={{
                      color: isCurrent
                        ? "var(--color-brass-bright)"
                        : "var(--color-faint)",
                    }}
                  >
                    Rung {rung.level}
                  </span>
                  <span
                    className="text-xs font-medium"
                    style={{
                      color: isCurrent ? "var(--color-cream)" : "var(--color-muted)",
                    }}
                  >
                    {rung.label}
                  </span>
                </div>
                <span
                  className={`font-display font-800 leading-none ${isApex ? "text-3xl" : "text-2xl"}`}
                  style={{
                    color: isCurrent
                      ? "var(--color-brass-bright)"
                      : isApex
                        ? "var(--color-brass)"
                        : "color-mix(in srgb, var(--color-brass) 55%, var(--color-muted))",
                  }}
                >
                  ×{rung.multiplier}
                </span>
              </div>
            </div>
          );
        })}
        <div
          className="flex items-center justify-between rounded-2xl px-3.5 py-2"
          style={{
            background:
              currentRung === 0 && active
                ? "linear-gradient(100deg, rgba(240,180,41,0.12), transparent)"
                : "rgba(255,255,255,0.02)",
            border: "1px solid rgba(148,163,184,0.08)",
          }}
        >
          <span className="text-tabular text-[0.65rem] font-medium uppercase tracking-wider text-faint">
            Start
          </span>
          <span className="text-xs text-faint">Base card</span>
        </div>
      </div>
    </div>
  );
}
