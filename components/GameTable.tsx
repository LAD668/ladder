"use client";

import { AnimatePresence, motion } from "framer-motion";
import { PlayingCard } from "./PlayingCard";
import { LadderGame } from "@/hooks/useLadderGame";
import { rankLabel } from "@/lib/deck";

function SideBetBanner({ game }: { game: LadderGame }) {
  const side = game.state.sideBet;
  if (!side) return null;
  const won = side.result === "win" || side.aceResult === "win";
  const push = side.result === "push";
  const totalReturn = side.sideReturn + side.aceReturn;
  const color = won
    ? "var(--color-win)"
    : push
      ? "var(--color-muted)"
      : "var(--color-loss-bright)";
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center gap-3 rounded-2xl border border-[var(--color-line)] bg-[rgba(15,23,42,0.5)] px-4 py-2.5 backdrop-blur-sm"
    >
      <span className="text-tabular text-[0.65rem] font-medium uppercase tracking-wider text-faint">
        Side bet
      </span>
      <span className="text-xs font-semibold uppercase tracking-wide" style={{ color }}>
        {side.result === "win" ? "Paid" : side.result === "push" ? "Push" : "Lost"}{" "}
        {side.ratioLabel}
      </span>
      {side.aceResult ? (
        <span
          className="text-tabular text-[0.65rem] font-medium uppercase tracking-wider"
          style={{
            color: side.aceResult === "win" ? "var(--color-win)" : "var(--color-loss-bright)",
          }}
        >
          Ace {side.aceResult === "win" ? "15:1" : "lost"}
        </span>
      ) : null}
      <span className="text-tabular ml-auto text-sm font-semibold" style={{ color }}>
        {totalReturn > 0 ? `+${totalReturn}` : "0"}
      </span>
    </motion.div>
  );
}

function StageHeadline({ game }: { game: LadderGame }) {
  const { state } = game;

  if (state.phase === "betting") {
    return (
      <div className="text-center">
        <p className="font-display text-base font-600 text-muted">Awaiting the deal</p>
        <p className="text-tabular mt-1 text-xs text-faint">
          Place a bet to reveal your starting card
        </p>
      </div>
    );
  }

  if (state.phase === "mulligan-window") {
    return (
      <div className="text-center">
        <p className="font-display text-base font-600 text-brass-bright">Starting card</p>
        <p className="text-tabular mt-1 text-xs text-faint">
          Mulligan now, or climb Rung 1
        </p>
      </div>
    );
  }

  if (state.phase === "resolved" && state.resolution) {
    const r = state.resolution;
    const won = r.status === "won";
    return (
      <motion.div
        key={state.eventId}
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 220, damping: 18 }}
        className="text-center"
      >
        <p
          className="font-display text-3xl font-800 tracking-tight"
          style={{ color: won ? "var(--color-win)" : "var(--color-loss-bright)" }}
        >
          {won ? `Cashed ×${r.multiplier}` : "Busted"}
        </p>
        <p
          className="text-tabular mt-1 text-sm font-semibold"
          style={{ color: r.net >= 0 ? "var(--color-win)" : "var(--color-loss-bright)" }}
        >
          {won ? `Payout ${r.payout} · ` : ""}Round net {r.net >= 0 ? "+" : ""}
          {r.net}
        </p>
      </motion.div>
    );
  }

  const mult = game.currentMultiplier;
  return (
    <div className="text-center">
      <div className="flex items-center justify-center gap-3">
        <span className="font-display text-5xl font-800 brass-text leading-none">
          ×{mult}
        </span>
      </div>
      <p className="text-tabular mt-2 text-xs text-muted">
        Holding {game.potentialPayout} · beat the card to reach ×{game.nextMultiplier}
      </p>
    </div>
  );
}

export function GameTable({ game }: { game: LadderGame }) {
  const { state } = game;

  const primaryCard =
    state.phase === "resolved" ? state.resolution?.rungCard ?? null : state.currentCard;
  const bustCard =
    state.phase === "shield-window"
      ? state.pendingCard
      : state.phase === "resolved" && state.resolution?.status === "lost"
        ? state.resolution.bustCard
        : null;

  const primaryTone =
    state.phase === "resolved"
      ? state.resolution?.status === "won"
        ? "win"
        : "muted"
      : "neutral";

  return (
    <div className="panel panel-brass brass-edge relative overflow-hidden rounded-3xl">
      <div className="felt-inset relative flex min-h-[380px] flex-col items-center justify-between gap-5 rounded-3xl px-6 py-7">
        <div className="flex w-full items-start justify-between gap-3">
          <div className="flex flex-col items-center gap-2">
            <PlayingCard card={null} faceDown size="sm" />
            <span className="text-tabular text-[0.6rem] font-medium uppercase tracking-wider text-faint">
              {game.cardsRemaining} left
            </span>
          </div>
          <div className="min-h-[56px] flex-1 pt-1">
            <StageHeadline game={game} />
          </div>
          <div className="w-[46px]" />
        </div>

        <div className="flex items-center justify-center gap-6 py-3">
          <AnimatePresence mode="popLayout">
            {primaryCard ? (
              <motion.div
                key={`primary-${primaryCard.id}`}
                initial={{ opacity: 0, x: -60, rotate: -8 }}
                animate={{ opacity: 1, x: 0, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ type: "spring", stiffness: 260, damping: 22 }}
              >
                <PlayingCard
                  card={primaryCard}
                  size="lg"
                  tone={primaryTone}
                  flip
                  label={bustCard ? "to beat" : undefined}
                />
              </motion.div>
            ) : (
              <PlayingCard key="empty" card={null} faceDown size="lg" />
            )}
          </AnimatePresence>

          <AnimatePresence>
            {bustCard ? (
              <motion.div
                key={`bust-${bustCard.id}`}
                initial={{ opacity: 0, x: 60, rotate: 10 }}
                animate={{ opacity: 1, x: 0, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ type: "spring", stiffness: 240, damping: 20 }}
              >
                <PlayingCard card={bustCard} size="lg" tone="loss" flip label="drawn" />
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>

        <div className="min-h-[44px] w-full">
          {state.phase === "shield-window" && state.pendingCard && state.currentCard ? (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-tabular text-center text-xs font-medium text-loss-bright"
            >
              {rankLabel(state.pendingCard.rank)} fails to beat{" "}
              {rankLabel(state.currentCard.rank)} — reject it or accept the loss
            </motion.p>
          ) : (
            <SideBetBanner game={game} />
          )}
        </div>
      </div>
    </div>
  );
}
