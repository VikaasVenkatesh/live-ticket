// Design tokens — single source of truth for color, spacing, radius, type, motion
export const tokens = {
  color: {
    bg: "#0a0b0d",
    surface: "#111318",
    surfaceRaised: "#181c24",
    border: "#1e2330",
    borderSubtle: "#16192050",
    textPrimary: "#f0f2f7",
    textSecondary: "#8892a4",
    textMuted: "#4a5568",
    accent: "#4f8ef7",
    accentDim: "#1e3a6e",
    up: "#22c55e",
    upDim: "#052e16",
    down: "#ef4444",
    downDim: "#2d0a0a",
    gold: "#f59e0b",
  },
  radius: {
    sm: "6px",
    md: "12px",
    lg: "20px",
    xl: "28px",
    full: "9999px",
  },
  motion: {
    // Spring physics — snappy but not bouncy
    spring: { type: "spring", stiffness: 400, damping: 35 } as const,
    springGentle: { type: "spring", stiffness: 260, damping: 28 } as const,
    springSheet: { type: "spring", stiffness: 320, damping: 32 } as const,
    // Timing
    fast: 0.12,
    normal: 0.2,
    slow: 0.35,
    // Easings
    easeOut: [0.0, 0.0, 0.2, 1] as [number, number, number, number],
    easeIn: [0.4, 0.0, 1.0, 1] as [number, number, number, number],
    easeInOut: [0.4, 0.0, 0.2, 1] as [number, number, number, number],
  },
};
