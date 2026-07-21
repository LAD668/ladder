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

const VARIANT_STYLE: Record<Variant, { bg: string; color: string; shadow: string; border?: string }> = {
  primary: {
    bg: "linear-gradient(135deg, #fde68a 0%, #f0b429 50%, #d97706 100%)",
    color: "#1a1206",
    shadow: "0 12px 28px -10px rgba(240,180,41,0.55)",
  },
  success: {
    bg: "linear-gradient(135deg, #6ee7b7 0%, #34d399 50%, #059669 100%)",
    color: "#022c22",
    shadow: "0 12px 28px -10px rgba(52,211,153,0.45)",
  },
  danger: {
    bg: "linear-gradient(135deg, #fda4af 0%, #f87171 50%, #dc2626 100%)",
    color: "#450a0a",
    shadow: "0 12px 28px -10px rgba(248,113,113,0.45)",
  },
  shield: {
    bg: "linear-gradient(135deg, #7dd3fc 0%, #38bdf8 50%, #0284c7 100%)",
    color: "#082f49",
    shadow: "0 12px 28px -10px rgba(56,189,248,0.45)",
  },
  outline: {
    bg: "rgba(255,255,255,0.04)",
    color: "var(--color-cream)",
    shadow: "none",
    border: "1px solid var(--color-line-bright)",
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
        whileHover={!disabled ? { scale: 1.02, y: -1 } : undefined}
        whileTap={!disabled ? { scale: 0.98 } : undefined}
        className="font-display relative flex w-full flex-col items-center justify-center rounded-2xl px-4 py-3.5 transition-all disabled:cursor-not-allowed"
        style={{
          color: disabled ? "var(--color-faint)" : style.color,
          background: disabled ? "rgba(255,255,255,0.03)" : style.bg,
          boxShadow: disabled ? "inset 0 0 0 1px var(--color-line)" : style.shadow,
          border: disabled ? undefined : style.border,
        }}
      >
        <span className="text-sm font-700 tracking-wide">{label}</span>
        {sub ? (
          <span className="text-tabular mt-0.5 text-[0.65rem] tracking-wide opacity-80">
            {sub}
          </span>
        ) : null}
      </motion.button>
      {disabled && reason ? (
        <span className="pointer-events-none absolute -top-2 left-1/2 z-20 w-max max-w-[220px] -translate-x-1/2 -translate-y-full rounded-xl border border-[var(--color-line)] bg-[var(--color-surface-raised)] px-3 py-2 text-center text-[0.65rem] leading-snug text-muted opacity-0 shadow-xl backdrop-blur-md transition-opacity duration-150 group-hover:opacity-100">
          {reason}
        </span>
      ) : null}
    </div>
  );
}

function DecisionTimer({ fraction }: { fraction: number }) {
  const size = 64;
  const stroke = 4;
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
          stroke="rgba(255,255,255,0.06)"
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
    <div className="panel panel-brass rounded-3xl p-4">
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
    <div className="panel rounded-3xl p-5 text-center">
      <p className="text-sm text-muted">Build your bet, then deal the starting card</p>
    </div>
  );
}
