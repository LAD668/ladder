"use client";

import { AnimatePresence, motion } from "framer-motion";
import { HistoryEntry } from "@/lib/gameMachine";

interface SessionTrackerProps {
  bankroll: number;
  sessionNet: number;
  history: HistoryEntry[];
  wins: number;
  losses: number;
}

function formatChips(value: number): string {
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function netColor(net: number) {
  if (net > 0) return "var(--color-win)";
  if (net < 0) return "var(--color-loss-bright)";
  return "var(--color-muted)";
}

export function SessionTracker({
  bankroll,
  sessionNet,
  history,
  wins,
  losses,
}: SessionTrackerProps) {
  return (
    <div className="panel panel-brass flex h-full flex-col rounded-2xl p-4">
      <h2 className="font-display text-sm font-700 uppercase tracking-[0.3em] text-cream">
        Session
      </h2>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <div className="felt-inset rounded-xl px-3 py-2.5">
          <div className="text-tabular text-[0.58rem] uppercase tracking-widest text-faint">
            Bankroll
          </div>
          <div className="text-tabular text-2xl font-semibold text-brass-bright">
            {formatChips(bankroll)}
          </div>
        </div>
        <div className="felt-inset rounded-xl px-3 py-2.5">
          <div className="text-tabular text-[0.58rem] uppercase tracking-widest text-faint">
            Net
          </div>
          <div
            className="text-tabular text-2xl font-semibold"
            style={{ color: netColor(sessionNet) }}
          >
            {sessionNet > 0 ? "+" : sessionNet < 0 ? "-" : ""}
            {formatChips(Math.abs(sessionNet))}
          </div>
        </div>
      </div>

      <div className="text-tabular mt-2 flex justify-between px-1 text-[0.62rem] uppercase tracking-widest text-faint">
        <span>
          <span className="text-win">{wins}W</span> · <span className="text-loss-bright">{losses}L</span>
        </span>
        <span>{history.length} rounds</span>
      </div>

      <div className="scroll-slim mt-2 flex-1 space-y-1.5 overflow-y-auto pr-1">
        <AnimatePresence initial={false}>
          {history.length === 0 ? (
            <p className="text-tabular pt-6 text-center text-[0.7rem] text-faint">
              No rounds played yet.
            </p>
          ) : (
            history.map((entry) => (
              <motion.div
                key={entry.round}
                layout
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-2 rounded-lg bg-black/25 px-2.5 py-1.5"
              >
                <span
                  className="text-tabular flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[0.6rem] font-semibold"
                  style={{
                    background:
                      entry.status === "won"
                        ? "rgba(121,185,140,0.18)"
                        : "rgba(193,74,60,0.18)",
                    color:
                      entry.status === "won"
                        ? "var(--color-win)"
                        : "var(--color-loss-bright)",
                  }}
                >
                  {entry.status === "won" ? "W" : "L"}
                </span>
                <div className="flex-1 leading-tight">
                  <div className="text-tabular text-[0.68rem] text-cream">
                    {entry.status === "won"
                      ? `Cashed ×${entry.multiplier} · Rung ${entry.rungReached}`
                      : entry.rungReached === 0
                        ? "Busted on first step"
                        : `Busted · Rung ${entry.rungReached}`}
                  </div>
                  <div className="text-tabular text-[0.56rem] uppercase tracking-widest text-faint">
                    #{entry.round}
                    {entry.mulliganUsed ? " · mull" : ""}
                    {entry.shieldUsed ? " · shield" : ""}
                  </div>
                </div>
                <span
                  className="text-tabular text-sm font-semibold"
                  style={{ color: netColor(entry.net) }}
                >
                  {entry.net > 0 ? "+" : ""}
                  {entry.net}
                </span>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
