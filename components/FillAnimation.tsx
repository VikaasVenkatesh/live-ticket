"use client";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, Undo2 } from "lucide-react";
import { tokens } from "@/lib/tokens";
import type { FilledTrade } from "./TradeSheet";
import { formatDollar } from "@/lib/utils";

type Props = {
  trade: FilledTrade | null;
  onUndo: () => void;
  onDismiss: () => void;
};

export function FillAnimation({ trade, onUndo, onDismiss }: Props) {
  return (
    <AnimatePresence>
      {trade && (
        <motion.div
          key={trade.id}
          initial={{ y: 80, opacity: 0, scale: 0.9 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 80, opacity: 0, scale: 0.9 }}
          transition={tokens.motion.spring}
          role="status"
          aria-live="polite"
          aria-label={`Order filled: ${trade.side.toUpperCase()} ${formatDollar(trade.amount)} on ${trade.marketTitle}`}
          style={{
            position: "fixed",
            bottom: "max(env(safe-area-inset-bottom, 0px) + 90px, 100px)",
            left: "16px",
            right: "16px",
            background: "var(--surface-raised)",
            border: "1px solid var(--up)",
            borderRadius: "16px",
            padding: "14px 16px",
            display: "flex",
            alignItems: "center",
            gap: "12px",
            zIndex: 60,
            boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
          }}
        >
          <motion.div
            initial={{ scale: 0, rotate: -45 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ ...tokens.motion.spring, delay: 0.1 }}
          >
            <CheckCircle size={22} style={{ color: "var(--up)", flexShrink: 0 }} />
          </motion.div>
          <div style={{ flex: 1 }}>
            <p style={{ margin: 0, fontSize: "13px", fontWeight: 700, color: "var(--text-primary)" }}>
              Order filled ·{" "}
              <span style={{ color: trade.side === "yes" ? "var(--up)" : "var(--down)" }}>
                {trade.side.toUpperCase()}
              </span>
            </p>
            <p style={{ margin: "2px 0 0", fontSize: "12px", color: "var(--text-secondary)" }}>
              {formatDollar(trade.amount)} → {formatDollar(trade.payout)} payout
            </p>
          </div>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => { onUndo(); onDismiss(); }}
            aria-label="Undo trade"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "4px",
              padding: "6px 12px",
              borderRadius: 8,
              background: "var(--accent-dim)",
              border: "1px solid var(--accent)",
              color: "var(--accent)",
              fontSize: "12px",
              fontWeight: 600,
              cursor: "pointer",
              flexShrink: 0,
            }}
          >
            <Undo2 size={12} aria-hidden="true" />
            Undo
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
