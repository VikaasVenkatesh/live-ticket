"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import type { Market } from "@/lib/polymarket";
import { SIMULATED_MARKETS, simulateTick } from "@/lib/simulation";

export type MarketWithHistory = Market & {
  priceHistory: number[]; // last 20 yes prices for sparkline
  prevYesPrice: number;
  prevNoPrice: number;
};

type PriceDirection = "up" | "down" | "flat";

export type PriceFlash = {
  marketId: string;
  side: "yes" | "no";
  dir: PriceDirection;
};

export function useMarkets() {
  const [markets, setMarkets] = useState<MarketWithHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [simulated, setSimulated] = useState(false);
  const [flash, setFlash] = useState<PriceFlash[]>([]);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const initMarkets = useCallback((raw: Market[], sim: boolean) => {
    setSimulated(sim);
    setMarkets(
      raw.map((m) => ({
        ...m,
        priceHistory: Array(20).fill(m.yesPrice),
        prevYesPrice: m.yesPrice,
        prevNoPrice: m.noPrice,
      }))
    );
    setLoading(false);
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch("/api/markets", { signal: AbortSignal.timeout(8_000) });
        if (!res.ok) throw new Error("api error");
        const data = await res.json() as { markets: Market[]; simulated: boolean };
        if (!cancelled) initMarkets(data.markets, data.simulated);
      } catch {
        if (!cancelled) initMarkets(SIMULATED_MARKETS, true);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [initMarkets]);

  // Tick prices every 2.5s
  useEffect(() => {
    if (markets.length === 0) return;
    tickRef.current = setInterval(() => {
      setMarkets((prev) => {
        const flashes: PriceFlash[] = [];
        const next = prev.map((m) => {
          const newYes = simulateTick(m.yesPrice);
          const newNo = 1 - newYes;
          if (Math.abs(newYes - m.yesPrice) > 0.003) {
            flashes.push({
              marketId: m.id,
              side: "yes",
              dir: newYes > m.yesPrice ? "up" : "down",
            });
          }
          return {
            ...m,
            prevYesPrice: m.yesPrice,
            prevNoPrice: m.noPrice,
            yesPrice: newYes,
            noPrice: newNo,
            priceHistory: [...m.priceHistory.slice(1), newYes],
          };
        });
        if (flashes.length) {
          setFlash(flashes);
          setTimeout(() => setFlash([]), 700);
        }
        return next;
      });
    }, 2500);
    return () => { if (tickRef.current) clearInterval(tickRef.current); };
  }, [markets.length]);

  return { markets, loading, simulated, flash };
}
