"use client";
import { useState, useCallback } from "react";
import { Zap, Wifi, WifiOff } from "lucide-react";
import { useMarkets } from "@/hooks/useMarkets";
import { MarketCard } from "@/components/MarketCard";
import { MarketCardSkeleton } from "@/components/MarketCardSkeleton";
import { TradeSheet, type FilledTrade } from "@/components/TradeSheet";
import { FillAnimation } from "@/components/FillAnimation";
import { Nav } from "@/components/Nav";
import { addPosition } from "@/hooks/useTradeStore";
import type { Market } from "@/lib/polymarket";

export default function MarketsPage() {
  const { markets, loading, simulated } = useMarkets();
  const [selected, setSelected] = useState<{ market: Market; side: "yes" | "no" } | null>(null);
  const [lastFill, setLastFill] = useState<FilledTrade | null>(null);
  const [undone, setUndone] = useState<string[]>([]);

  const handleFill = useCallback((trade: FilledTrade) => {
    const market = markets.find((m) => m.id === trade.marketId);
    const currentPrice = trade.side === "yes" ? (market?.yesPrice ?? trade.price) : (market?.noPrice ?? trade.price);
    addPosition(trade, currentPrice);
    setLastFill(trade);
    setTimeout(() => setLastFill(null), 5000);
  }, [markets]);

  const handleUndo = useCallback(() => {
    if (lastFill) setUndone((p) => [...p, lastFill.id]);
  }, [lastFill]);

  return (
    <>
      <div style={{ minHeight: "100dvh", background: "var(--bg)", paddingBottom: 80 }}>
        {/* Header */}
        <header
          style={{
            position: "sticky",
            top: 0,
            background: "rgba(10,11,13,0.92)",
            backdropFilter: "blur(16px)",
            WebkitBackdropFilter: "blur(16px)",
            borderBottom: "1px solid var(--border)",
            padding: "16px 20px 12px",
            zIndex: 20,
            display: "flex",
            alignItems: "center",
            gap: "10px",
          }}
        >
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 10,
              background: "var(--accent)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Zap size={18} style={{ color: "#000" }} aria-hidden="true" />
          </div>
          <div style={{ flex: 1 }}>
            <h1 style={{ margin: 0, fontSize: "18px", fontWeight: 800, letterSpacing: "-0.02em", color: "var(--text-primary)" }}>
              Live Ticket
            </h1>
            <p style={{ margin: 0, fontSize: "11px", color: "var(--text-muted)" }}>
              Sports prediction markets
            </p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
            {simulated ? (
              <WifiOff size={13} style={{ color: "var(--text-muted)" }} aria-label="Simulated data" />
            ) : (
              <Wifi size={13} style={{ color: "var(--up)" }} aria-label="Live data" />
            )}
            <span style={{ fontSize: "10px", color: simulated ? "var(--text-muted)" : "var(--up)", fontWeight: 600, letterSpacing: "0.06em" }}>
              {simulated ? "SIMULATED" : "LIVE"}
            </span>
          </div>
        </header>

        {/* Markets grid */}
        <main
          style={{
            padding: "16px",
            display: "grid",
            gap: "12px",
            maxWidth: 480,
            margin: "0 auto",
          }}
        >
          {loading
            ? Array.from({ length: 4 }, (_, i) => <MarketCardSkeleton key={i} index={i} />)
            : markets.map((m, i) => (
                <MarketCard
                  key={m.id}
                  market={m}
                  index={i}
                  onSelectYes={() => setSelected({ market: m, side: "yes" })}
                  onSelectNo={() => setSelected({ market: m, side: "no" })}
                />
              ))}
        </main>
      </div>

      <TradeSheet
        market={selected?.market ?? null}
        side={selected?.side ?? null}
        onClose={() => setSelected(null)}
        onFill={handleFill}
      />

      <FillAnimation
        trade={lastFill && !undone.includes(lastFill.id) ? lastFill : null}
        onUndo={handleUndo}
        onDismiss={() => setLastFill(null)}
      />

      <Nav />
    </>
  );
}
