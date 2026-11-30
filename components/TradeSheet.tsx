"use client";
import { useState, useRef, useCallback } from "react";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useTransform,
  PanInfo,
} from "framer-motion";
import { X, ChevronRight, ArrowUp, ArrowDown } from "lucide-react";
import type { Market } from "@/lib/polymarket";
import { formatDollar } from "@/lib/utils";
import { tokens } from "@/lib/tokens";
import { useTradeStore } from "@/hooks/useTradeStore";

type Props = {
  market: Market | null;
  side: "yes" | "no" | null;
  onClose: () => void;
  onFill: (trade: FilledTrade) => void;
};

export type FilledTrade = {
  id: string;
  marketId: string;
  marketTitle: string;
  side: "yes" | "no";
  amount: number;
  price: number;
  payout: number;
  timestamp: number;
};

const QUICK_AMOUNTS = [10, 25, 100];

export function TradeSheet({ market, side, onClose, onFill }: Props) {
  const open = market !== null && side !== null;
  const [amount, setAmount] = useState(25);
  const [confirming, setConfirming] = useState(false);
  const [swipeProgress, setSwipeProgress] = useState(0);
  const dragY = useMotionValue(0);
  const sheetOpacity = useTransform(dragY, [0, 300], [1, 0]);
  const swipeX = useMotionValue(0);
  const confirmBg = useTransform(swipeX, [0, 240], ["#1e2330", "#052e16"]);

  const price = side === "yes" ? (market?.yesPrice ?? 0.5) : (market?.noPrice ?? 0.5);
  const payout = price > 0 ? amount / price : 0;
  const profit = payout - amount;

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.y > 120 || info.velocity.y > 500) {
      onClose();
    } else {
      dragY.set(0);
    }
  };

  const handleSwipeConfirmEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x > 200 || info.velocity.x > 600) {
      executeTrade();
    } else {
      swipeX.set(0);
      setSwipeProgress(0);
    }
  };

  const executeTrade = useCallback(() => {
    if (!market || !side) return;
    const trade: FilledTrade = {
      id: `trade-${Date.now()}`,
      marketId: market.id,
      marketTitle: market.title,
      side,
      amount,
      price,
      payout,
      timestamp: Date.now(),
    };
    onFill(trade);
    onClose();
  }, [market, side, amount, price, payout, onFill, onClose]);

  const SideIcon = side === "yes" ? ArrowUp : ArrowDown;
  const sideColor = side === "yes" ? "var(--up)" : "var(--down)";
  const sideDim = side === "yes" ? "var(--up-dim)" : "var(--down-dim)";

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: tokens.motion.normal }}
            onClick={onClose}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.7)",
              backdropFilter: "blur(4px)",
              zIndex: 40,
            }}
            aria-hidden="true"
          />

          {/* Sheet */}
          <motion.div
            key="sheet"
            role="dialog"
            aria-modal="true"
            aria-label={`Trade ${side?.toUpperCase()} on ${market?.title}`}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={tokens.motion.springSheet}
            drag="y"
            dragConstraints={{ top: 0, bottom: 400 }}
            dragElastic={0.2}
            onDragEnd={handleDragEnd}
            style={{
              y: dragY,
              opacity: sheetOpacity,
              position: "fixed",
              bottom: 0,
              left: 0,
              right: 0,
              background: "var(--surface-raised)",
              borderRadius: "24px 24px 0 0",
              padding: "0 0 max(env(safe-area-inset-bottom), 24px)",
              zIndex: 50,
              maxHeight: "92dvh",
              overflow: "auto",
            }}
          >
            {/* Drag handle */}
            <div
              style={{
                width: 36,
                height: 4,
                background: "var(--border)",
                borderRadius: 9999,
                margin: "12px auto 0",
              }}
              aria-hidden="true"
            />

            {/* Header */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "16px 20px 8px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: "50%",
                    background: sideDim,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <SideIcon size={16} style={{ color: sideColor }} aria-hidden="true" />
                </div>
                <div>
                  <p style={{ margin: 0, fontSize: "11px", color: "var(--text-muted)", fontWeight: 500, letterSpacing: "0.08em" }}>
                    {side?.toUpperCase()} · {Math.round(price * 100)}¢
                  </p>
                  <p
                    style={{
                      margin: 0,
                      fontSize: "13px",
                      fontWeight: 600,
                      color: "var(--text-primary)",
                      maxWidth: 220,
                      overflow: "hidden",
                      whiteSpace: "nowrap",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {market?.title}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                aria-label="Close trade ticket"
                style={{
                  background: "var(--border)",
                  border: "none",
                  borderRadius: "50%",
                  width: 32,
                  height: 32,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  color: "var(--text-secondary)",
                }}
              >
                <X size={16} />
              </button>
            </div>

            {/* Amount */}
            <div style={{ padding: "16px 20px 0" }}>
              <label
                htmlFor="amount-input"
                style={{ display: "block", fontSize: "11px", color: "var(--text-muted)", marginBottom: "8px", fontWeight: 500, letterSpacing: "0.08em" }}
              >
                AMOUNT
              </label>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  background: "var(--surface)",
                  border: "1px solid var(--border)",
                  borderRadius: 14,
                  padding: "12px 16px",
                }}
              >
                <span style={{ color: "var(--text-secondary)", fontSize: "18px", fontWeight: 600 }}>$</span>
                <input
                  id="amount-input"
                  type="number"
                  min={1}
                  step={1}
                  value={amount}
                  onChange={(e) => setAmount(Math.max(1, Number(e.target.value)))}
                  style={{
                    flex: 1,
                    background: "none",
                    border: "none",
                    outline: "none",
                    fontSize: "24px",
                    fontWeight: 700,
                    color: "var(--text-primary)",
                    width: "100%",
                  }}
                />
              </div>

              {/* Quick chips */}
              <div style={{ display: "flex", gap: "8px", marginTop: "10px" }}>
                {QUICK_AMOUNTS.map((amt) => (
                  <motion.button
                    key={amt}
                    whileTap={{ scale: 0.94 }}
                    onClick={() => setAmount(amt)}
                    aria-pressed={amount === amt}
                    style={{
                      flex: 1,
                      padding: "8px",
                      borderRadius: 10,
                      border: `1px solid ${amount === amt ? sideColor : "var(--border)"}`,
                      background: amount === amt ? sideDim : "var(--surface)",
                      color: amount === amt ? sideColor : "var(--text-secondary)",
                      fontSize: "13px",
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    ${amt}
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Payout preview */}
            <div
              style={{
                margin: "16px 20px 0",
                background: "var(--surface)",
                border: "1px solid var(--border)",
                borderRadius: 14,
                padding: "14px 16px",
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "12px",
              }}
            >
              <PayoutRow label="Cost" value={formatDollar(amount)} />
              <PayoutRow label="Payout if correct" value={formatDollar(payout)} highlight />
              <PayoutRow label="Price per share" value={`${Math.round(price * 100)}¢`} />
              <PayoutRow
                label="Profit"
                value={`+${formatDollar(profit)}`}
                color="var(--up)"
              />
            </div>

            {/* Swipe to trade */}
            <div style={{ padding: "20px 20px 0" }}>
              <p style={{ margin: "0 0 10px", fontSize: "11px", color: "var(--text-muted)", textAlign: "center", fontWeight: 500, letterSpacing: "0.08em" }}>
                SWIPE TO CONFIRM
              </p>
              <div
                style={{
                  position: "relative",
                  height: 56,
                  borderRadius: 28,
                  background: "var(--surface)",
                  border: "1px solid var(--border)",
                  overflow: "hidden",
                }}
                role="button"
                aria-label="Swipe right to confirm trade"
              >
                {/* Fill bg */}
                <motion.div
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 0,
                    bottom: 0,
                    width: swipeX,
                    background: confirmBg,
                    pointerEvents: "none",
                  }}
                />
                {/* Track label */}
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "var(--text-muted)",
                    fontSize: "13px",
                    fontWeight: 600,
                    pointerEvents: "none",
                    letterSpacing: "0.06em",
                  }}
                >
                  Swipe to trade →
                </div>
                {/* Thumb */}
                <motion.div
                  drag="x"
                  dragConstraints={{ left: 0, right: 240 }}
                  dragElastic={0.05}
                  style={{
                    x: swipeX,
                    position: "absolute",
                    top: 4,
                    left: 4,
                    width: 48,
                    height: 48,
                    borderRadius: "50%",
                    background: sideColor,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "grab",
                    zIndex: 2,
                  }}
                  onDrag={(_, info) => setSwipeProgress(Math.min(1, info.point.x / 240))}
                  onDragEnd={handleSwipeConfirmEnd}
                  whileTap={{ scale: 1.08 }}
                >
                  <ChevronRight size={22} style={{ color: "#000" }} />
                </motion.div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function PayoutRow({
  label,
  value,
  highlight,
  color,
}: {
  label: string;
  value: string;
  highlight?: boolean;
  color?: string;
}) {
  return (
    <div>
      <p style={{ margin: 0, fontSize: "11px", color: "var(--text-muted)", fontWeight: 500 }}>{label}</p>
      <p
        style={{
          margin: "2px 0 0",
          fontSize: "15px",
          fontWeight: 700,
          color: color ?? (highlight ? "var(--text-primary)" : "var(--text-secondary)"),
        }}
      >
        {value}
      </p>
    </div>
  );
}
