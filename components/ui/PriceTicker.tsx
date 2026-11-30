"use client";
import { AnimatePresence, motion, type Variants } from "framer-motion";
import { ArrowDown, ArrowUp } from "lucide-react";
import type { PriceTick } from "@/lib/hooks";
import { duration, spring } from "@/lib/motion";
import { cn } from "@/lib/utils";

// Digits roll in the direction the price moved. MotionConfig drops the y offset under reduced motion, leaving a crossfade.
const roll: Variants = {
  enter: (dir?: "up" | "down") => ({ y: dir === "down" ? "-0.8em" : "0.8em", opacity: 0 }),
  center: { y: 0, opacity: 1 },
  exit: (dir?: "up" | "down") => ({ y: dir === "down" ? "0.8em" : "-0.8em", opacity: 0 }),
};

export function PriceTicker({ cents, tick, className }: { cents: number; tick: PriceTick; className?: string }) {
  const dir = tick?.dir;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 font-semibold tabular-nums",
        dir === "up" ? "text-up" : dir === "down" ? "text-down" : "text-fg",
        className,
      )}
    >
      <span className="relative inline-flex overflow-hidden">
        <AnimatePresence initial={false} custom={dir} mode="popLayout">
          <motion.span key={cents} custom={dir} variants={roll} initial="enter" animate="center" exit="exit" transition={spring.snappy}>
            {cents}¢
          </motion.span>
        </AnimatePresence>
      </span>
      <TickArrow dir={dir} />
    </span>
  );
}

/** Shape cue for direction so up/down never relies on red/green alone. Fixed-width slot: no layout shift. */
export function TickArrow({ dir, size = 12 }: { dir?: "up" | "down"; size?: number }) {
  return (
    <span className="inline-flex justify-center" style={{ width: size }} aria-hidden="true">
      <AnimatePresence initial={false} mode="wait">
        {dir && (
          <motion.span
            key={dir}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: duration.fast }}
            className="inline-flex"
          >
            {dir === "up" ? <ArrowUp size={size} strokeWidth={3} /> : <ArrowDown size={size} strokeWidth={3} />}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
