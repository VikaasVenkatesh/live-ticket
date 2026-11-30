import type { Transition } from "framer-motion";

// Seconds. User-caused feedback is fast; system-driven change is slower so it reads as information.
export const duration = {
  press: 0.1,
  fast: 0.14,
  base: 0.22,
  slow: 0.36,
  flash: 0.9,
  hold: 0.7,
} as const;

export const ease = {
  out: [0.16, 1, 0.3, 1],
  in: [0.7, 0, 0.84, 0],
  inOut: [0.65, 0, 0.35, 1],
} as const satisfies Record<string, [number, number, number, number]>;

export const spring = {
  press: { type: "spring", stiffness: 700, damping: 34, mass: 0.5 },
  snappy: { type: "spring", stiffness: 460, damping: 36 },
  gentle: { type: "spring", stiffness: 240, damping: 28 },
  sheet: { type: "spring", stiffness: 380, damping: 38, mass: 0.9 },
  number: { type: "spring", stiffness: 180, damping: 30 },
} as const satisfies Record<string, Transition>;

// Bottom sheet: project where a flick would land (offset + velocity × lookahead) and dismiss past this fraction.
export const sheetPhysics = { lookahead: 0.2, dismissFraction: 0.35 } as const;
