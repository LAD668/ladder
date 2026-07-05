"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Chip } from "./Chip";
import { CHIP_DENOMINATIONS } from "@/lib/payouts";
import { BetTarget } from "@/lib/gameMachine";

interface BettingPanelProps {
  ante: number;
  mulliganBet: number;
  aceStartBet: number;
  bankroll: number;
  canDeal: boolean;
  onAddChip: (target: BetTarget, value: number) => void;
  onClear: () => void;
  onDeal: () => void;
}

const SIDE_SPOTS: { key: Exclude<BetTarget, "ante">; label: string; hint: string }[] = [
  { key: "mulligan", label: "Mulligan Bet", hint: "side bet" },
  { key: "ace", label: "Ace Start", hint: "15:1 sub-bet" },
];

export function BettingPanel({
  ante,
  mulliganBet,
  aceStartBet,
  bankroll,
  canDeal,
  onAddChip,
  onClear,
  onDeal,
}: BettingPanelProps) {
  const [showSide, setShowSide] = useState(false);
  const [target, setTarget] = useState<BetTarget>("ante");
  const activeTarget = showSide ? target : "ante";
  const sideAmounts = { mulligan: mulliganBet, ace: aceStartBet };
  const total = ante + mulliganBet + aceStartBet;
  const remaining = bankroll - total;

  const goAllIn = () => {
    if (remaining > 0) onAddChip(activeTarget, remaining);
  };

  return (
    <div className="panel panel-brass rounded-2xl p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-display text-sm font-700 uppercase tracking-[0.3em] text-cream">
          Place Your Bets
        </h2>
        <span className="text-tabular text-[0.65rem] uppercase tracking-widest text-faint">
          bets lock on deal
        </span>
      </div>

      <div
        className="felt-inset relative flex items-center justify-between rounded-xl px-4 py-3"
        style={{
          boxShadow:
            activeTarget === "ante"
              ? "inset 0 0 0 1px rgba(236,210,140,0.6), inset 0 2px 18px rgba(0,0,0,0.5)"
              : "inset 0 0 0 1px rgba(37,48,41,0.9), inset 0 2px 18px rgba(0,0,0,0.4)",
        }}
      >
        <button
          type="button"
          onClick={() => setTarget("ante")}
          className="flex flex-col text-left"
        >
          <span className="font-display text-[0.68rem] uppercase tracking-[0.2em] text-brass-bright">
            Ante
          </span>
          <span className="text-tabular text-[0.58rem] uppercase tracking-widest text-faint">
            main wager · tap chips
          </span>
        </button>
        <span
          className="text-tabular text-4xl font-semibold leading-none"
          style={{ color: ante > 0 ? "var(--color-brass-bright)" : "var(--color-faint)" }}
        >
          {ante}
        </span>
      </div>

      <div className="mt-4 flex items-center justify-center gap-2 sm:gap-3">
        {CHIP_DENOMINATIONS.map((value) => (
          <Chip
            key={value}
            value={value}
            size={60}
            disabled={total + value > bankroll}
            onClick={() => onAddChip(activeTarget, value)}
          />
        ))}
      </div>

      <div className="mt-4 flex items-center gap-2">
        <button
          type="button"
          onClick={onClear}
          disabled={total === 0}
          className="text-tabular rounded-lg border border-[var(--color-line)] px-4 py-3 text-xs uppercase tracking-widest text-muted transition-colors hover:border-[var(--color-brass-dim)] hover:text-cream disabled:opacity-40"
        >
          Clear
        </button>
        <motion.button
          type="button"
          onClick={goAllIn}
          disabled={remaining <= 0}
          whileHover={remaining > 0 ? { scale: 1.02 } : undefined}
          whileTap={remaining > 0 ? { scale: 0.97 } : undefined}
          className="text-tabular rounded-lg border px-4 py-3 text-xs font-semibold uppercase tracking-widest transition-colors disabled:opacity-40"
          style={{
            borderColor: "color-mix(in srgb, var(--color-loss) 55%, transparent)",
            color: remaining > 0 ? "var(--color-loss-bright)" : "var(--color-faint)",
            background: "rgba(193,74,60,0.1)",
          }}
        >
          All In
        </motion.button>
        <motion.button
          type="button"
          onClick={onDeal}
          disabled={!canDeal}
          whileHover={canDeal ? { scale: 1.02 } : undefined}
          whileTap={canDeal ? { scale: 0.98 } : undefined}
          className="font-display relative flex-1 overflow-hidden rounded-lg py-3.5 text-sm font-700 uppercase tracking-[0.28em] transition-all disabled:cursor-not-allowed"
          style={{
            color: canDeal ? "#1a1206" : "var(--color-faint)",
            background: canDeal
              ? "linear-gradient(175deg, var(--color-brass-bright), var(--color-brass) 55%, var(--color-brass-dim))"
              : "rgba(255,255,255,0.04)",
            boxShadow: canDeal
              ? "0 10px 26px -12px rgba(200,162,74,0.8)"
              : "inset 0 0 0 1px var(--color-line)",
          }}
        >
          Deal
        </motion.button>
      </div>

      <button
        type="button"
        onClick={() => setShowSide((v) => !v)}
        className="text-tabular mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-[var(--color-line)] py-2 text-[0.62rem] uppercase tracking-[0.2em] text-muted transition-colors hover:border-[var(--color-brass-dim)] hover:text-cream"
      >
        {showSide ? "Hide side bets" : "Add side bets"}
        {mulliganBet + aceStartBet > 0 ? (
          <span className="text-brass-bright">· {mulliganBet + aceStartBet}</span>
        ) : null}
      </button>

      <AnimatePresence initial={false}>
        {showSide ? (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-3 grid grid-cols-2 gap-2">
              {SIDE_SPOTS.map((spot) => {
                const isActive = target === spot.key;
                return (
                  <button
                    key={spot.key}
                    type="button"
                    onClick={() => setTarget(spot.key)}
                    className="felt-inset flex items-center justify-between rounded-xl px-3 py-2.5 transition-all"
                    style={{
                      boxShadow: isActive
                        ? "inset 0 0 0 1px rgba(236,210,140,0.6), inset 0 2px 18px rgba(0,0,0,0.5)"
                        : "inset 0 0 0 1px rgba(37,48,41,0.9), inset 0 2px 18px rgba(0,0,0,0.4)",
                    }}
                  >
                    <span className="flex flex-col text-left">
                      <span
                        className="font-display text-[0.6rem] uppercase tracking-[0.16em]"
                        style={{
                          color: isActive
                            ? "var(--color-brass-bright)"
                            : "var(--color-muted)",
                        }}
                      >
                        {spot.label}
                      </span>
                      <span className="text-tabular text-[0.52rem] uppercase tracking-widest text-faint">
                        {spot.hint}
                      </span>
                    </span>
                    <span
                      className="text-tabular text-xl font-semibold leading-none"
                      style={{
                        color:
                          sideAmounts[spot.key] > 0
                            ? "var(--color-brass-bright)"
                            : "var(--color-faint)",
                      }}
                    >
                      {sideAmounts[spot.key]}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="text-tabular mt-2 text-[0.55rem] leading-relaxed text-faint">
              Select a side spot, then tap chips. Mulligan pays by start rank (2 →
              10:1 … 8–10 push). Ace Start pays 15:1 on an Ace.
            </p>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
