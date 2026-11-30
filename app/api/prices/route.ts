import { NextResponse, type NextRequest } from "next/server";
import { fetchMidpoints } from "@/lib/polymarket";
import type { PricesResponse } from "@/lib/types";

const TOKEN_ID = /^\d{1,100}$/;
const MAX_TOKENS = 40;

export async function GET(req: NextRequest) {
  const ids = (req.nextUrl.searchParams.get("ids") ?? "")
    .split(",")
    .filter((id) => TOKEN_ID.test(id))
    .slice(0, MAX_TOKENS);
  if (ids.length === 0) return NextResponse.json({ error: "ids required" }, { status: 400 });

  try {
    const prices = await fetchMidpoints(ids);
    return NextResponse.json<PricesResponse>({ prices }, { headers: { "cache-control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "upstream unavailable" }, { status: 502 });
  }
}
