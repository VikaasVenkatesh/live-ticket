"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Undo2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { spring } from "@/lib/motion";
import { store, useStore } from "@/lib/store";
import { formatUsd, toCents } from "@/lib/utils";

const FILLED_MS = 6_000;
const CANCELLED_MS = 2_500;

export function Toaster() {
  const toast = useStore((s) => s.toast);
  const [paused, setPaused] = useState(false);

  // Auto-dismiss pauses while the toast is hovered or focused, so Undo is never snatched away mid-reach.
  useEffect(() => {
    if (!toast || paused) return;
    const t = setTimeout(() => store.dismissToast(toast.id), toast.kind === "filled" ? FILLED_MS : CANCELLED_MS);
    return () => clearTimeout(t);
  }, [toast, paused]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-[calc(74px+env(safe-area-inset-bottom))] z-[60] mx-auto max-w-[480px] px-4"
    >
      <AnimatePresence mode="popLayout">
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ y: 28, opacity: 0, scale: 0.96 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 12, opacity: 0, scale: 0.98 }}
            transition={spring.snappy}
            onPointerEnter={() => setPaused(true)}
            onPointerLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
            className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-line-strong bg-raised/95 p-3 pr-2 shadow-[0_16px_48px_rgb(0_0_0/0.5)] backdrop-blur-xl"
          >
            {toast.kind === "filled" ? (
              <>
                <FillCheck />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-fg">Order filled</p>
                  <p className="truncate text-xs text-fg-2">
                    {formatUsd(toast.amount)} of {toast.label} at {toCents(toast.price)}¢ ·{" "}
                    <Link href="/portfolio" className="text-accent underline-offset-2 hover:underline">
                      View
                    </Link>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => store.undo(toast.positionId)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-chip border border-line-strong px-3 text-sm font-semibold text-fg transition-colors hover:bg-line"
                >
                  <Undo2 size={14} aria-hidden="true" /> Undo
                </button>
              </>
            ) : (
              <p className="px-1 py-1.5 text-sm text-fg-2">Order for {toast.label} cancelled</p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function FillCheck() {
  return (
    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-accent-ink" aria-hidden="true">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <motion.path
          d="M5 12.5l4.5 4.5L19 7.5"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.35, delay: 0.08, ease: "easeOut" }}
        />
      </svg>
    </span>
  );
}
