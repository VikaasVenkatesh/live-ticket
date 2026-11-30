import { NextResponse } from "next/server";
import { fetchSportsMarkets } from "@/lib/polymarket";
import { SIMULATED_MARKETS } from "@/lib/simulation";

export async function GET() {
  try {
    const markets = await fetchSportsMarkets(12);
    if (markets.length === 0) throw new Error("no markets");
    return NextResponse.json({ markets, simulated: false });
  } catch {
    return NextResponse.json({ markets: SIMULATED_MARKETS, simulated: true });
  }
}
