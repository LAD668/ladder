"use client";

import { useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLadderGame } from "@/hooks/useLadderGame";
import { STARTING_BANKROLL } from "@/lib/gameMachine";
import { GameTable } from "./GameTable";
import { BettingPanel } from "./BettingPanel";
import { ActionDock } from "./ActionDock";
import { MultiplierLadder } from "./MultiplierLadder";
import { DiscardTray } from "./DiscardTray";
import { SessionTracker } from "./SessionTracker";

function StatPill({
  label,
  value,
  accent,
  warn,
}: {
  label: string;
  value: string | number;
  accent?: boolean;
  warn?: boolean;
}) {
  return (
    <div
      className={`stat-pill rounded-2xl px-4 py-2.5 text-center ${
        warn ? "border-[var(--color-loss)]/40 bg-[rgba(248,113,113,0.08)]" : ""
      }`}
    >
      <div className="text-tabular text-[0.6rem] font-medium uppercase tracking-[0.2em] text-faint">
        {label}
      </div>
      <div
        className={`text-tabular mt-0.5 text-lg font-semibold ${
          accent ? "text-brass-bright" : warn ? "text-loss-bright" : "text-cream"
        }`}
      >
        {value}
      </div>
    </div>
  );
}

export function LadderApp() {
  const game = useLadderGame();
  const { state } = game;

  const sessionNet = state.bankroll - STARTING_BANKROLL;
  const { wins, losses } = useMemo(() => {
    let w = 0;
    let l = 0;
    for (const entry of state.history) {
      if (entry.status === "won") w += 1;
      else l += 1;
    }
    return { wins: w, losses: l };
  }, [state.history]);

  const roundActive =
    state.phase === "mulligan-window" ||
    state.phase === "climbing" ||
    state.phase === "shield-window";

  return (
    <main className="relative z-10 mx-auto min-h-screen w-full max-w-[1500px] px-4 py-6 sm:px-6 lg:px-8">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div
            className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--color-line)] bg-[rgba(56,189,248,0.08)]"
            style={{ boxShadow: "0 0 24px -8px rgba(56,189,248,0.4)" }}
          >
            <span className="font-display text-xl font-800 brass-text">L</span>
          </div>
          <div>
            <h1 className="font-display text-3xl font-800 leading-none tracking-tight text-cream sm:text-4xl">
              LAD<span className="brass-text">D</span>ER
            </h1>
            <p className="mt-1 text-sm text-muted">
              Push your luck · climb or cash out
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <StatPill label="Round" value={state.roundNumber} />
          <StatPill label="Shoe" value={game.cardsRemaining} accent />
          <AnimatePresence>
            {game.reshuffleWarning ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
              >
                <StatPill label="Reshuffle" value="soon" warn />
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="order-2 lg:order-1 lg:col-span-3">
          <MultiplierLadder currentRung={state.currentRung} active={roundActive} />
        </section>

        <section className="order-1 flex flex-col gap-5 lg:order-2 lg:col-span-6">
          <GameTable game={game} />
          {state.phase === "betting" ? (
            <BettingPanel
              ante={state.ante}
              mulliganBet={state.mulliganBet}
              aceStartBet={state.aceStartBet}
              bankroll={state.bankroll}
              canDeal={game.canDeal}
              onAddChip={game.addChip}
              onClear={game.clearBets}
              onDeal={game.deal}
            />
          ) : (
            <ActionDock game={game} />
          )}
        </section>

        <section className="order-3 lg:col-span-3">
          <SessionTracker
            bankroll={state.bankroll}
            sessionNet={sessionNet}
            history={state.history}
            wins={wins}
            losses={losses}
          />
        </section>
      </div>

      <div className="mt-5">
        <DiscardTray
          rankCounts={game.rankCounts}
          discard={state.discard}
          currentCard={state.currentCard}
        />
      </div>

      <footer className="mt-8 pb-6 text-center text-xs text-faint">
        In-memory demo · single shoe · reshuffles under 16 cards
      </footer>
    </main>
  );
}
