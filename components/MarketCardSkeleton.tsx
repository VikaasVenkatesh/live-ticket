"use client";
import { motion } from "framer-motion";

export function MarketCardSkeleton({ index }: { index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: index * 0.05 }}
      style={{
        background: "var(--surface)",
        border: "1px solid var(--border)",
        borderRadius: "20px",
        padding: "16px",
        display: "flex",
        flexDirection: "column",
        gap: "12px",
      }}
      aria-hidden="true"
    >
      <div style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
        <Bone width={24} height={24} radius={6} />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "6px" }}>
          <Bone width="80%" height={13} />
          <Bone width="60%" height={13} />
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
        <Bone height={52} radius={12} />
        <Bone height={52} radius={12} />
      </div>
      <Bone height={1} />
    </motion.div>
  );
}

function Bone({
  width = "100%",
  height = 16,
  radius = 6,
}: {
  width?: number | string;
  height?: number;
  radius?: number;
}) {
  return (
    <div
      style={{
        width,
        height,
        borderRadius: radius,
        background: "linear-gradient(90deg, var(--surface-raised) 25%, #1e2534 50%, var(--surface-raised) 75%)",
        backgroundSize: "200% 100%",
        animation: "shimmer 1.4s infinite linear",
      }}
    />
  );
}
