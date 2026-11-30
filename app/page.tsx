"use client";
import { useCallback, useState } from "react";
import { MarketCard } from "@/components/MarketCard";
import { TradeTicketSheet } from "@/components/TradeTicket";
import { LiveDot, SkeletonCard } from "@/components/ui/Badges";
import { useStore } from "@/lib/store";
import type { Side } from "@/lib/types";

export default function MarketsPage() {
  const status = useStore((s) => s.status);
  const source = useStore((s) => s.source);
  const markets = useStore((s) => s.markets);
  const [selection, setSelection] = useState<{ marketId: string; side: Side } | null>(null);

  const onTrade = useCallback((marketId: string, side: Side) => setSelection({ marketId, side }), []);
  const live = markets.filter((m) => m.live);
  const upcoming = markets.filter((m) => !m.live);

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-line bg-bg/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[480px] items-center gap-3 px-5 pt-[max(env(safe-area-inset-top),14px)] pb-3">
          <TicketMark />
          <div className="flex-1">
            <h1 className="text-lg leading-none font-extrabold tracking-tight text-fg">Live Ticket</h1>
            <p className="mt-1 text-xs text-fg-3">Sports prediction markets</p>
          </div>
          <FeedBadge source={source} />
        </div>
      </header>

      <main id="main" className="mx-auto max-w-[480px] px-4 pt-4 pb-32">
        {source === "simulated" && (
          <p className="mb-4 rounded-control border border-amber-400/30 bg-amber-400/5 px-3 py-2 text-xs text-amber-200">
            Polymarket is unreachable, so this is a simulated price feed. Prices are not real.
          </p>
        )}

        {status === "loading" ? (
          <div className="grid gap-3" aria-busy="true" aria-label="Loading markets">
            {Array.from({ length: 4 }, (_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : (
          <>
            <Section title="Live now" count={live.length}>
              {live.map((m, i) => (
                <MarketCard key={m.id} market={m} index={i} onTrade={onTrade} />
              ))}
            </Section>
            <Section title="Starting soon" count={upcoming.length}>
              {upcoming.map((m, i) => (
                <MarketCard key={m.id} market={m} index={live.length + i} onTrade={onTrade} />
              ))}
            </Section>
            {markets.length === 0 && <p className="py-16 text-center text-sm text-fg-3">No games trading right now.</p>}
          </>
        )}

        <p className="mt-6 text-center text-xs leading-relaxed text-fg-3">
          {source === "live" ? "Prices are Polymarket order-book midpoints, read-only." : "Simulated prices."} Orders are simulated. No
          real money moves.
        </p>
      </main>

      <TradeTicketSheet selection={selection} onClose={() => setSelection(null)} />
    </>
  );
}

function Section({ title, count, children }: { title: string; count: number; children: React.ReactNode }) {
  if (count === 0) return null;
  const id = `section-${title.toLowerCase().replace(/\s+/g, "-")}`;
  return (
    <section aria-labelledby={id} className="mb-6">
      <h2 id={id} className="mb-2 flex items-center gap-2 px-1 text-xs font-semibold tracking-wider text-fg-3 uppercase">
        {title} <span className="text-fg-3/70 tabular-nums">{count}</span>
      </h2>
      <div className="grid gap-3">{children}</div>
    </section>
  );
}

function FeedBadge({ source }: { source: "live" | "simulated" | null }) {
  if (!source) return null;
  return source === "live" ? (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-xs font-semibold text-fg-2">
      <LiveDot /> Polymarket
    </span>
  ) : (
    <span className="rounded-full border border-amber-400/40 px-2.5 py-1 text-xs font-semibold text-amber-300">Simulated</span>
  );
}

function TicketMark() {
  return (
    <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
      <path
        d="M6 6h22a2 2 0 0 1 2 2v5a4 4 0 0 0 0 8v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-5a4 4 0 0 0 0-8V8a2 2 0 0 1 2-2Z"
        fill="var(--color-accent)"
      />
      <path d="M11 20.5l4-4 3 3 5-6" stroke="var(--color-accent-ink)" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
