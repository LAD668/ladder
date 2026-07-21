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
    <div className="panel panel-brass flex h-full flex-col rounded-3xl p-5">
      <h2 className="font-display text-base font-700 text-cream">Session</h2>

      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <div className="felt-inset rounded-2xl px-3.5 py-3">
          <div className="text-tabular text-[0.65rem] font-medium uppercase tracking-wider text-faint">
            Bankroll
          </div>
          <div className="text-tabular mt-0.5 text-2xl font-700 text-brass-bright">
            {formatChips(bankroll)}
          </div>
        </div>
        <div className="felt-inset rounded-2xl px-3.5 py-3">
          <div className="text-tabular text-[0.65rem] font-medium uppercase tracking-wider text-faint">
            Net
          </div>
          <div
            className="text-tabular mt-0.5 text-2xl font-700"
            style={{ color: netColor(sessionNet) }}
          >
            {sessionNet > 0 ? "+" : sessionNet < 0 ? "-" : ""}
            {formatChips(Math.abs(sessionNet))}
          </div>
        </div>
      </div>

      <div className="text-tabular mt-3 flex justify-between px-1 text-xs text-faint">
        <span>
          <span className="font-medium text-win">{wins}W</span>
          <span className="mx-1">·</span>
          <span className="font-medium text-loss-bright">{losses}L</span>
        </span>
        <span>{history.length} rounds</span>
      </div>

      <div className="scroll-slim mt-3 flex-1 space-y-2 overflow-y-auto pr-1">
        <AnimatePresence initial={false}>
          {history.length === 0 ? (
            <p className="pt-8 text-center text-sm text-faint">No rounds played yet.</p>
          ) : (
            history.map((entry) => (
              <motion.div
                key={entry.round}
                layout
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-2.5 rounded-xl border border-[var(--color-line)] bg-[rgba(15,23,42,0.4)] px-3 py-2"
              >
                <span
                  className="text-tabular flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[0.65rem] font-bold"
                  style={{
                    background:
                      entry.status === "won"
                        ? "rgba(52,211,153,0.15)"
                        : "rgba(248,113,113,0.15)",
                    color:
                      entry.status === "won"
                        ? "var(--color-win)"
                        : "var(--color-loss-bright)",
                  }}
                >
                  {entry.status === "won" ? "W" : "L"}
                </span>
                <div className="flex-1 leading-tight">
                  <div className="text-tabular text-xs font-medium text-cream">
                    {entry.status === "won"
                      ? `Cashed ×${entry.multiplier} · Rung ${entry.rungReached}`
                      : entry.rungReached === 0
                        ? "Busted on first step"
                        : `Busted · Rung ${entry.rungReached}`}
                  </div>
                  <div className="text-tabular text-[0.65rem] text-faint">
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
