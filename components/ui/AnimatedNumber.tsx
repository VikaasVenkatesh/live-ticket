"use client";
import { motion, useSpring, useTransform } from "framer-motion";
import { useEffect } from "react";
import { useReduceMotion } from "@/lib/hooks";
import { spring } from "@/lib/motion";
import { cn } from "@/lib/utils";

/** Counts toward the new value on a spring; jumps straight there under reduced motion. */
export function AnimatedNumber({
  value,
  format,
  className,
}: {
  value: number;
  format: (n: number) => string;
  className?: string;
}) {
  const reduce = useReduceMotion();
  const mv = useSpring(value, { stiffness: spring.number.stiffness, damping: spring.number.damping });
  useEffect(() => {
    if (reduce) mv.jump(value);
    else mv.set(value);
  }, [value, reduce, mv]);
  const text = useTransform(mv, format);
  return <motion.span className={cn("tabular-nums", className)}>{text}</motion.span>;
}
