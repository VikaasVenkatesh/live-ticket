"use client";
import { useState, useCallback } from "react";
import type { FilledTrade } from "@/components/TradeSheet";

export type Position = FilledTrade & {
  currentPrice: number;
  pnl: number;
};

// Module-level store so positions survive component remounts
let globalPositions: Position[] = [];
let listeners: Array<() => void> = [];

function notifyListeners() {
  listeners.forEach((fn) => fn());
}

export function addPosition(trade: FilledTrade, currentPrice: number) {
  const position: Position = {
    ...trade,
    currentPrice,
    pnl: (currentPrice - trade.price) * (trade.amount / trade.price),
  };
  globalPositions = [position, ...globalPositions];
  notifyListeners();
}

export function updatePositionPrices(marketId: string, newPrice: number, side: "yes" | "no") {
  globalPositions = globalPositions.map((p) => {
    if (p.marketId !== marketId || p.side !== side) return p;
    const curPrice = newPrice;
    return {
      ...p,
      currentPrice: curPrice,
      pnl: (curPrice - p.price) * (p.amount / p.price),
    };
  });
  notifyListeners();
}

export function useTradeStore() {
  const [, forceUpdate] = useState(0);

  const subscribe = useCallback(() => {
    const fn = () => forceUpdate((n) => n + 1);
    listeners.push(fn);
    return () => { listeners = listeners.filter((l) => l !== fn); };
  }, []);

  // Auto-subscribe
  useState(() => subscribe());

  return { positions: globalPositions };
}
