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
    <main className="relative z-10 mx-auto min-h-screen w-full max-w-[1500px] px-4 py-5 sm:px-6 lg:px-8">
      <header className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-900 leading-none tracking-[0.06em] text-cream sm:text-5xl">
            LAD<span className="brass-text">D</span>ER
          </h1>
          <p className="text-tabular mt-1 text-[0.68rem] uppercase tracking-[0.35em] text-faint">
            push your luck · climb or cash
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <div className="panel rounded-xl px-3 py-2 text-center">
            <div className="text-tabular text-[0.55rem] uppercase tracking-widest text-faint">
              Round
            </div>
            <div className="text-tabular text-lg font-semibold text-cream">
              {state.roundNumber}
            </div>
          </div>
          <div className="panel rounded-xl px-3 py-2 text-center">
            <div className="text-tabular text-[0.55rem] uppercase tracking-widest text-faint">
              Shoe
            </div>
            <div className="text-tabular text-lg font-semibold text-brass-bright">
              {game.cardsRemaining}
            </div>
          </div>
          <AnimatePresence>
            {game.reshuffleWarning ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="rounded-xl border border-[var(--color-loss)] bg-[rgba(193,74,60,0.12)] px-3 py-2 text-center"
              >
                <div className="text-tabular text-[0.55rem] uppercase tracking-widest text-loss-bright">
                  Reshuffle
                </div>
                <div className="text-tabular text-[0.7rem] font-semibold text-loss-bright">
                  imminent
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <section className="order-2 lg:order-1 lg:col-span-3">
          <MultiplierLadder currentRung={state.currentRung} active={roundActive} />
        </section>

        <section className="order-1 flex flex-col gap-4 lg:order-2 lg:col-span-6">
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

      <div className="mt-4">
        <DiscardTray
          rankCounts={game.rankCounts}
          discard={state.discard}
          currentCard={state.currentCard}
        />
      </div>

      <footer className="text-tabular mt-6 pb-4 text-center text-[0.6rem] uppercase tracking-[0.3em] text-faint">
        In-memory demo · single shoe · reshuffles under 16 cards
      </footer>
    </main>
  );
}
