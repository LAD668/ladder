import { Card } from "./deck";

export const CHIP_DENOMINATIONS = [1, 5, 25, 100, 500] as const;
export type ChipValue = (typeof CHIP_DENOMINATIONS)[number];

export const RESHUFFLE_THRESHOLD = 16;
export const RESHUFFLE_WARNING = 22;

export interface Rung {
  level: number;
  multiplier: number;
  label: string;
}

export const RUNGS: Rung[] = [
  { level: 1, multiplier: 2, label: "First Step" },
  { level: 2, multiplier: 2.5, label: "Ascent" },
  { level: 3, multiplier: 5, label: "Heights" },
  { level: 4, multiplier: 12, label: "Summit" },
  { level: 5, multiplier: 30, label: "Apex" },
];

export const MAX_RUNG = 5;

export function multiplierForRung(level: number): number {
  if (level <= 0) return 0;
  const rung = RUNGS.find((r) => r.level === level);
  return rung ? rung.multiplier : 0;
}

export function roundUpToChip(amount: number): number {
  if (amount <= 0) return 0;
  const largest = CHIP_DENOMINATIONS[CHIP_DENOMINATIONS.length - 1];
  if (amount >= largest) {
    return Math.ceil(amount / largest) * largest;
  }
  for (const chip of CHIP_DENOMINATIONS) {
    if (amount <= chip) return chip;
  }
  return largest;
}

export function mulliganCost(ante: number): number {
  return Math.round(ante * 0.5);
}

export function shieldCost(ante: number, currentRung: number): number {
  const winnings = ante * multiplierForRung(currentRung);
  return roundUpToChip(winnings * 0.3);
}

export type MulliganResult = "win" | "push" | "lose";

export interface MulliganResolution {
  result: MulliganResult;
  ratioLabel: string;
  sideReturn: number;
  aceReturn: number;
  aceResult: MulliganResult | null;
}

export function resolveMulliganSideBet(
  startCard: Card,
  mulliganBet: number,
  aceStartBet: number,
): MulliganResolution {
  const rank = startCard.rank;

  let result: MulliganResult = "lose";
  let ratioLabel = "Lose";
  let multiple = 0;

  if (rank === 2) {
    result = "win";
    ratioLabel = "10 : 1";
    multiple = 11;
  } else if (rank === 3) {
    result = "win";
    ratioLabel = "8 : 1";
    multiple = 9;
  } else if (rank === 4) {
    result = "win";
    ratioLabel = "6 : 1";
    multiple = 7;
  } else if (rank >= 5 && rank <= 7) {
    result = "win";
    ratioLabel = "3 : 1";
    multiple = 4;
  } else if (rank >= 8 && rank <= 10) {
    result = "push";
    ratioLabel = "Push";
    multiple = 1;
  } else {
    result = "lose";
    ratioLabel = "Lose";
    multiple = 0;
  }

  const sideReturn = mulliganBet * multiple;

  let aceResult: MulliganResult | null = null;
  let aceReturn = 0;
  if (aceStartBet > 0) {
    if (rank === 14) {
      aceResult = "win";
      aceReturn = aceStartBet * 16;
    } else {
      aceResult = "lose";
      aceReturn = 0;
    }
  }

  return { result, ratioLabel, sideReturn, aceReturn, aceResult };
}
