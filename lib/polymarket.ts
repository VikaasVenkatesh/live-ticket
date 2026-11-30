// Server-only, read-only Polymarket access. Market/price logic adapted from
// ~/polymarkettradingbot/web/lib/polymarket.ts. No keys, no order placement.
import type { Market } from "./types";

const GAMMA_API = "https://gamma-api.polymarket.com";
const CLOB_API = "https://clob.polymarket.com";

type GammaMarket = {
  id: string;
  question?: string;
  outcomes?: string;
  outcomePrices?: string;
  clobTokenIds?: string;
  sportsMarketType?: string;
  closed?: boolean;
  acceptingOrders?: boolean;
  volume24hr?: number;
};

type GammaEvent = {
  id: string;
  title: string;
  live?: boolean;
  ended?: boolean;
  closed?: boolean;
  score?: string;
  period?: string;
  elapsed?: string;
  startTime?: string;
  seriesSlug?: string;
  volume24hr?: number;
  tags?: { slug: string }[];
  markets?: GammaMarket[];
};

const LEAGUES: Record<string, string> = {
  nba: "NBA",
  nfl: "NFL",
  nhl: "NHL",
  mlb: "MLB",
  wnba: "WNBA",
  ncaab: "NCAAB",
  ncaaf: "NCAAF",
  cbb: "NCAAB",
  cfb: "NCAAF",
  epl: "EPL",
  ucl: "UCL",
  mls: "MLS",
  "counter-strike": "CS2",
  valorant: "VAL",
  "dota-2": "DOTA",
  "league-of-legends": "LOL",
  chess: "Chess",
  tennis: "Tennis",
  ufc: "UFC",
};

async function getJson(url: string, init?: RequestInit, timeoutMs = 7_000): Promise<unknown> {
  const res = await fetch(url, {
    ...init,
    cache: "no-store",
    signal: AbortSignal.timeout(timeoutMs),
    headers: { accept: "application/json", ...init?.headers },
  });
  if (!res.ok) throw new Error(`${res.status} from ${new URL(url).pathname}`);
  return res.json();
}

function parseList(raw: string | undefined): string[] {
  try {
    const v = JSON.parse(raw ?? "[]");
    return Array.isArray(v) ? v.map(String) : [];
  } catch {
    return [];
  }
}

function leagueOf(e: GammaEvent): string {
  const series = (e.seriesSlug ?? "").replace(/-\d{4}$/, "");
  if (LEAGUES[series]) return LEAGUES[series];
  const tags = (e.tags ?? []).map((t) => t.slug);
  for (const t of tags) if (LEAGUES[t]) return LEAGUES[t];
  if (tags.includes("soccer")) return "Soccer";
  if (tags.includes("esports")) return "Esports";
  return "Sports";
}

function toMarket(e: GammaEvent): Market | null {
  if (e.ended || e.closed) return null;
  const m = e.markets?.find((x) => x.sportsMarketType === "moneyline" && !x.closed && x.acceptingOrders !== false);
  if (!m) return null;

  const labels = parseList(m.outcomes);
  const tokens = parseList(m.clobTokenIds);
  const price = Number(parseList(m.outcomePrices)[0]);
  if (labels.length !== 2 || tokens.length !== 2) return null;
  // A price pinned near 0 or 1 means the game is effectively decided; nothing to trade.
  if (!tradeable(price)) return null;

  const isYesNo = labels[0].toLowerCase() === "yes";
  const startsSoon = e.startTime ? new Date(e.startTime).getTime() - Date.now() < 24 * 3600_000 : false;
  if (!e.live && !startsSoon) return null;

  return {
    id: m.id,
    title: isYesNo ? tidyQuestion(m.question ?? e.title) : `${labels[0]} vs ${labels[1]}`,
    binary: isYesNo,
    league: leagueOf(e),
    live: Boolean(e.live),
    score: e.score && /^\d+-\d+$/.test(e.score) ? e.score : undefined,
    period: e.live ? e.period : undefined,
    elapsed: e.live ? e.elapsed : undefined,
    startTime: e.startTime,
    outcomes: [
      { label: labels[0], tokenId: tokens[0] },
      { label: labels[1], tokenId: tokens[1] },
    ],
    price,
    volume24h: Number(m.volume24hr ?? e.volume24hr) || 0,
    history: [],
  };
}

// "Will CD Ñublense win on 2026-11-29?" → "CD Ñublense to win?"
function tidyQuestion(q: string) {
  return q.replace(/^Will (.+?) win(?: on \d{4}-\d{2}-\d{2})?\?$/, "$1 to win?");
}

const tradeable = (p: number) => p > 0.02 && p < 0.98;

async function fetchHistory(tokenId: string): Promise<number[]> {
  try {
    const res = (await getJson(
      `${CLOB_API}/prices-history?market=${tokenId}&interval=1h&fidelity=2`,
      undefined,
      4_000,
    )) as { history?: { p: number }[] };
    return (res.history ?? []).map((h) => Number(h.p)).filter(Number.isFinite).slice(-40);
  } catch {
    return [];
  }
}

/** Live and about-to-start head-to-head games, live first, by 24h volume. */
export async function fetchSportsGames(limit = 10): Promise<Market[]> {
  const events = (await getJson(
    `${GAMMA_API}/events?tag_slug=sports&active=true&closed=false&limit=100&order=volume24hr&ascending=false`,
  )) as GammaEvent[];
  if (!Array.isArray(events)) throw new Error("unexpected events payload");

  const candidates = events
    .map(toMarket)
    .filter((m): m is Market => m !== null)
    .sort((a, b) => Number(b.live) - Number(a.live) || b.volume24h - a.volume24h)
    .slice(0, limit + 6);

  // Gamma's outcomePrices lag the order book; prefer CLOB midpoints, then re-check the game is still open.
  const mids = await fetchMidpoints(candidates.map((g) => g.outcomes[0].tokenId)).catch((): Record<string, number> => ({}));
  const games = candidates
    .map((g) => ({ ...g, price: mids[g.outcomes[0].tokenId] ?? g.price }))
    .filter((g) => tradeable(g.price))
    .slice(0, limit);

  const histories = await Promise.all(games.map((g) => fetchHistory(g.outcomes[0].tokenId)));
  return games.map((g, i) => ({ ...g, history: histories[i] }));
}

/** Order-book midpoints keyed by token id. Tokens without a live book are omitted. */
export async function fetchMidpoints(tokenIds: string[]): Promise<Record<string, number>> {
  if (tokenIds.length === 0) return {};
  const res = (await getJson(`${CLOB_API}/midpoints`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(tokenIds.map((token_id) => ({ token_id }))),
  })) as Record<string, string>;
  const out: Record<string, number> = {};
  for (const [id, raw] of Object.entries(res ?? {})) {
    const p = Number(raw);
    if (Number.isFinite(p) && p > 0 && p < 1) out[id] = p;
  }
  return out;
}
