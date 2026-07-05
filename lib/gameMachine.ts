import { Card, createShuffledDeck, shuffle } from "./deck";
import {
  MulliganResolution,
  MAX_RUNG,
  mulliganCost,
  multiplierForRung,
  resolveMulliganSideBet,
  RESHUFFLE_THRESHOLD,
  shieldCost,
} from "./payouts";

export const STARTING_BANKROLL = 2500;

export type GamePhase =
  | "betting"
  | "mulligan-window"
  | "climbing"
  | "shield-window"
  | "resolved";

export type GameEvent =
  | "deal"
  | "mulligan"
  | "climb-win"
  | "climb-lose"
  | "pending-loss"
  | "shield-win"
  | "shield-lose"
  | "cashout"
  | "reshuffle";

export type RoundStatus = "won" | "lost";

export interface RoundResolution {
  status: RoundStatus;
  rungReached: number;
  multiplier: number;
  payout: number;
  net: number;
  shieldUsed: boolean;
  mulliganUsed: boolean;
  bustCard: Card | null;
  rungCard: Card | null;
}

export interface SideBetSummary extends MulliganResolution {
  startRank: number;
  mulliganBet: number;
  aceStartBet: number;
}

export interface HistoryEntry {
  round: number;
  status: RoundStatus;
  rungReached: number;
  multiplier: number;
  net: number;
  shieldUsed: boolean;
  mulliganUsed: boolean;
}

export interface GameState {
  phase: GamePhase;
  deck: Card[];
  discard: Card[];
  currentCard: Card | null;
  lastDrawn: Card | null;
  pendingCard: Card | null;
  currentRung: number;
  bankroll: number;
  preRoundBankroll: number;
  roundNumber: number;
  ante: number;
  mulliganBet: number;
  aceStartBet: number;
  mulliganUsed: boolean;
  shieldUsed: boolean;
  mulliganSpent: number;
  shieldSpent: number;
  sideBet: SideBetSummary | null;
  resolution: RoundResolution | null;
  history: HistoryEntry[];
  lastEvent: GameEvent | null;
  eventId: number;
  didReshuffle: boolean;
}

export type BetTarget = "ante" | "mulligan" | "ace";

export type GameAction =
  | { type: "ADD_CHIP"; target: BetTarget; value: number }
  | { type: "CLEAR_BETS" }
  | { type: "DEAL" }
  | { type: "USE_MULLIGAN" }
  | { type: "BEGIN_CLIMB" }
  | { type: "CLIMB" }
  | { type: "CASH_OUT" }
  | { type: "USE_SHIELD" }
  | { type: "ACCEPT_LOSS" }
  | { type: "NEXT_ROUND" }
  | { type: "RESET_SHOE" };

export function createInitialState(): GameState {
  return {
    phase: "betting",
    deck: createShuffledDeck(),
    discard: [],
    currentCard: null,
    lastDrawn: null,
    pendingCard: null,
    currentRung: 0,
    bankroll: STARTING_BANKROLL,
    preRoundBankroll: STARTING_BANKROLL,
    roundNumber: 1,
    ante: 0,
    mulliganBet: 0,
    aceStartBet: 0,
    mulliganUsed: false,
    shieldUsed: false,
    mulliganSpent: 0,
    shieldSpent: 0,
    sideBet: null,
    resolution: null,
    history: [],
    lastEvent: null,
    eventId: 0,
    didReshuffle: false,
  };
}

function totalStake(state: GameState): number {
  return state.ante + state.mulliganBet + state.aceStartBet;
}

function finalizeWin(state: GameState, bustCard: Card | null): GameState {
  const multiplier = multiplierForRung(state.currentRung);
  const payout = Math.round(state.ante * multiplier);
  const bankroll = state.bankroll + payout;
  const resolution: RoundResolution = {
    status: "won",
    rungReached: state.currentRung,
    multiplier,
    payout,
    net: bankroll - state.preRoundBankroll,
    shieldUsed: state.shieldUsed,
    mulliganUsed: state.mulliganUsed,
    bustCard,
    rungCard: state.currentCard,
  };
  return {
    ...state,
    bankroll,
    phase: "resolved",
    resolution,
    history: [
      {
        round: state.roundNumber,
        status: "won",
        rungReached: state.currentRung,
        multiplier,
        net: resolution.net,
        shieldUsed: state.shieldUsed,
        mulliganUsed: state.mulliganUsed,
      },
      ...state.history,
    ],
  };
}

