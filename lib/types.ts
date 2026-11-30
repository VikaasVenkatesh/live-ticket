export type Side = 0 | 1;

export type Outcome = { label: string; tokenId: string };

export type Market = {
  id: string;
  /** "A vs B" for head-to-head games; the question ("Ñublense to win?") for Yes/No markets. */
  title: string;
  binary: boolean;
  league: string;
  live: boolean;
  score?: string;
  period?: string;
  elapsed?: string;
  startTime?: string;
  outcomes: [Outcome, Outcome];
  /** Probability price of outcomes[0], 0–1. outcomes[1] is 1 − price. */
  price: number;
  volume24h: number;
  /** Recent outcomes[0] prices, oldest first, for the sparkline. */
  history: number[];
};

export type FeedSource = "live" | "simulated";

export type MarketsResponse = { source: FeedSource; markets: Market[] };

export type PricesResponse = { prices: Record<string, number> };

export function sidePrice(price: number, side: Side) {
  return side === 0 ? price : 1 - price;
}

/** Whole cents for a side. Derived from one rounding so the two sides always sum to 100¢. */
export function sideCents(price: number, side: Side) {
  const a = Math.round(price * 100);
  return side === 0 ? a : 100 - a;
}
