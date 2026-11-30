"use client";
import { motion, AnimatePresence } from "framer-motion";
import { TrendingUp, TrendingDown } from "lucide-react";
import { useTradeStore } from "@/hooks/useTradeStore";
import { Sparkline } from "./Sparkline";
import { formatDollar, formatPct } from "@/lib/utils";
import { tokens } from "@/lib/tokens";

export function Portfolio() {
  const { positions } = useTradeStore();

  const totalPnl = positions.reduce((s, p) => s + p.pnl, 0);
  const totalValue = positions.reduce((s, p) => s + p.currentPrice * (p.amount / p.price), 0);

  return (
    <div style={{ padding: "0 16px 100px" }}>
      {/* Summary */}
      {positions.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            background: "var(--surface)",
            border: "1px solid var(--border)",
            borderRadius: 20,
            padding: "16px",
            marginBottom: "16px",
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "12px",
          }}
        >
          <SummaryItem label="Portfolio value" value={formatDollar(totalValue)} />
          <SummaryItem
            label="Total P&L"
            value={(totalPnl >= 0 ? "+" : "") + formatDollar(totalPnl)}
            color={totalPnl >= 0 ? "var(--up)" : "var(--down)"}
          />
        </motion.div>
      )}

      {/* Positions */}
      <AnimatePresence>
        {positions.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{
              textAlign: "center",
              padding: "60px 20px",
              color: "var(--text-muted)",
            }}
          >
            <p style={{ margin: 0, fontSize: "32px" }}>📋</p>
            <p style={{ margin: "12px 0 0", fontSize: "15px", fontWeight: 600, color: "var(--text-secondary)" }}>
              No positions yet
            </p>
            <p style={{ margin: "4px 0 0", fontSize: "13px" }}>
              Trade from the Markets tab to build your book
            </p>
          </motion.div>
        ) : (
          positions.map((p, i) => <PositionCard key={p.id} position={p} index={i} />)
        )}
      </AnimatePresence>
    </div>
  );
}

function PositionCard({ position: p, index }: { position: ReturnType<typeof useTradeStore>["positions"][number]; index: number }) {
  const pnlPct = p.price > 0 ? (p.currentPrice - p.price) / p.price : 0;
  const isUp = p.pnl >= 0;

  return (
    <motion.article
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20, height: 0 }}
      transition={{ ...tokens.motion.spring, delay: index * 0.04 }}
      style={{
        background: "var(--surface)",
        border: "1px solid var(--border)",
        borderRadius: 20,
        padding: "14px 16px",
        marginBottom: "10px",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "8px" }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "4px" }}>
            <span
              style={{
                fontSize: "10px",
                fontWeight: 700,
                letterSpacing: "0.08em",
                color: p.side === "yes" ? "var(--up)" : "var(--down)",
                background: p.side === "yes" ? "var(--up-dim)" : "var(--down-dim)",
                padding: "2px 6px",
                borderRadius: 6,
              }}
            >
              {p.side.toUpperCase()}
            </span>
            <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>
              {Math.round(p.price * 100)}¢ avg
            </span>
          </div>
          <p
            style={{
              margin: 0,
              fontSize: "13px",
              fontWeight: 600,
              color: "var(--text-primary)",
              overflow: "hidden",
              whiteSpace: "nowrap",
              textOverflow: "ellipsis",
            }}
          >
            {p.marketTitle}
          </p>
        </div>
        <div style={{ textAlign: "right", flexShrink: 0 }}>
          <motion.p
            key={Math.round(p.pnl * 100)}
            initial={{ opacity: 0.6 }}
            animate={{ opacity: 1 }}
            style={{
              margin: 0,
              fontSize: "16px",
              fontWeight: 700,
              color: isUp ? "var(--up)" : "var(--down)",
            }}
          >
            {isUp ? "+" : ""}{formatDollar(p.pnl)}
          </motion.p>
          <div style={{ display: "flex", alignItems: "center", gap: "3px", justifyContent: "flex-end", marginTop: "2px" }}>
            {isUp
              ? <TrendingUp size={11} style={{ color: "var(--up)" }} aria-label="profit" />
              : <TrendingDown size={11} style={{ color: "var(--down)" }} aria-label="loss" />}
            <span style={{ fontSize: "11px", color: isUp ? "var(--up)" : "var(--down)", fontWeight: 600 }}>
              {isUp ? "+" : ""}{formatPct(pnlPct)}
            </span>
          </div>
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "10px", paddingTop: "10px", borderTop: "1px solid var(--border)" }}>
        <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>
          {formatDollar(p.amount)} risked · current {Math.round(p.currentPrice * 100)}¢
        </span>
        <Sparkline data={Array.from({ length: 15 }, (_, i) => p.price + (p.currentPrice - p.price) * (i / 14) + (Math.random() - 0.5) * 0.03)} width={60} height={20} />
      </div>
    </motion.article>
  );
}

function SummaryItem({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div>
      <p style={{ margin: 0, fontSize: "11px", color: "var(--text-muted)", fontWeight: 500 }}>{label}</p>
      <p style={{ margin: "3px 0 0", fontSize: "18px", fontWeight: 700, color: color ?? "var(--text-primary)" }}>
        {value}
      </p>
    </div>
  );
}
