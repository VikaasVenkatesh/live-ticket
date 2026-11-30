// Read-only Polymarket data fetching — adapted from ~/polymarkettradingbot/web/lib/polymarket.ts
// No keys, no trading, no .env copy.

const GAMMA_API = "https://gamma-api.polymarket.com";
const CLOB_API = "https://clob.polymarket.com";

export type Market = {
  id: string;
  conditionId: string;
  title: string;
  question: string;
  yesTokenId: string;
  noTokenId: string;
  yesPrice: number;
  noPrice: number;
  volume24h: number;
  endDate: string;
  active: boolean;
  sport?: string;
  homeTeam?: string;
  awayTeam?: string;
  score?: string;
};

async function getJson(url: string, timeoutMs = 8_000): Promise<unknown> {
  const res = await fetch(url, {
    cache: "no-store",
    signal: AbortSignal.timeout(timeoutMs),
    headers: { "Accept": "application/json" },
  });
  if (!res.ok) throw new Error(`${res.status} from ${url}`);
  return res.json();
}

export async function fetchSportsMarkets(limit = 20): Promise<Market[]> {
  const tags = ["Sports", "NBA", "NFL", "Soccer", "MLB", "MLS", "Tennis"];
  // Try a few sports tags
  for (const tag of tags.slice(0, 3)) {
    try {
      const data = (await getJson(
        `${GAMMA_API}/markets?active=true&closed=false&tag=${tag}&limit=${limit}&order=volume&ascending=false`,
        6_000,
      )) as unknown[];
      if (Array.isArray(data) && data.length > 0) {
        return data.slice(0, limit).map(parseMarket).filter(Boolean) as Market[];
      }
    } catch { /* try next */ }
  }
  // Fallback: general active markets
  const data = (await getJson(
    `${GAMMA_API}/markets?active=true&closed=false&limit=${limit}&order=volume&ascending=false`,
  )) as unknown[];
  return (Array.isArray(data) ? data : []).slice(0, limit).map(parseMarket).filter(Boolean) as Market[];
}

function parseMarket(r: unknown): Market | null {
  if (!r || typeof r !== "object") return null;
  const m = r as Record<string, unknown>;
  try {
    const tokens = Array.isArray(m.tokens) ? (m.tokens as Record<string, unknown>[]) : [];
    const yes = tokens.find((t) => String(t.outcome).toLowerCase() === "yes");
    const no = tokens.find((t) => String(t.outcome).toLowerCase() === "no");
    if (!yes || !no) return null;
    const yesPrice = Number(yes.price) || 0.5;
    return {
      id: String(m.id ?? m.slug ?? ""),
      conditionId: String(m.conditionId ?? ""),
      title: String(m.title ?? m.question ?? "Unknown"),
      question: String(m.question ?? ""),
      yesTokenId: String(yes.token_id ?? ""),
      noTokenId: String(no.token_id ?? ""),
      yesPrice,
      noPrice: 1 - yesPrice,
      volume24h: Number(m.volume24hr) || Number(m.volume) || 0,
      endDate: String(m.endDate ?? m.end_date_iso ?? ""),
      active: Boolean(m.active),
    };
  } catch { return null; }
}

export async function fetchMidpoint(tokenId: string): Promise<number | null> {
  try {
    const m = (await getJson(`${CLOB_API}/midpoint?token_id=${tokenId}`)) as Record<string, unknown>;
    const mid = Number(m.mid);
    return Number.isFinite(mid) ? mid : null;
  } catch { return null; }
}
