"use client";
import { MotionConfig } from "framer-motion";
import { useEffect } from "react";
import { store } from "@/lib/store";
import type { MarketsResponse, PricesResponse } from "@/lib/types";

const PRICE_POLL_MS = 3_000;
const SIM_TICK_MS = 2_200;
const MARKETS_REFRESH_MS = 45_000;

async function loadMarkets() {
  try {
    const res = await fetch("/api/markets", { cache: "no-store" });
    if (!res.ok) throw new Error(String(res.status));
    const data = (await res.json()) as MarketsResponse;
    store.loadMarkets(data.source, data.markets);
  } catch {
    if (store.get().status === "loading") {
      const { simulatedMarkets } = await import("@/lib/simulation");
      store.loadMarkets("simulated", simulatedMarkets());
    }
  }
}

async function pollPrices() {
  const ids = store.get().markets.map((m) => m.outcomes[0].tokenId);
  if (ids.length === 0) return;
  try {
    const res = await fetch(`/api/prices?ids=${ids.join(",")}`, { cache: "no-store" });
    if (!res.ok) return;
    const data = (await res.json()) as PricesResponse;
    store.applyPrices(data.prices);
  } catch {
    // Transient network error: keep the last prices, try again next tick.
  }
}

function useMarketFeed() {
  useEffect(() => {
    store.hydrate();
    loadMarkets();

    let priceTimer: ReturnType<typeof setTimeout> | undefined;
    const tick = async () => {
      if (!document.hidden) {
        if (store.get().source === "live") await pollPrices();
        else if (store.get().source === "simulated") store.tickSimulated();
      }
      const delay = store.get().source === "simulated" ? SIM_TICK_MS : PRICE_POLL_MS;
      priceTimer = setTimeout(tick, delay);
    };
    priceTimer = setTimeout(tick, PRICE_POLL_MS);

    // Scores, periods and the game list change slower than prices.
    const refresh = setInterval(() => {
      if (!document.hidden && store.get().source === "live") loadMarkets();
    }, MARKETS_REFRESH_MS);

    return () => {
      clearTimeout(priceTimer);
      clearInterval(refresh);
    };
  }, []);
}

export function Providers({ children }: { children: React.ReactNode }) {
  useMarketFeed();
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
