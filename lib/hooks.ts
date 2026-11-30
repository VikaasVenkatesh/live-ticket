"use client";
import { useReducedMotionConfig } from "framer-motion";
import { useEffect, useState } from "react";

/** True when the OS asks for reduced motion, or a <MotionConfig reducedMotion="always"> preview is active. */
export function useReduceMotion() {
  return Boolean(useReducedMotionConfig());
}

export type PriceTick = { dir: "up" | "down"; n: number } | null;

/** Direction of the latest price change, held for `holdMs` so the cue is readable, then cleared. */
export function usePriceTick(cents: number, holdMs = 1600): PriceTick {
  const [last, setLast] = useState(cents);
  const [tick, setTick] = useState<PriceTick>(null);
  if (cents !== last) {
    setLast(cents);
    setTick({ dir: cents > last ? "up" : "down", n: (tick?.n ?? 0) + 1 });
  }
  useEffect(() => {
    if (!tick) return;
    const t = setTimeout(() => setTick(null), holdMs);
    return () => clearTimeout(t);
  }, [tick, holdMs]);
  return tick;
}
