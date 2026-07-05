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
    <div className="panel panel-brass flex h-full flex-col rounded-2xl p-3">
      <div className="mb-2 flex items-baseline justify-between px-1">
        <h2 className="font-display text-xs font-700 uppercase tracking-[0.32em] text-muted">
          The Ladder
        </h2>
        <span className="text-tabular text-[0.6rem] uppercase tracking-widest text-faint">
          Multiplier
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-1.5">
        {rungs.map((rung) => {
          const isCurrent = currentRung === rung.level && active;
          const isCleared = currentRung > rung.level;
          const isApex = rung.level === 5;
          return (
            <div
              key={rung.level}
              className="relative flex flex-1 items-center overflow-hidden rounded-xl px-3 transition-colors"
              style={{
                background: isCurrent
                  ? "linear-gradient(100deg, rgba(200,162,74,0.28), rgba(200,162,74,0.06))"
                  : isCleared
                    ? "linear-gradient(100deg, rgba(121,185,140,0.12), transparent)"
                    : "linear-gradient(100deg, rgba(255,255,255,0.03), transparent)",
                boxShadow: isCurrent
                  ? "inset 0 0 0 1px rgba(236,210,140,0.55)"
                  : "inset 0 0 0 1px rgba(37,48,41,0.9)",
              }}
            >
              {isCurrent ? (
                <motion.span
                  layoutId="rung-marker"
                  className="absolute left-0 top-0 h-full w-1"
                  style={{ background: "var(--color-brass-bright)" }}
                />
              ) : null}
              <div className="flex w-full items-center justify-between">
                <div className="flex flex-col">
                  <span
                    className="text-tabular text-[0.6rem] uppercase tracking-[0.25em]"
                    style={{
                      color: isCurrent
                        ? "var(--color-brass-bright)"
                        : "var(--color-faint)",
                    }}
                  >
                    Rung {rung.level}
                  </span>
                  <span
                    className="font-display text-[0.62rem] uppercase tracking-[0.14em]"
                    style={{
                      color: isCurrent ? "var(--color-cream)" : "var(--color-muted)",
                    }}
                  >
                    {rung.label}
                  </span>
                </div>
                <span
                  className={`font-display leading-none ${isApex ? "text-3xl" : "text-2xl"}`}
                  style={{
                    color: isCurrent
                      ? "var(--color-brass-bright)"
                      : isApex
                        ? "var(--color-brass)"
                        : "color-mix(in srgb, var(--color-brass) 62%, #6d6a5a)",
                    textShadow: isCurrent
                      ? "0 0 18px rgba(236,210,140,0.5)"
                      : "none",
                  }}
                >
                  ×{rung.multiplier}
                </span>
              </div>
            </div>
          );
        })}
        <div
          className="flex items-center justify-between rounded-xl px-3 py-1.5"
          style={{
            background:
              currentRung === 0 && active
                ? "linear-gradient(100deg, rgba(200,162,74,0.2), transparent)"
                : "rgba(255,255,255,0.02)",
            boxShadow: "inset 0 0 0 1px rgba(37,48,41,0.9)",
          }}
        >
          <span className="text-tabular text-[0.6rem] uppercase tracking-[0.25em] text-faint">
            Start
          </span>
          <span className="text-tabular text-[0.6rem] uppercase tracking-widest text-faint">
            base card
          </span>
        </div>
      </div>
    </div>
  );
}
