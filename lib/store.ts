import { useSyncExternalStore } from "react";
import { simulateTick } from "./simulation";
import { sidePrice, type FeedSource, type Market, type Side } from "./types";

export type MarketState = Market & { anchor: number };

export type Position = {
  id: string;
  marketId: string;
  side: Side;
  label: string;
  title: string;
  binary?: boolean;
  amount: number;
  entryPrice: number;
  shares: number;
  openedAt: number;
  /** Side price at each change since entry, for the position sparkline. Last item is the latest known price. */
  trail: number[];
};

export type Toast =
  | { id: number; kind: "filled"; positionId: string; label: string; amount: number; price: number }
  | { id: number; kind: "cancelled"; label: string };

type State = {
  status: "loading" | "ready";
  source: FeedSource | null;
  markets: MarketState[];
  positions: Position[];
  toast: Toast | null;
};

const HISTORY_CAP = 60;
const TRAIL_CAP = 40;
const STORAGE_KEY = "live-ticket:positions:v1";

const initial: State = { status: "loading", source: null, markets: [], positions: [], toast: null };
let state = initial;
const listeners = new Set<() => void>();

function set(patch: Partial<State>) {
  state = { ...state, ...patch };
  for (const l of listeners) l();
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.positions));
  } catch {
    // Private mode or quota: positions just won't survive a reload.
  }
}

function withPrice(m: MarketState, price: number): MarketState {
  if (Math.abs(price - m.price) < 0.0005) return m;
  return { ...m, price, history: [...m.history, price].slice(-HISTORY_CAP) };
}

function syncPositions(markets: MarketState[]) {
  let changed = false;
  const byId = new Map(markets.map((m) => [m.id, m]));
  const positions = state.positions.map((p) => {
    const m = byId.get(p.marketId);
    if (!m) return p;
    const now = sidePrice(m.price, p.side);
    if (Math.abs(now - p.trail[p.trail.length - 1]) < 0.0005) return p;
    changed = true;
    return { ...p, trail: [...p.trail, now].slice(-TRAIL_CAP) };
  });
  return changed ? positions : state.positions;
}

let toastSeq = 0;

export const store = {
  get: () => state,
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  hydrate() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
      if (Array.isArray(raw)) set({ positions: raw.filter((p) => p && typeof p.id === "string" && Array.isArray(p.trail)) });
    } catch {
      // Corrupt storage: start clean.
    }
  },

  loadMarkets(source: FeedSource, incoming: Market[]) {
    const prev = new Map(state.markets.map((m) => [m.id, m]));
    const markets = incoming.map((m): MarketState => {
      const old = prev.get(m.id);
      // Keep the client-side tick history across refreshes so sparklines don't reset.
      if (old) return withPrice({ ...old, ...m, history: old.history, anchor: old.anchor }, m.price);
      const history = m.history.length ? [...m.history.slice(-HISTORY_CAP + 1), m.price] : [m.price];
      return { ...m, history, anchor: m.price };
    });
    set({ status: "ready", source, markets, positions: syncPositions(markets) });
  },

  applyPrices(prices: Record<string, number>) {
    let changed = false;
    const markets = state.markets.map((m) => {
      const p = prices[m.outcomes[0].tokenId];
      const next = p === undefined ? m : withPrice(m, p);
      if (next !== m) changed = true;
      return next;
    });
    if (!changed) return;
    const positions = syncPositions(markets);
    set({ markets, positions });
    if (positions !== state.positions) persist();
  },

  tickSimulated() {
    const markets = state.markets.map((m) => withPrice(m, simulateTick(m.price, m.anchor)));
    const positions = syncPositions(markets);
    set({ markets, positions });
    if (positions !== state.positions) persist();
  },

  fill(market: MarketState, side: Side, amount: number): Position {
    const price = sidePrice(market.price, side);
    const position: Position = {
      id: `pos-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      marketId: market.id,
      side,
      label: market.binary ? `${market.outcomes[side].label} · ${market.title}` : market.outcomes[side].label,
      title: market.title,
      binary: market.binary,
      amount,
      entryPrice: price,
      shares: amount / price,
      openedAt: Date.now(),
      trail: [price],
    };
    set({
      positions: [position, ...state.positions],
      toast: { id: ++toastSeq, kind: "filled", positionId: position.id, label: position.label, amount, price },
    });
    persist();
    return position;
  },

  undo(positionId: string) {
    const p = state.positions.find((x) => x.id === positionId);
    if (!p) return;
    set({
      positions: state.positions.filter((x) => x.id !== positionId),
      toast: { id: ++toastSeq, kind: "cancelled", label: p.label },
    });
    persist();
  },

  dismissToast(id: number) {
    if (state.toast?.id === id) set({ toast: null });
  },
};

/** Selectors must return values already in state (or primitives) so snapshots stay referentially stable. */
export function useStore<T>(selector: (s: State) => T): T {
  return useSyncExternalStore(
    store.subscribe,
    () => selector(state),
    () => selector(initial),
  );
}

export function positionValue(p: Position) {
  const now = p.trail[p.trail.length - 1];
  const value = p.shares * now;
  return { now, value, pnl: value - p.amount, pnlPct: (now - p.entryPrice) / p.entryPrice };
}
