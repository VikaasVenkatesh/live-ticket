import { NextResponse, connection } from "next/server";
import { fetchSportsGames } from "@/lib/polymarket";
import { simulatedMarkets } from "@/lib/simulation";
import type { MarketsResponse } from "@/lib/types";

const NO_STORE = { "cache-control": "no-store" };

export async function GET() {
  await connection();
  try {
    const markets = await fetchSportsGames(10);
    if (markets.length < 2) throw new Error("not enough live games");
    return NextResponse.json<MarketsResponse>({ source: "live", markets }, { headers: NO_STORE });
  } catch {
    return NextResponse.json<MarketsResponse>({ source: "simulated", markets: simulatedMarkets() }, { headers: NO_STORE });
  }
}