function finalizeLoss(state: GameState, bustCard: Card): GameState {
  const resolution: RoundResolution = {
    status: "lost",
    rungReached: state.currentRung,
    multiplier: multiplierForRung(state.currentRung),
    payout: 0,
    net: state.bankroll - state.preRoundBankroll,
    shieldUsed: state.shieldUsed,
    mulliganUsed: state.mulliganUsed,
    bustCard,
    rungCard: state.currentCard,
  };
  return {
    ...state,
    phase: "resolved",
    resolution,
    history: [
      {
        round: state.roundNumber,
        status: "lost",
        rungReached: state.currentRung,
        multiplier: multiplierForRung(state.currentRung),
        net: resolution.net,
        shieldUsed: state.shieldUsed,
        mulliganUsed: state.mulliganUsed,
      },
      ...state.history,
    ],
  };
}

function bumpEvent(state: GameState, event: GameEvent): GameState {
  return { ...state, lastEvent: event, eventId: state.eventId + 1 };
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "ADD_CHIP": {
      if (state.phase !== "betting") return state;
      if (totalStake(state) + action.value > state.bankroll) return state;
      if (action.target === "ante") {
        return { ...state, ante: state.ante + action.value };
      }
      if (action.target === "mulligan") {
        return { ...state, mulliganBet: state.mulliganBet + action.value };
      }
      return { ...state, aceStartBet: state.aceStartBet + action.value };
    }

    case "CLEAR_BETS": {
      if (state.phase !== "betting") return state;
      return { ...state, ante: 0, mulliganBet: 0, aceStartBet: 0 };
    }

    case "DEAL": {
      if (state.phase !== "betting") return state;
      if (state.ante <= 0) return state;
      if (totalStake(state) > state.bankroll) return state;

      const deck = [...state.deck];
      const start = deck.pop();
      if (!start) return state;

      const stake = totalStake(state);
      let bankroll = state.bankroll - stake;
      const preRoundBankroll = state.bankroll;

      let sideBet: SideBetSummary | null = null;
      if (state.mulliganBet > 0 || state.aceStartBet > 0) {
        const resolution = resolveMulliganSideBet(
          start,
          state.mulliganBet,
          state.aceStartBet,
        );
        bankroll += resolution.sideReturn + resolution.aceReturn;
        sideBet = {
          ...resolution,
          startRank: start.rank,
          mulliganBet: state.mulliganBet,
          aceStartBet: state.aceStartBet,
        };
      }

      return bumpEvent(
        {
          ...state,
          deck,
          currentCard: start,
          lastDrawn: start,
          currentRung: 0,
          bankroll,
          preRoundBankroll,
          sideBet,
          phase: "mulligan-window",
        },
        "deal",
      );
    }

    case "USE_MULLIGAN": {
      if (state.phase !== "mulligan-window") return state;
      if (state.mulliganUsed || !state.currentCard) return state;
      const cost = mulliganCost(state.ante);
      if (cost > state.bankroll) return state;

      const deck = [...state.deck];
      const replacement = deck.pop();
      if (!replacement) return state;

      const discard = [...state.discard, state.currentCard];

      return bumpEvent(
        {
          ...state,
          deck,
          discard,
          currentCard: replacement,
          lastDrawn: replacement,
          mulliganUsed: true,
          mulliganSpent: state.mulliganSpent + cost,
          bankroll: state.bankroll - cost,
        },
        "mulligan",
      );
    }

    case "BEGIN_CLIMB": {
      if (state.phase !== "mulligan-window" || !state.currentCard) return state;
      const deck = [...state.deck];
      const drawn = deck.pop();
      if (!drawn) return state;

      if (drawn.rank > state.currentCard.rank) {
        const discard = [...state.discard, state.currentCard];
        return bumpEvent(
          {
            ...state,
            deck,
            discard,
            currentCard: drawn,
            lastDrawn: drawn,
            currentRung: 1,
            phase: "climbing",
          },
          "climb-win",
        );
      }

      const discard = [...state.discard, drawn];
      return bumpEvent(
        finalizeLoss({ ...state, deck, discard, lastDrawn: drawn }, drawn),
        "climb-lose",
      );
    }

    case "CLIMB": {
      if (state.phase !== "climbing" || !state.currentCard) return state;
      if (state.currentRung >= MAX_RUNG) return state;

      const deck = [...state.deck];
      const drawn = deck.pop();
      if (!drawn) return state;

      if (drawn.rank > state.currentCard.rank) {
        const discard = [...state.discard, state.currentCard];
        const nextRung = state.currentRung + 1;
        const advanced: GameState = {
          ...state,
          deck,
          discard,
          currentCard: drawn,
          lastDrawn: drawn,
          currentRung: nextRung,
        };
        if (nextRung >= MAX_RUNG) {
          return bumpEvent(finalizeWin(advanced, null), "cashout");
        }
        return bumpEvent({ ...advanced, phase: "climbing" }, "climb-win");
      }

      const discard = [...state.discard, drawn];
      const shieldEligible =
        !state.shieldUsed && state.currentRung >= 2 && state.currentRung <= 4;

      if (shieldEligible) {
        return bumpEvent(
          {
            ...state,
            deck,
            discard,
            lastDrawn: drawn,
            pendingCard: drawn,
            phase: "shield-window",
          },
          "pending-loss",
        );
      }

      return bumpEvent(
        finalizeLoss({ ...state, deck, discard, lastDrawn: drawn }, drawn),
        "climb-lose",
      );
    }

    case "CASH_OUT": {
      if (state.phase !== "climbing" || state.currentRung < 1) return state;
      return bumpEvent(finalizeWin(state, null), "cashout");
    }

    case "USE_SHIELD": {
      if (state.phase !== "shield-window" || !state.currentCard) return state;
      if (state.shieldUsed) return state;
      const cost = shieldCost(state.ante, state.currentRung);
      if (cost > state.bankroll) return state;

      const deck = [...state.deck];
      const replacement = deck.pop();
      if (!replacement) return state;

      const shieldedState: GameState = {
        ...state,
        deck,
        shieldUsed: true,
        shieldSpent: state.shieldSpent + cost,
        bankroll: state.bankroll - cost,
        pendingCard: null,
        lastDrawn: replacement,
      };

      if (replacement.rank > state.currentCard.rank) {
        const discard = [...shieldedState.discard, state.currentCard];
        const nextRung = state.currentRung + 1;
        const advanced: GameState = {
          ...shieldedState,
          discard,
          currentCard: replacement,
          currentRung: nextRung,
        };
        if (nextRung >= MAX_RUNG) {
          return bumpEvent(finalizeWin(advanced, null), "cashout");
        }
        return bumpEvent({ ...advanced, phase: "climbing" }, "shield-win");
      }

      const discard = [...shieldedState.discard, replacement];
      return bumpEvent(
        finalizeLoss({ ...shieldedState, discard }, replacement),
        "shield-lose",
      );
    }

    case "ACCEPT_LOSS": {
      if (state.phase !== "shield-window" || !state.pendingCard) return state;
      return bumpEvent(
        finalizeLoss({ ...state, pendingCard: null }, state.pendingCard),
        "climb-lose",
      );
    }

    case "NEXT_ROUND": {
      if (state.phase !== "resolved") return state;

      let deck = [...state.deck];
      let discard = [...state.discard];
      if (state.currentCard) {
        discard = [...discard, state.currentCard];
      }

      let didReshuffle = false;
      if (deck.length < RESHUFFLE_THRESHOLD) {
        deck = shuffle([...deck, ...discard]);
        discard = [];
        didReshuffle = true;
      }

      return {
        ...state,
        deck,
        discard,
        currentCard: null,
        lastDrawn: null,
        pendingCard: null,
        currentRung: 0,
        ante: 0,
        mulliganBet: 0,
        aceStartBet: 0,
        mulliganUsed: false,
        shieldUsed: false,
        mulliganSpent: 0,
        shieldSpent: 0,
        sideBet: null,
        resolution: null,
        phase: "betting",
        roundNumber: state.roundNumber + 1,
        preRoundBankroll: state.bankroll,
        lastEvent: didReshuffle ? "reshuffle" : state.lastEvent,
        eventId: state.eventId + 1,
        didReshuffle,
      };
    }

    case "RESET_SHOE": {
      return createInitialState();
    }

    default:
      return state;
  }
}
