"use client";
import { AnimatePresence, motion } from "framer-motion";
import { TrendingDown, TrendingUp } from "lucide-react";
import Link from "next/link";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { PageHeader } from "@/components/ui/PageHeader";
import { Sparkline } from "@/components/ui/Sparkline";
import { spring } from "@/lib/motion";
import { positionValue, useStore, type Position } from "@/lib/store";
import { cn, formatSignedPct, formatSignedUsd, formatUsd, toCents } from "@/lib/utils";

export default function PortfolioPage() {
  const positions = useStore((s) => s.positions);
  const totals = positions.reduce(
    (acc, p) => {
      const v = positionValue(p);
      return { cost: acc.cost + p.amount, value: acc.value + v.value };
    },
    { cost: 0, value: 0 },
  );
  const pnl = totals.value - totals.cost;

  return (
    <>
      <PageHeader title="Portfolio" subtitle="Marked to the live midpoint" />
      <main id="main" className="mx-auto max-w-[480px] px-4 pt-4 pb-32">
        {positions.length > 0 && (
          <section aria-label="Summary" className="mb-4 grid grid-cols-2 gap-4 rounded-card border border-line bg-surface p-4">
            <div>
              <p className="text-xs text-fg-3">Value</p>
              <AnimatedNumber value={totals.value} format={formatUsd} className="text-2xl font-bold text-fg" />
            </div>
            <div>
              <p className="text-xs text-fg-3">Unrealized P&amp;L</p>
              <p className={cn("flex items-center gap-1 text-2xl font-bold", pnl >= 0 ? "text-up" : "text-down")}>
                <Trend value={pnl} size={18} />
                <AnimatedNumber value={pnl} format={formatSignedUsd} />
              </p>
            </div>
          </section>
        )}

        <ul className="grid gap-3">
          <AnimatePresence initial={false} mode="popLayout">
            {positions.map((p) => (
              <PositionCard key={p.id} position={p} />
            ))}
          </AnimatePresence>
        </ul>

        {positions.length === 0 && (
          <div className="py-20 text-center">
            <p className="text-base font-semibold text-fg-2">No open positions</p>
            <p className="mt-1 text-sm text-fg-3">Buy a side on a live game and it shows up here.</p>
            <Link
              href="/"
              className="mt-5 inline-flex h-10 items-center rounded-chip bg-accent px-4 text-sm font-semibold text-accent-ink"
            >
              Browse markets
            </Link>
          </div>
        )}
      </main>
    </>
  );
}

function PositionCard({ position: p }: { position: Position }) {
  const { now, value, pnl, pnlPct } = positionValue(p);
  const up = pnl >= 0;

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: -10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={spring.gentle}
      className="rounded-card border border-line bg-surface p-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[15px] font-semibold text-fg">{p.label}</p>
          <p className="truncate text-xs text-fg-3">{p.binary ? "Yes/No market" : `to win · ${p.title}`}</p>
        </div>
        <div className="shrink-0 text-right">
          <p className={cn("flex items-center justify-end gap-1 text-base font-bold", up ? "text-up" : "text-down")}>
            <Trend value={pnl} size={14} />
            <AnimatedNumber value={pnl} format={formatSignedUsd} />
          </p>
          <p className={cn("text-xs font-semibold tabular-nums", up ? "text-up" : "text-down")}>{formatSignedPct(pnlPct)}</p>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between gap-3 border-t border-line pt-3">
        <p className="text-xs text-fg-3 tabular-nums">
          {formatUsd(p.amount)} · {p.shares.toFixed(1)} sh @ {toCents(p.entryPrice)}¢ → <span className="text-fg-2">{toCents(now)}¢</span>
          <span className="sr-only">, current value {formatUsd(value)}</span>
        </p>
        <Sparkline values={p.trail} width={64} height={22} tone={up ? "up" : "down"} />
      </div>
    </motion.li>
  );
}

function Trend({ value, size }: { value: number; size: number }) {
  if (Math.abs(value) < 0.005) return null;
  return value > 0 ? (
    <TrendingUp size={size} aria-label="up" strokeWidth={2.5} />
  ) : (
    <TrendingDown size={size} aria-label="down" strokeWidth={2.5} />
  );
}
