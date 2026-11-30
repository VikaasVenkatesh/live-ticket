"use client";
import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import type { MarketWithHistory } from "@/hooks/useMarkets";
import { PriceDisplay } from "./PriceDisplay";
import { Sparkline } from "./Sparkline";
import { formatVolume } from "@/lib/utils";
import { tokens } from "@/lib/tokens";

type Props = {
  market: MarketWithHistory;
  onSelectYes: () => void;
  onSelectNo: () => void;
  index: number;
};

const SPORT_EMOJI: Record<string, string> = {
  NBA: "🏀",
  NFL: "🏈",
  MLB: "⚾",
  Soccer: "⚽",
  Tennis: "🎾",
  NHL: "🏒",
};

export function MarketCard({ market, onSelectYes, onSelectNo, index }: Props) {
  const sport = market.sport ?? "";
  const emoji = SPORT_EMOJI[sport] ?? "🎯";
  const yesDir = market.yesPrice > market.prevYesPrice ? "up" : market.yesPrice < market.prevYesPrice ? "down" : "flat";
  const noDir = market.noPrice > market.prevNoPrice ? "up" : market.noPrice < market.prevNoPrice ? "down" : "flat";

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...tokens.motion.spring, delay: index * 0.06 }}
      style={{
        background: "var(--surface)",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius-lg)",
        padding: "16px",
        display: "flex",
        flexDirection: "column",
        gap: "12px",
      }}
    >
      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", gap: "10px" }}>
        <span style={{ fontSize: "20px", lineHeight: 1 }} aria-label={sport}>
          {emoji}
        </span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p
            style={{
              margin: 0,
              fontSize: "13px",
              fontWeight: 600,
              color: "var(--text-primary)",
              lineHeight: 1.35,
              overflow: "hidden",
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
            }}
          >
            {market.title}
          </p>
          {market.score && (
            <p style={{ margin: "4px 0 0", fontSize: "11px", color: "var(--gold)", fontWeight: 500 }}>
              🔴 {market.score}
            </p>
          )}
        </div>
        <div style={{ flexShrink: 0 }}>
          <Sparkline data={market.priceHistory} width={60} height={22} />
        </div>
      </div>

      {/* Buttons */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
        <TradeButton
          label="Yes"
          price={market.yesPrice}
          prevPrice={market.prevYesPrice}
          dir={yesDir}
          variant="yes"
          onClick={onSelectYes}
        />
        <TradeButton
          label="No"
          price={market.noPrice}
          prevPrice={market.prevNoPrice}
          dir={noDir}
          variant="no"
          onClick={onSelectNo}
        />
      </div>

      {/* Footer */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderTop: "1px solid var(--border)",
          paddingTop: "8px",
        }}
      >
        <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>
          Vol {formatVolume(market.volume24h)}
        </span>
        <DirectionIcon dir={yesDir} />
      </div>
    </motion.article>
  );
}

function TradeButton({
  label,
  price,
  prevPrice,
  dir,
  variant,
  onClick,
}: {
  label: string;
  price: number;
  prevPrice: number;
  dir: "up" | "down" | "flat";
  variant: "yes" | "no";
  onClick: () => void;
}) {
  const bg = variant === "yes" ? "var(--up-dim)" : "var(--down-dim)";
  const borderColor = variant === "yes" ? "var(--up)" : "var(--down)";
  const textColor = variant === "yes" ? "var(--up)" : "var(--down)";

  return (
    <motion.button
      whileTap={{ scale: 0.96 }}
      onClick={onClick}
      aria-label={`Trade ${label} at ${Math.round(price * 100)} cents`}
      style={{
        background: bg,
        border: `1px solid ${borderColor}20`,
        borderRadius: "var(--radius-md)",
        padding: "10px 8px",
        cursor: "pointer",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "2px",
      }}
    >
      <span style={{ fontSize: "11px", fontWeight: 600, color: textColor, letterSpacing: "0.05em" }}>
        {label.toUpperCase()}
      </span>
      <PriceDisplay price={price} prevPrice={prevPrice} size="md" />
    </motion.button>
  );
}

function DirectionIcon({ dir }: { dir: "up" | "down" | "flat" }) {
  if (dir === "up")
    return <TrendingUp size={13} style={{ color: "var(--up)" }} aria-label="price rising" />;
  if (dir === "down")
    return <TrendingDown size={13} style={{ color: "var(--down)" }} aria-label="price falling" />;
  return <Minus size={13} style={{ color: "var(--text-muted)" }} aria-label="price stable" />;
}
