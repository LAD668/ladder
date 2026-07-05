"use client";

import { ReactNode } from "react";
import { motion } from "framer-motion";
import { LadderGame, DECISION_SECONDS } from "@/hooks/useLadderGame";

type Variant = "primary" | "outline" | "danger" | "success" | "shield";

interface ActionButtonProps {
  label: string;
  sub?: string;
  onClick: () => void;
  disabled?: boolean;
  reason?: string | null;
  variant?: Variant;
  flex?: boolean;
}

const VARIANT_STYLE: Record<Variant, { bg: string; color: string; shadow: string }> = {
  primary: {
    bg: "linear-gradient(175deg, var(--color-brass-bright), var(--color-brass) 55%, var(--color-brass-dim))",
    color: "#1a1206",
    shadow: "0 10px 26px -12px rgba(200,162,74,0.8)",
  },
  success: {
    bg: "linear-gradient(175deg, #8fd0a1, #5fa878 60%, #3c7554)",
    color: "#0a1a10",
    shadow: "0 10px 26px -12px rgba(121,185,140,0.7)",
  },
  danger: {
    bg: "linear-gradient(175deg, #d8584a, #b23b30 60%, #7c261e)",
    color: "#fbeee6",
    shadow: "0 10px 26px -12px rgba(193,74,60,0.7)",
  },
  shield: {
    bg: "linear-gradient(175deg, #6fb0c9, #3f7f9c 60%, #295768)",
    color: "#05161d",
    shadow: "0 10px 26px -12px rgba(90,160,190,0.7)",
  },
  outline: {
    bg: "rgba(255,255,255,0.03)",
    color: "var(--color-cream)",
    shadow: "inset 0 0 0 1px var(--color-line)",
  },
};

function ActionButton({
  label,
  sub,
  onClick,
  disabled,
  reason,
  variant = "primary",
  flex = true,
}: ActionButtonProps) {
  const style = VARIANT_STYLE[variant];
  return (
    <div className={`group relative ${flex ? "flex-1" : ""}`}>
      <motion.button
        type="button"
        onClick={onClick}
        disabled={disabled}
        whileHover={!disabled ? { scale: 1.02 } : undefined}
        whileTap={!disabled ? { scale: 0.97 } : undefined}
        className="font-display relative flex w-full flex-col items-center justify-center rounded-xl px-4 py-3 uppercase tracking-[0.2em] transition-all disabled:cursor-not-allowed"
        style={{
          color: disabled ? "var(--color-faint)" : style.color,
          background: disabled ? "rgba(255,255,255,0.03)" : style.bg,
          boxShadow: disabled ? "inset 0 0 0 1px var(--color-line)" : style.shadow,
        }}
      >
        <span className="text-sm font-700">{label}</span>
        {sub ? (
          <span className="text-tabular mt-0.5 text-[0.62rem] tracking-widest opacity-80">
            {sub}
          </span>
        ) : null}
      </motion.button>
      {disabled && reason ? (
        <span className="pointer-events-none absolute -top-2 left-1/2 z-20 w-max max-w-[220px] -translate-x-1/2 -translate-y-full rounded-lg border border-[var(--color-line)] bg-[var(--color-surface-raised)] px-3 py-2 text-center text-[0.65rem] leading-snug text-muted opacity-0 shadow-xl transition-opacity duration-150 group-hover:opacity-100">
          {reason}
        </span>
      ) : null}
    </div>
  );
}

function DecisionTimer({ fraction }: { fraction: number }) {
  const size = 60;
  const stroke = 5;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const seconds = Math.ceil(fraction * DECISION_SECONDS);
  const color =
    fraction > 0.5
      ? "var(--color-win)"
      : fraction > 0.25
        ? "var(--color-brass)"
        : "var(--color-loss-bright)";
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={circ * (1 - fraction)}
          style={{ transition: "stroke-dashoffset 60ms linear, stroke 200ms" }}
        />
      </svg>
      <span
        className="text-tabular absolute inset-0 flex items-center justify-center text-lg font-semibold"
        style={{ color }}
      >
        {seconds}
      </span>
    </div>
  );
}

function DockShell({ children }: { children: ReactNode }) {
  return (
    <div className="panel panel-brass rounded-2xl p-4">
      <div className="flex items-stretch gap-3">{children}</div>
    </div>
  );
}

export function ActionDock({ game }: { game: LadderGame }) {
  const { state } = game;

  if (state.phase === "mulligan-window") {
    return (
      <DockShell>
        <ActionButton
          label="Mulligan"
          sub={`cost ${game.mulliganCostValue}`}
          variant="outline"
          onClick={game.useMulligan}
          disabled={!game.canMulligan}
          reason={game.mulliganReason}
        />
        <ActionButton
          label="Begin Climb"
          sub="Rung 1 · mandatory · ×2"
          variant="primary"
          onClick={game.beginClimb}
        />
      </DockShell>
    );
  }

  if (state.phase === "climbing") {
    return (
      <DockShell>
        {game.timerActive ? <DecisionTimer fraction={game.timeFraction} /> : null}
        <ActionButton
          label="Cash Out"
          sub={`collect ${game.potentialPayout}`}
          variant="success"
          onClick={game.cashOut}
          disabled={!game.canCashOut}
        />
        <ActionButton
          label="Climb"
          sub={`to ×${game.nextMultiplier} · ${game.nextPotentialPayout}`}
          variant="primary"
          onClick={game.climb}
          disabled={!game.canClimb}
        />
        <ActionButton
          label="Shield"
          sub="on a bust only"
          variant="shield"
          onClick={game.useShield}
          disabled
          reason={game.shieldReason}
          flex={false}
        />
      </DockShell>
    );
  }

  if (state.phase === "shield-window") {
    return (
      <DockShell>
        <ActionButton
          label="Reject & Redraw"
          sub={`shield cost ${game.shieldCostValue}`}
          variant="shield"
          onClick={game.useShield}
          disabled={!game.canShield}
          reason={game.shieldReason}
        />
        <ActionButton
          label="Accept Loss"
          sub="forfeit the round"
          variant="danger"
          onClick={game.acceptLoss}
        />
      </DockShell>
    );
  }

  if (state.phase === "resolved") {
    return (
      <DockShell>
        <ActionButton
          label="Next Round"
          sub={game.reshuffleWarning ? "reshuffle imminent" : "deal again"}
          variant="primary"
          onClick={game.nextRound}
        />
        <ActionButton
          label="New Shoe"
          sub="reset session"
          variant="outline"
          onClick={game.resetShoe}
          flex={false}
        />
      </DockShell>
    );
  }

  return (
    <div className="panel rounded-2xl p-4 text-center">
      <p className="text-tabular text-xs uppercase tracking-[0.25em] text-faint">
        Build your bet, then deal the starting card
      </p>
    </div>
  );
}
