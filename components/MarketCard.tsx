"use client";
import { motion } from "framer-motion";
import { memo } from "react";
import { usePriceTick, useReduceMotion } from "@/lib/hooks";
import { duration, ease, spring } from "@/lib/motion";
import type { MarketState } from "@/lib/store";
import { sideCents, type Side } from "@/lib/types";
import { cn, formatVolume } from "@/lib/utils";
import { LeaguePill, LiveDot } from "./ui/Badges";
import { PriceTicker } from "./ui/PriceTicker";
import { Sparkline } from "./ui/Sparkline";

type Props = { market: MarketState; index: number; onTrade: (marketId: string, side: Side) => void };

export const MarketCard = memo(function MarketCard({ market, index, onTrade }: Props) {
  const titleId = `market-${market.id}`;
  const [a, b] = market.outcomes;

  return (
    <motion.article
      aria-labelledby={titleId}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...spring.gentle, delay: Math.min(index, 6) * 0.04 }}
      className="rounded-card border border-line bg-surface p-4"
    >
      <div className="flex items-center gap-2 text-xs font-semibold">
        <LeaguePill>{market.league}</LeaguePill>
        <GameStatus market={market} />
        <span className="ml-auto text-fg-3">{formatVolume(market.volume24h)} vol</span>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        <h2 id={titleId} className="min-w-0 text-[15px] leading-snug font-semibold text-fg">
          {market.binary ? (
            market.title
          ) : (
            <>
              {a.label} <span className="font-normal text-fg-3">vs</span> {b.label}
            </>
          )}
        </h2>
        <Sparkline values={market.history} width={68} height={26} className="shrink-0" />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <TradeButton label={a.label} cents={sideCents(market.price, 0)} onClick={() => onTrade(market.id, 0)} />
        <TradeButton label={b.label} cents={sideCents(market.price, 1)} onClick={() => onTrade(market.id, 1)} />
      </div>
    </motion.article>
  );
});

function GameStatus({ market }: { market: MarketState }) {
  if (!market.live) {
    const t = market.startTime ? new Date(market.startTime) : null;
    return <span className="text-fg-3">{t ? t.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : "Upcoming"}</span>;
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-fg">
      <LiveDot />
      <span className="sr-only">Live,</span>
      <span className="font-mono tabular-nums">
        {[market.period, market.elapsed].filter(Boolean).join(" ")}
        {market.score && <span className="text-fg-2"> · {market.score}</span>}
      </span>
    </span>
  );
}

function TradeButton({ label, cents, onClick }: { label: string; cents: number; onClick: () => void }) {
  const tick = usePriceTick(cents);
  const reduce = useReduceMotion();

  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.97 }}
      transition={spring.press}
      aria-label={`Buy ${label} at ${cents} cents`}
      className="relative flex min-h-12 items-center justify-between gap-2 overflow-hidden rounded-control border border-line bg-raised px-3 text-left transition-colors duration-150 hover:border-line-strong active:bg-line"
    >
      {/* Flash is a decaying overlay (opacity only). Under reduced motion the arrow + color carry the change instead. */}
      {tick && !reduce && (
        <motion.span
          key={tick.n}
          aria-hidden="true"
          className={cn("absolute inset-0", tick.dir === "up" ? "bg-up/15" : "bg-down/15")}
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          transition={{ duration: duration.flash, ease: ease.out }}
        />
      )}
      <span className="relative truncate text-sm font-medium text-fg-2">{label}</span>
      <PriceTicker className="relative text-base" cents={cents} tick={tick} />
    </motion.button>
  );
}
