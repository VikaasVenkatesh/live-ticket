"use client";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type Props = {
  price: number;
  prevPrice: number;
  size?: "sm" | "md" | "lg";
  className?: string;
};

export function PriceDisplay({ price, prevPrice, size = "md", className }: Props) {
  const cents = Math.round(price * 100);
  const prevCents = Math.round(prevPrice * 100);
  const dir = cents > prevCents ? "up" : cents < prevCents ? "down" : "flat";
  const [flashKey, setFlashKey] = useState(0);
  const prevRef = useRef(prevCents);

  useEffect(() => {
    if (prevRef.current !== prevCents && dir !== "flat") {
      setFlashKey((k) => k + 1);
      prevRef.current = prevCents;
    }
  }, [prevCents, dir]);

  const textSize = size === "lg" ? "text-2xl font-bold" : size === "md" ? "text-base font-semibold" : "text-sm font-medium";
  const color = dir === "up" ? "text-[var(--up)]" : dir === "down" ? "text-[var(--down)]" : "text-[var(--text-primary)]";
  const flashClass = dir === "up" ? "flash-up" : dir === "down" ? "flash-down" : "";

  return (
    <span
      key={flashKey}
      className={cn(
        textSize,
        color,
        flashClass,
        "tabular-nums rounded px-1 transition-colors duration-200",
        className
      )}
      aria-label={`${cents} cents`}
    >
      {cents}¢
    </span>
  );
}
