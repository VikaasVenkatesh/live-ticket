"use client";
import { AnimatePresence, motion, useDragControls, type PanInfo } from "framer-motion";
import { useEffect, useRef } from "react";
import { useReduceMotion } from "@/lib/hooks";
import { duration, sheetPhysics, spring } from "@/lib/motion";

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

type Props = {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  /** Rendered inside the drag zone, under the grip. */
  header: React.ReactNode;
  children: React.ReactNode;
};

export function BottomSheet({ open, onClose, labelledBy, header, children }: Props) {
  const reduce = useReduceMotion();
  const drag = useDragControls();
  const sheetRef = useRef<HTMLDivElement>(null);

  // Focus moves into the sheet on open and back to the trigger on close; the page behind stops scrolling.
  useEffect(() => {
    if (!open) return;
    const trigger = document.activeElement as HTMLElement | null;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    const raf = requestAnimationFrame(() => {
      const el = sheetRef.current;
      (el?.querySelector<HTMLElement>("[data-autofocus]") ?? el)?.focus({ preventScroll: true });
    });
    return () => {
      cancelAnimationFrame(raf);
      document.body.style.overflow = overflow;
      trigger?.focus({ preventScroll: true });
    };
  }, [open]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      onClose();
      return;
    }
    if (e.key !== "Tab" || !sheetRef.current) return;
    const nodes = [...sheetRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)];
    if (nodes.length === 0) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    const active = document.activeElement;
    if (e.shiftKey && (active === first || active === sheetRef.current)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  };

  // Dismiss on where the gesture is heading, not where the finger stopped: a short fast flick closes, a slow long drag that settles back doesn't.
  const onDragEnd = (_: unknown, info: PanInfo) => {
    const height = sheetRef.current?.offsetHeight ?? 600;
    const projected = info.offset.y + info.velocity.y * sheetPhysics.lookahead;
    if (projected > height * sheetPhysics.dismissFraction) onClose();
  };

  const variants = reduce
    ? { hidden: { opacity: 0 }, shown: { opacity: 1 } }
    : { hidden: { y: "100%" }, shown: { y: 0 } };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="scrim"
            className="fixed inset-0 z-40 bg-black/65"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: duration.base }}
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.div
            key="sheet"
            ref={sheetRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={labelledBy}
            tabIndex={-1}
            onKeyDown={onKeyDown}
            variants={variants}
            initial="hidden"
            animate="shown"
            exit="hidden"
            transition={reduce ? { duration: duration.base } : spring.sheet}
            drag="y"
            dragControls={drag}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.04, bottom: 0.9 }}
            dragSnapToOrigin
            onDragEnd={onDragEnd}
            className="fixed inset-x-0 bottom-0 z-50 mx-auto max-h-[92dvh] max-w-[480px] overflow-y-auto rounded-t-sheet border-t border-line-strong bg-raised pb-[max(env(safe-area-inset-bottom),20px)] shadow-[0_-24px_64px_rgb(0_0_0/0.55)] outline-none"
          >
            <div className="cursor-grab touch-none active:cursor-grabbing" onPointerDown={(e) => drag.start(e)}>
              <div className="flex justify-center pt-2.5 pb-1" aria-hidden="true">
                <span className="h-1.5 w-10 rounded-full bg-line-strong" />
              </div>
              {header}
            </div>
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
