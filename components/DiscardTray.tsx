"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Card, RANKS, RankValue, rankLabel } from "@/lib/deck";
import { RankCount } from "@/lib/probability";

interface DiscardTrayProps {
  rankCounts: RankCount[];
  discard: Card[];
  currentCard: Card | null;
}

type SortMode = "rank" | "remaining";

export function DiscardTray({ rankCounts, discard, currentCard }: DiscardTrayProps) {
  const [sort, setSort] = useState<SortMode>("rank");

  const playedByRank = useMemo(() => {
    const map = new Map<RankValue, number>();
    for (const rank of RANKS) map.set(rank, 0);
    for (const card of discard) map.set(card.rank, (map.get(card.rank) ?? 0) + 1);
    return map;
  }, [discard]);

  const tiles = useMemo(() => {
    const arr = [...rankCounts];
    if (sort === "remaining") {
      arr.sort((a, b) => b.remaining - a.remaining || b.rank - a.rank);
    } else {
      arr.sort((a, b) => a.rank - b.rank);
    }
    return arr;
  }, [rankCounts, sort]);

  const totalRemaining = rankCounts.reduce((sum, r) => sum + r.remaining, 0);
  const totalPlayed = discard.length;

  return (
    <div className="panel rounded-2xl p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-sm font-700 uppercase tracking-[0.3em] text-cream">
            Discard Tray
          </h2>
          <p className="text-tabular text-[0.65rem] uppercase tracking-widest text-faint">
            open shoe · live rank counts
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-tabular text-[0.6rem] uppercase tracking-widest text-faint">
              remaining
            </div>
            <div className="text-tabular text-lg font-semibold text-brass-bright">
              {totalRemaining}
            </div>
          </div>
          <div className="text-right">
            <div className="text-tabular text-[0.6rem] uppercase tracking-widest text-faint">
              played
            </div>
            <div className="text-tabular text-lg font-semibold text-muted">
              {totalPlayed}
            </div>
          </div>
          <div className="flex overflow-hidden rounded-full border border-[var(--color-line)]">
            {(["rank", "remaining"] as SortMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setSort(mode)}
                className="text-tabular px-3 py-1 text-[0.6rem] uppercase tracking-widest transition-colors"
                style={{
                  background:
                    sort === mode ? "rgba(200,162,74,0.22)" : "transparent",
                  color:
                    sort === mode
                      ? "var(--color-brass-bright)"
                      : "var(--color-faint)",
                }}
              >
                {mode === "rank" ? "By rank" : "By count"}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-2 sm:grid-cols-7 xl:grid-cols-[repeat(13,minmax(0,1fr))]">
        {tiles.map((tile) => {
          const played = playedByRank.get(tile.rank) ?? 0;
          const inPlay = currentCard?.rank === tile.rank ? 1 : 0;
          const isDepleted = tile.remaining === 0;
          return (
            <motion.div
              key={tile.rank}
              layout
              transition={{ type: "spring", stiffness: 320, damping: 30 }}
              className="felt-inset relative flex flex-col items-center rounded-lg px-1.5 pb-1.5 pt-2"
              style={{
                boxShadow: inPlay
                  ? "inset 0 0 0 1px rgba(236,210,140,0.6), inset 0 2px 20px rgba(0,0,0,0.5)"
                  : undefined,
                opacity: isDepleted ? 0.42 : 1,
              }}
            >
              <span
                className="text-tabular text-sm font-semibold leading-none"
                style={{
                  color: inPlay
                    ? "var(--color-brass-bright)"
                    : "var(--color-cream)",
                }}
              >
                {rankLabel(tile.rank)}
              </span>
              <span
                className="text-tabular mt-1 text-xl font-semibold leading-none"
                style={{
                  color: isDepleted
                    ? "var(--color-loss)"
                    : tile.remaining <= 1
                      ? "var(--color-loss-bright)"
                      : "var(--color-brass-bright)",
                }}
              >
                {tile.remaining}
              </span>
              <div className="mt-1.5 flex gap-[3px]">
                {Array.from({ length: 4 }).map((_, i) => {
                  let color = "rgba(236,210,140,0.16)";
                  if (i < played) color = "rgba(147,160,150,0.85)";
                  else if (i < played + inPlay) color = "var(--color-brass-bright)";
                  return (
                    <span
                      key={i}
                      className="h-1 w-1.5 rounded-full"
                      style={{ background: color }}
                    />
                  );
                })}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
