import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function formatUsd(n: number) {
  return usd.format(n);
}

export function formatSignedUsd(n: number) {
  const s = usd.format(Math.abs(n));
  return n > 0.004 ? `+${s}` : n < -0.004 ? `−${s}` : s;
}

export function formatSignedPct(n: number) {
  const s = `${Math.abs(n * 100).toFixed(1)}%`;
  return n > 0.0004 ? `+${s}` : n < -0.0004 ? `−${s}` : s;
}

export function formatVolume(n: number) {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `$${Math.round(n / 1_000)}K`;
  return `$${Math.round(n)}`;
}

export function toCents(p: number) {
  return Math.round(p * 100);
}
