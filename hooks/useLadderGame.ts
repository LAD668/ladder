"use client";

import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import {
  createInitialState,
  gameReducer,
  GameState,
  BetTarget,
} from "@/lib/gameMachine";
import { drawOdds, remainingByRank } from "@/lib/probability";
import {
  MAX_RUNG,
  mulliganCost,
  multiplierForRung,
  RESHUFFLE_THRESHOLD,
  RESHUFFLE_WARNING,
  shieldCost,
} from "@/lib/payouts";

export const DECISION_SECONDS = 15;
const DECISION_MS = DECISION_SECONDS * 1000;

export interface LadderGame {
  state: GameState;
  odds: ReturnType<typeof drawOdds>;
  rankCounts: ReturnType<typeof remainingByRank>;
  currentMultiplier: number;
  nextMultiplier: number;
  potentialPayout: number;
  nextPotentialPayout: number;
  mulliganCostValue: number;
  shieldCostValue: number;
  canDeal: boolean;
  canMulligan: boolean;
  mulliganReason: string | null;
  canShield: boolean;
  shieldReason: string | null;
  canCashOut: boolean;
  canClimb: boolean;
  reshuffleWarning: boolean;
  cardsRemaining: number;
  timerActive: boolean;
  timeRemainingMs: number;
  timeFraction: number;
  addChip: (target: BetTarget, value: number) => void;
  clearBets: () => void;
  deal: () => void;
  useMulligan: () => void;
  beginClimb: () => void;
  climb: () => void;
  cashOut: () => void;
  useShield: () => void;
  acceptLoss: () => void;
  nextRound: () => void;
  resetShoe: () => void;
}

export function useLadderGame(): LadderGame {
  const [state, dispatch] = useReducer(gameReducer, undefined, createInitialState);

  const timerActive = state.phase === "climbing" && state.currentRung < MAX_RUNG;
  const decisionKey = `${state.phase}:${state.currentRung}:${state.eventId}`;

  const [deadline, setDeadline] = useState<number | null>(null);
  const [timeRemainingMs, setTimeRemainingMs] = useState(DECISION_MS);
  const dispatchRef = useRef(dispatch);
  dispatchRef.current = dispatch;

  useEffect(() => {
    if (timerActive) {
      setDeadline(Date.now() + DECISION_MS);
      setTimeRemainingMs(DECISION_MS);
    } else {
      setDeadline(null);
      setTimeRemainingMs(DECISION_MS);
    }
  }, [decisionKey, timerActive]);

  useEffect(() => {
    if (deadline == null) return;
    const interval = setInterval(() => {
      const left = deadline - Date.now();
      if (left <= 0) {
        setTimeRemainingMs(0);
        clearInterval(interval);
        dispatchRef.current({ type: "CASH_OUT" });
      } else {
        setTimeRemainingMs(left);
      }
    }, 60);
    return () => clearInterval(interval);
  }, [deadline]);

  const odds = useMemo(
    () => drawOdds(state.currentCard, state.deck),
    [state.currentCard, state.deck],
  );
  const rankCounts = useMemo(() => remainingByRank(state.deck), [state.deck]);

  const currentMultiplier = multiplierForRung(state.currentRung);
  const nextMultiplier = multiplierForRung(Math.min(state.currentRung + 1, MAX_RUNG));
  const potentialPayout = Math.round(state.ante * currentMultiplier);
  const nextPotentialPayout = Math.round(state.ante * nextMultiplier);
  const mulliganCostValue = mulliganCost(state.ante);
  const shieldCostValue = shieldCost(state.ante, state.currentRung);

  const canDeal =
    state.phase === "betting" &&
    state.ante > 0 &&
    state.ante + state.mulliganBet + state.aceStartBet <= state.bankroll;

  let canMulligan = false;
  let mulliganReason: string | null = null;
  if (state.phase !== "mulligan-window") {
    mulliganReason = "Only available before the first climb.";
  } else if (state.mulliganUsed) {
    mulliganReason = "Mulligan already used this round.";
  } else if (mulliganCostValue > state.bankroll) {
    mulliganReason = "Not enough chips to cover the cost.";
  } else {
    canMulligan = true;
  }

  let canShield = false;
  let shieldReason: string | null = null;
  if (state.phase !== "shield-window") {
    shieldReason = "Only available on a losing draw at Rungs 2 to 4.";
  } else if (state.shieldUsed) {
    shieldReason = "Rejection Shield already used this round.";
  } else if (shieldCostValue > state.bankroll) {
    shieldReason = "Not enough chips to cover the cost.";
  } else {
    canShield = true;
  }

  const canCashOut = state.phase === "climbing" && state.currentRung >= 1;
  const canClimb = state.phase === "climbing" && state.currentRung < MAX_RUNG;

  const cardsRemaining = state.deck.length;
  const reshuffleWarning =
    cardsRemaining <= RESHUFFLE_WARNING && cardsRemaining >= RESHUFFLE_THRESHOLD;

  const addChip = useCallback(
    (target: BetTarget, value: number) => dispatch({ type: "ADD_CHIP", target, value }),
    [],
  );
  const clearBets = useCallback(() => dispatch({ type: "CLEAR_BETS" }), []);
  const deal = useCallback(() => dispatch({ type: "DEAL" }), []);
  const useMulligan = useCallback(() => dispatch({ type: "USE_MULLIGAN" }), []);
  const beginClimb = useCallback(() => dispatch({ type: "BEGIN_CLIMB" }), []);
  const climb = useCallback(() => dispatch({ type: "CLIMB" }), []);
  const cashOut = useCallback(() => dispatch({ type: "CASH_OUT" }), []);
  const useShield = useCallback(() => dispatch({ type: "USE_SHIELD" }), []);
  const acceptLoss = useCallback(() => dispatch({ type: "ACCEPT_LOSS" }), []);
  const nextRound = useCallback(() => dispatch({ type: "NEXT_ROUND" }), []);
  const resetShoe = useCallback(() => dispatch({ type: "RESET_SHOE" }), []);

  return {
    state,
    odds,
    rankCounts,
    currentMultiplier,
    nextMultiplier,
    potentialPayout,
    nextPotentialPayout,
    mulliganCostValue,
    shieldCostValue,
    canDeal,
    canMulligan,
    mulliganReason,
    canShield,
    shieldReason,
    canCashOut,
    canClimb,
    reshuffleWarning,
    cardsRemaining,
    timerActive,
    timeRemainingMs,
    timeFraction: Math.max(0, Math.min(1, timeRemainingMs / DECISION_MS)),
    addChip,
    clearBets,
    deal,
    useMulligan,
    beginClimb,
    climb,
    cashOut,
    useShield,
    acceptLoss,
    nextRound,
    resetShoe,
  };
}
