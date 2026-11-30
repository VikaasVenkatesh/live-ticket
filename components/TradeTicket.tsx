"use client";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import { useState } from "react";
import { usePriceTick } from "@/lib/hooks";
import { duration, spring } from "@/lib/motion";
import { store, useStore } from "@/lib/store";
import { sideCents, sidePrice, type Side } from "@/lib/types";
import { cn, formatUsd } from "@/lib/utils";
import { AnimatedNumber } from "./ui/AnimatedNumber";
import { LeaguePill, LiveDot } from "./ui/Badges";
import { BottomSheet } from "./ui/BottomSheet";
import { PriceTicker } from "./ui/PriceTicker";
import { SwipeToConfirm } from "./ui/SwipeToConfirm";

const QUICK = [10, 25, 100];
const MIN = 1;
const MAX = 10_000;
const TITLE_ID = "trade-ticket-title";

type Selection = { marketId: string; side: Side } | null;

export function TradeTicketSheet({ selection, onClose }: { selection: Selection; onClose: () => void }) {
  const market = useStore((s) => (selection ? s.markets.find((m) => m.id === selection.marketId) : undefined));
  const open = Boolean(selection && market);
  const label = market && selection ? market.outcomes[selection.side].label : "";

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      labelledBy={TITLE_ID}
      header={
        market &&
        selection && (
          <div className="flex items-start gap-3 px-5 pt-2 pb-4">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-fg-3">
                <LeaguePill>{market.league}</LeaguePill>
                {market.live && (
                  <span className="inline-flex items-center gap-1.5 text-fg-2">
                    <LiveDot /> {market.period} {market.score && `· ${market.score}`}
                  </span>
                )}
              </div>
              <h2 id={TITLE_ID} className="mt-2 truncate text-xl font-bold tracking-tight text-fg">
                Buy {label}
              </h2>
              <p className="truncate text-xs text-fg-3">{market.binary ? market.title : `to win · ${market.title}`}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close trade ticket"
              className="grid size-9 shrink-0 place-items-center rounded-full bg-line text-fg-2 transition-colors hover:text-fg"
            >
              <X size={18} />
            </button>
          </div>
        )
      }
    >
      {market && selection && (
        <TicketBody key={`${selection.marketId}-${selection.side}`} marketId={market.id} side={selection.side} onDone={onClose} />
      )}
    </BottomSheet>
  );
}

function TicketBody({ marketId, side, onDone }: { marketId: string; side: Side; onDone: () => void }) {
  const market = useStore((s) => s.markets.find((m) => m.id === marketId));
  const [raw, setRaw] = useState("25");
  const [filledAt, setFilledAt] = useState<number | null>(null);

  const price = market ? sidePrice(market.price, side) : 0.5;
  const cents = market ? sideCents(market.price, side) : 50;
  const tick = usePriceTick(cents);

  const amount = Number(raw);
  const valid = raw !== "" && Number.isFinite(amount) && amount >= MIN && amount <= MAX;
  const shares = valid ? amount / price : 0;
  const payout = shares;
  const label = market?.outcomes[side].label ?? "";
  const filled = filledAt !== null;

  const confirm = () => {
    if (!market || !valid || filled) return;
    store.fill(market, side, amount);
    setFilledAt(cents);
    setTimeout(onDone, 700);
  };

  return (
    <div className="px-5">
      <div className="flex items-end justify-between rounded-control border border-line bg-surface px-4 py-3">
        <div>
          <p className="text-xs font-semibold tracking-wider text-fg-3 uppercase">Live price</p>
          <p className="text-xs text-fg-3">{cents}% implied</p>
        </div>
        <PriceTicker className="text-2xl" cents={cents} tick={tick} />
      </div>

      <label htmlFor="amount" className="mt-5 block text-xs font-semibold tracking-wider text-fg-3 uppercase">
        Amount
      </label>
      <div className="mt-2 flex items-center gap-1 rounded-control border border-line bg-surface px-4 focus-within:border-accent">
        <span className="text-2xl font-bold text-fg-3" aria-hidden="true">
          $
        </span>
        <input
          id="amount"
          data-autofocus
          inputMode="decimal"
          autoComplete="off"
          value={raw}
          disabled={filled}
          onChange={(e) => setRaw(e.target.value.replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1").slice(0, 8))}
          aria-invalid={!valid}
          aria-describedby="amount-error"
          className="h-14 w-full bg-transparent text-3xl font-bold text-fg tabular-nums outline-none placeholder:text-fg-3 focus-visible:outline-none"
          placeholder="0"
        />
      </div>
      <p id="amount-error" className={cn("mt-1 h-4 text-xs text-down", valid && "invisible")} aria-live="polite">
        {!valid && `Enter between ${formatUsd(MIN)} and ${formatUsd(MAX)}`}
      </p>

      <div className="mt-2 grid grid-cols-3 gap-2" role="group" aria-label="Quick amounts">
        {QUICK.map((q) => {
          const active = amount === q;
          return (
            <motion.button
              key={q}
              type="button"
              whileTap={{ scale: 0.95 }}
              transition={spring.press}
              disabled={filled}
              onClick={() => setRaw(String(q))}
              aria-pressed={active}
              className={cn(
                "h-10 rounded-chip border text-sm font-semibold transition-colors duration-150",
                active ? "border-accent bg-accent/12 text-accent" : "border-line bg-surface text-fg-2 hover:border-line-strong",
              )}
            >
              ${q}
            </motion.button>
          );
        })}
      </div>

      <motion.dl
        animate={filled ? { scale: [1, 1.025, 1] } : undefined}
        transition={{ duration: duration.slow }}
        className={cn(
          "mt-5 grid grid-cols-2 gap-x-4 gap-y-3 rounded-control border bg-surface p-4 transition-colors duration-300",
          filled ? "border-accent/60" : "border-line",
        )}
      >
        <div>
          <dt className="text-xs text-fg-3">Shares</dt>
          <dd className="text-base font-semibold text-fg-2">
            <AnimatedNumber value={shares} format={(n) => n.toFixed(2)} />
          </dd>
        </div>
        <div>
          <dt className="text-xs text-fg-3">Avg price</dt>
          <dd className="text-base font-semibold text-fg-2 tabular-nums">{filledAt ?? cents}¢</dd>
        </div>
        <div className="col-span-2 flex items-end justify-between border-t border-line pt-3">
          <dt className="text-xs text-fg-2">{market?.binary ? `Payout if ${label}` : `Payout if ${label} wins`}</dt>
          <dd className="text-2xl font-bold text-fg">
            <AnimatedNumber value={payout} format={formatUsd} />
          </dd>
        </div>
        <div className="col-span-2 -mt-2 flex justify-between text-xs">
          <dt className="text-fg-3">Profit</dt>
          <dd className="font-semibold text-up">
            +<AnimatedNumber value={Math.max(0, payout - (valid ? amount : 0))} format={formatUsd} />
          </dd>
        </div>
      </motion.dl>

      <div className="mt-5">
        <SwipeToConfirm
          onConfirm={confirm}
          disabled={!valid || !market}
          done={filled}
          label={valid ? `Swipe to buy ${formatUsd(amount)}` : "Enter an amount"}
          doneLabel={`Filled at ${filledAt ?? cents}¢`}
        />
      </div>
    </div>
  );
}
