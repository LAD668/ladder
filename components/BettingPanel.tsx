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
    <div className="panel panel-brass rounded-3xl p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-display text-base font-700 text-cream">Place your bets</h2>
        <span className="rounded-full bg-[rgba(148,163,184,0.1)] px-2.5 py-0.5 text-tabular text-[0.65rem] font-medium text-faint">
          Locks on deal
        </span>
      </div>

      <div
        className="felt-inset relative flex items-center justify-between rounded-2xl px-5 py-4 transition-all"
        style={{
          boxShadow:
            activeTarget === "ante"
              ? "inset 0 0 0 1px rgba(253,230,138,0.4), 0 0 24px -12px rgba(240,180,41,0.2)"
              : undefined,
        }}
      >
        <button type="button" onClick={() => setTarget("ante")} className="flex flex-col text-left">
          <span className="font-display text-sm font-600 text-brass-bright">Ante</span>
          <span className="text-tabular text-xs text-faint">Main wager · tap chips</span>
        </button>
        <span
          className="text-tabular text-4xl font-700 leading-none"
          style={{ color: ante > 0 ? "var(--color-brass-bright)" : "var(--color-faint)" }}
        >
          {ante}
        </span>
      </div>

      <div className="mt-5 flex items-center justify-center gap-2.5 sm:gap-3">
        {CHIP_DENOMINATIONS.map((value) => (
          <Chip
            key={value}
            value={value}
            size={62}
            disabled={total + value > bankroll}
            onClick={() => onAddChip(activeTarget, value)}
          />
        ))}
      </div>

      <div className="mt-5 flex items-center gap-2.5">
        <button
          type="button"
          onClick={onClear}
          disabled={total === 0}
          className="text-tabular rounded-xl border border-[var(--color-line-bright)] px-4 py-3 text-xs font-medium uppercase tracking-wider text-muted transition-all hover:border-[var(--color-brass-dim)] hover:text-cream disabled:opacity-40"
        >
          Clear
        </button>
        <motion.button
          type="button"
          onClick={goAllIn}
          disabled={remaining <= 0}
          whileHover={remaining > 0 ? { scale: 1.02 } : undefined}
          whileTap={remaining > 0 ? { scale: 0.97 } : undefined}
          className="text-tabular rounded-xl border px-4 py-3 text-xs font-semibold uppercase tracking-wider transition-all disabled:opacity-40"
          style={{
            borderColor: "color-mix(in srgb, var(--color-loss) 45%, transparent)",
            color: remaining > 0 ? "var(--color-loss-bright)" : "var(--color-faint)",
            background: "rgba(248,113,113,0.08)",
          }}
        >
          All In
        </motion.button>
        <motion.button
          type="button"
          onClick={onDeal}
          disabled={!canDeal}
          whileHover={canDeal ? { scale: 1.02, y: -1 } : undefined}
          whileTap={canDeal ? { scale: 0.98 } : undefined}
          className="font-display relative flex-1 overflow-hidden rounded-2xl py-4 text-sm font-700 tracking-wide transition-all disabled:cursor-not-allowed"
          style={{
            color: canDeal ? "#1a1206" : "var(--color-faint)",
            background: canDeal
              ? "linear-gradient(135deg, #fde68a 0%, #f0b429 50%, #d97706 100%)"
              : "rgba(255,255,255,0.04)",
            boxShadow: canDeal
              ? "0 12px 28px -10px rgba(240,180,41,0.55)"
              : "inset 0 0 0 1px var(--color-line)",
          }}
        >
          Deal
        </motion.button>
      </div>

      <button
        type="button"
        onClick={() => setShowSide((v) => !v)}
        className="text-tabular mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--color-line)] py-2.5 text-xs font-medium text-muted transition-all hover:border-[var(--color-line-bright)] hover:text-cream"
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
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              {SIDE_SPOTS.map((spot) => {
                const isActive = target === spot.key;
                return (
                  <button
                    key={spot.key}
                    type="button"
                    onClick={() => setTarget(spot.key)}
                    className="felt-inset flex items-center justify-between rounded-2xl px-3.5 py-3 transition-all"
                    style={{
                      boxShadow: isActive
                        ? "inset 0 0 0 1px rgba(253,230,138,0.4), 0 0 20px -10px rgba(240,180,41,0.15)"
                        : undefined,
                    }}
                  >
                    <span className="flex flex-col text-left">
                      <span
                        className="text-xs font-semibold"
                        style={{
                          color: isActive ? "var(--color-brass-bright)" : "var(--color-muted)",
                        }}
                      >
                        {spot.label}
                      </span>
                      <span className="text-tabular text-[0.65rem] text-faint">{spot.hint}</span>
                    </span>
                    <span
                      className="text-tabular text-xl font-700 leading-none"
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
            <p className="text-tabular mt-2.5 text-xs leading-relaxed text-faint">
              Select a side spot, then tap chips. Mulligan pays by start rank (2 → 10:1 …
              8–10 push). Ace Start pays 15:1 on an Ace.
            </p>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
