"use client";
import { animate, motion, useMotionValue, useTransform, type PanInfo } from "framer-motion";
import { Check, ChevronsRight } from "lucide-react";
import { useId, useLayoutEffect, useRef, useState } from "react";
import { duration, spring } from "@/lib/motion";

const THUMB = 48;
const INSET = 4;

type Props = {
  onConfirm: () => void;
  disabled?: boolean;
  done?: boolean;
  label: string;
  doneLabel: string;
};

/**
 * Pointer: drag the thumb to the end (or flick it past halfway).
 * Keyboard and switch users: hold Enter or Space; releasing early cancels.
 */
export function SwipeToConfirm({ onConfirm, disabled, done, label, doneLabel }: Props) {
  const hintId = useId();
  const trackRef = useRef<HTMLDivElement>(null);
  const [max, setMax] = useState(0);
  const x = useMotionValue(0);
  const progress = useTransform(x, (v) => (max > 0 ? Math.min(1, Math.max(0, v / max)) : 0));
  const fillX = useTransform(progress, (p) => `${(p - 1) * 100}%`);
  const labelOpacity = useTransform(progress, [0, 0.45], [1, 0]);
  const hold = useRef<{ stop: () => void } | null>(null);
  const holdCancelled = useRef(false);

  useLayoutEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const measure = () => setMax(el.clientWidth - THUMB - INSET * 2);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const complete = () => {
    animate(x, max, spring.snappy);
    onConfirm();
  };
  const reset = () => animate(x, 0, spring.snappy);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const v = x.get();
    if (v >= max * 0.9 || (info.velocity.x > 800 && v > max * 0.45)) complete();
    else reset();
  };

  const isHoldKey = (e: React.KeyboardEvent) => e.key === "Enter" || e.key === " ";

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!isHoldKey(e)) return;
    e.preventDefault();
    if (e.repeat || hold.current || done || disabled) return;
    holdCancelled.current = false;
    const remaining = max > 0 ? 1 - x.get() / max : 1;
    const anim = animate(x, max, { duration: duration.hold * remaining, ease: "linear" });
    hold.current = anim;
    anim.then(() => {
      hold.current = null;
      if (!holdCancelled.current) onConfirm();
    });
  };

  const onKeyUp = (e: React.KeyboardEvent) => {
    if (!isHoldKey(e) || !hold.current) return;
    holdCancelled.current = true;
    hold.current.stop();
    hold.current = null;
    reset();
  };

  return (
    <div>
      <div ref={trackRef} className="relative h-14 overflow-hidden rounded-full border border-line bg-surface select-none">
        <motion.div aria-hidden="true" className="absolute inset-0 rounded-full bg-accent/20" style={{ x: fillX }} />
        <motion.span
          aria-hidden="true"
          style={{ opacity: done ? 0 : labelOpacity }}
          className="absolute inset-0 grid place-items-center pl-8 text-sm font-semibold text-fg-2"
        >
          {label}
        </motion.span>
        {done && (
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 grid place-items-center pr-8 text-sm font-bold text-accent"
          >
            {doneLabel}
          </motion.span>
        )}
        <motion.button
          type="button"
          drag={done || disabled ? false : "x"}
          dragConstraints={{ left: 0, right: max }}
          dragElastic={0}
          dragMomentum={false}
          onDragEnd={onDragEnd}
          onKeyDown={onKeyDown}
          onKeyUp={onKeyUp}
          onBlur={() => hold.current && onKeyUp({ key: "Enter" } as React.KeyboardEvent)}
          disabled={disabled}
          aria-disabled={done || undefined}
          aria-label={done ? doneLabel : `${label}. Hold Enter or Space to confirm.`}
          aria-describedby={hintId}
          whileTap={{ scale: 0.94 }}
          style={{ x, top: INSET, left: INSET, width: THUMB, height: THUMB }}
          className="absolute grid touch-none cursor-grab place-items-center rounded-full bg-accent text-accent-ink shadow-[0_4px_16px_rgb(200_245_60/0.35)] active:cursor-grabbing disabled:cursor-not-allowed disabled:opacity-40"
        >
          {done ? <Check size={22} strokeWidth={3} /> : <ChevronsRight size={22} strokeWidth={2.5} />}
        </motion.button>
      </div>
      <p id={hintId} className="mt-2 text-center text-xs text-fg-3">
        Swipe right, or hold Enter / Space. Orders are simulated.
      </p>
    </div>
  );
}
