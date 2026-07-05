import { Card, RankValue, RANKS } from "./deck";

export interface RankCount {
  rank: RankValue;
  remaining: number;
}

export function remainingByRank(deck: Card[]): RankCount[] {
  const counts = new Map<RankValue, number>();
  for (const rank of RANKS) {
    counts.set(rank, 0);
  }
  for (const card of deck) {
    counts.set(card.rank, (counts.get(card.rank) ?? 0) + 1);
  }
  return RANKS.map((rank) => ({ rank, remaining: counts.get(rank) ?? 0 }));
}

export interface DrawOdds {
  higher: number;
  equalOrLower: number;
  higherCount: number;
  totalCount: number;
}

export function drawOdds(current: Card | null, deck: Card[]): DrawOdds {
  const total = deck.length;
  if (!current || total === 0) {
    return { higher: 0, equalOrLower: 0, higherCount: 0, totalCount: total };
  }
  const higherCount = deck.filter((card) => card.rank > current.rank).length;
  return {
    higher: higherCount / total,
    equalOrLower: (total - higherCount) / total,
    higherCount,
    totalCount: total,
  };
}

export function formatPercent(value: number, digits = 1): string {
  return `${(value * 100).toFixed(digits)}%`;
}
