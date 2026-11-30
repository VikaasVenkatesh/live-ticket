// Fallback feed when Polymarket is unreachable. Always labeled "Simulated" in the UI.
import type { Market } from "./types";

type Seed = [league: string, home: string, away: string, price: number, period: string, elapsed: string, score: string, vol: number];

const SEEDS: Seed[] = [
  ["NBA", "Lakers", "Warriors", 0.54, "Q3", "06:41", "74-71", 412_000],
  ["NFL", "Chiefs", "Bills", 0.48, "Q4", "09:12", "24-21", 1_280_000],
  ["NHL", "Rangers", "Bruins", 0.44, "P2", "11:03", "1-1", 96_000],
  ["NBA", "Celtics", "Heat", 0.71, "Q2", "03:55", "48-39", 233_000],
  ["Soccer", "Real Madrid", "Man City", 0.41, "2H", "68'", "1-2", 640_000],
  ["MLB", "Yankees", "Red Sox", 0.62, "7th", "", "5-3", 121_000],
];

// Deterministic so server and client agree and the fallback looks the same on every load.
function seededHistory(end: number, seed: number): number[] {
  let x = seed * 9301 + 49297;
  const rand = () => ((x = (x * 9301 + 49297) % 233280) / 233280);
  const out = [end];
  for (let i = 0; i < 29; i++) out.unshift(Math.min(0.97, Math.max(0.03, out[0] + (rand() - 0.5) * 0.03)));
  return out;
}

export function simulatedMarkets(): Market[] {
  return SEEDS.map(([league, a, b, price, period, elapsed, score, vol], i) => ({
    history: seededHistory(price, i + 1),
    id: `sim-${i}`,
    title: `${a} vs ${b}`,
    binary: false,
    league,
    live: true,
    score,
    period,
    elapsed: elapsed || undefined,
    outcomes: [
      { label: a, tokenId: `sim-${i}-a` },
      { label: b, tokenId: `sim-${i}-b` },
    ],
    price,
    volume24h: vol,
  }));
}

/** Small mean-reverting random walk so the fallback feed reads like a real book. Not every market moves every tick. */
export function simulateTick(price: number, anchor: number): number {
  if (Math.random() < 0.55) return price;
  const drift = (anchor - price) * 0.08;
  const shock = (Math.random() - 0.5) * 0.04;
  return Math.min(0.97, Math.max(0.03, Math.round((price + drift + shock) * 1000) / 1000));
}
