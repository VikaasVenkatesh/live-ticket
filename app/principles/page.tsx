"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Nav } from "@/components/Nav";
import { tokens } from "@/lib/tokens";
import { TrendingUp, TrendingDown, Zap, Layers, Eye, Heart } from "lucide-react";

export default function PrinciplesPage() {
  return (
    <>
      <div style={{ minHeight: "100dvh", background: "var(--bg)", paddingBottom: 100 }}>
        <header
          style={{
            position: "sticky",
            top: 0,
            background: "rgba(10,11,13,0.92)",
            backdropFilter: "blur(16px)",
            WebkitBackdropFilter: "blur(16px)",
            borderBottom: "1px solid var(--border)",
            padding: "16px 20px 12px",
            zIndex: 20,
          }}
        >
          <h1 style={{ margin: 0, fontSize: "18px", fontWeight: 800, letterSpacing: "-0.02em" }}>
            Motion Principles
          </h1>
          <p style={{ margin: "2px 0 0", fontSize: "11px", color: "var(--text-muted)" }}>
            The rules that make every interaction feel right
          </p>
        </header>

        <main style={{ maxWidth: 480, margin: "0 auto", padding: "20px 16px" }}>
          <Intro />
          <Section
            icon={Zap}
            title="Speed hierarchy"
            description="Animations serve the user's mental model, not decoration. Fast for state changes the user caused; slower for system-driven transitions."
          >
            <SpeedDemo />
          </Section>

          <Section
            icon={Layers}
            title="Spring physics"
            description="Springs over durations. A spring defined by stiffness + damping produces motion that naturally decelerates to rest — no easing curves needed."
          >
            <SpringDemo />
          </Section>

          <Section
            icon={TrendingUp}
            title="Price flash + roll"
            description="When a price ticks up or down, two signals fire: a background flash (color) and a vertical roll (position). Never jarring — the flash decays over 600ms."
          >
            <PriceTickDemo />
          </Section>

          <Section
            icon={Eye}
            title="Reduced motion"
            description="prefers-reduced-motion removes decorative animations but preserves layout transitions. The UI is fully usable — not just static."
          >
            <ReducedMotionNote />
          </Section>

          <Section
            icon={Heart}
            title="Accessibility cues"
            description="Color is never the only signal. Up/down is communicated with arrows + icons + ARIA labels. Focus states are always visible."
          >
            <AccessibilityDemo />
          </Section>

          <TokenTable />
        </main>
      </div>
      <Nav />
    </>
  );
}

function Intro() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...tokens.motion.spring }}
      style={{
        background: "var(--surface)",
        border: "1px solid var(--border)",
        borderRadius: 20,
        padding: "20px",
        marginBottom: "20px",
      }}
    >
      <p style={{ margin: 0, fontSize: "13px", lineHeight: 1.65, color: "var(--text-secondary)" }}>
        I built BigShot Bets — a live sports arbitrage platform across 50+ sportsbooks — and a Polymarket
        copy-trading app. Both shipped fast but felt generic. Live Ticket is the trading experience I
        wish those products had: every micro-interaction earned, no jank, nothing gratuitous.
      </p>
      <p style={{ margin: "10px 0 0", fontSize: "13px", lineHeight: 1.65, color: "var(--text-secondary)" }}>
        These are the five principles that guide every animated element in this app.
      </p>
    </motion.div>
  );
}

function Section({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: React.ComponentType<{ size?: number; style?: React.CSSProperties }>;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={tokens.motion.springGentle}
      style={{ marginBottom: "24px" }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "10px" }}>
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: 10,
            background: "var(--accent-dim)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <Icon size={16} style={{ color: "var(--accent)" }} />
        </div>
        <div>
          <h2 style={{ margin: 0, fontSize: "15px", fontWeight: 700, color: "var(--text-primary)" }}>
            {title}
          </h2>
          <p style={{ margin: "2px 0 0", fontSize: "12px", color: "var(--text-muted)", lineHeight: 1.4 }}>
            {description}
          </p>
        </div>
      </div>
      <div
        style={{
          background: "var(--surface)",
          border: "1px solid var(--border)",
          borderRadius: 16,
          padding: "16px",
        }}
      >
        {children}
      </div>
    </motion.section>
  );
}

function SpeedDemo() {
  const [key, setKey] = useState(0);
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "10px", marginBottom: "12px" }}>
        {[
          { label: "Fast (120ms)", ms: 120, name: "Button tap" },
          { label: "Normal (200ms)", ms: 200, name: "Sheet open" },
          { label: "Slow (350ms)", ms: 350, name: "Page enter" },
        ].map(({ label, ms, name }) => (
          <div key={label} style={{ textAlign: "center" }}>
            <motion.div
              key={key + label}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: ms / 1000, ease: tokens.motion.easeOut }}
              style={{
                height: 48,
                background: "var(--accent-dim)",
                borderRadius: 10,
                marginBottom: "6px",
                border: "1px solid var(--accent)30",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "11px",
                color: "var(--accent)",
                fontWeight: 600,
              }}
            >
              {ms}ms
            </motion.div>
            <p style={{ margin: 0, fontSize: "10px", color: "var(--text-muted)" }}>{name}</p>
          </div>
        ))}
      </div>
      <button
        onClick={() => setKey((k) => k + 1)}
        style={{
          width: "100%",
          padding: "10px",
          borderRadius: 10,
          background: "var(--surface-raised)",
          border: "1px solid var(--border)",
          color: "var(--text-secondary)",
          fontSize: "13px",
          fontWeight: 600,
          cursor: "pointer",
        }}
      >
        Replay ↻
      </button>
    </div>
  );
}

function SpringDemo() {
  const [pos, setPos] = useState(0);
  return (
    <div>
      <p style={{ margin: "0 0 12px", fontSize: "12px", color: "var(--text-muted)" }}>
        Tap to toggle — watch the deceleration
      </p>
      <div
        style={{
          height: 60,
          background: "var(--surface-raised)",
          borderRadius: 14,
          position: "relative",
          cursor: "pointer",
          border: "1px solid var(--border)",
        }}
        onClick={() => setPos((p) => (p === 0 ? 1 : 0))}
        role="button"
        aria-label="Toggle spring demo"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") setPos((p) => (p === 0 ? 1 : 0)); }}
      >
        <motion.div
          animate={{ x: pos === 0 ? 8 : "calc(100% - 56px)" }}
          transition={{ type: "spring", stiffness: 400, damping: 35 }}
          style={{
            width: 48,
            height: 44,
            top: 8,
            position: "absolute",
            borderRadius: 10,
            background: "var(--accent)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "11px",
            fontWeight: 700,
            color: "#000",
          }}
        >
          {pos === 0 ? "Snap!" : "Back!"}
        </motion.div>
      </div>
      <p style={{ margin: "10px 0 0", fontSize: "11px", color: "var(--text-muted)", lineHeight: 1.4 }}>
        stiffness: 400 · damping: 35 — snappy, never bouncy. For the bottom sheet: stiffness 320, damping 32.
      </p>
    </div>
  );
}

function PriceTickDemo() {
  const [price, setPrice] = useState({ value: 54, dir: "flat" as "up" | "down" | "flat", key: 0 });

  const tick = (dir: "up" | "down") => {
    setPrice((p) => ({
      value: dir === "up" ? Math.min(98, p.value + 3) : Math.max(2, p.value - 3),
      dir,
      key: p.key + 1,
    }));
  };

  return (
    <div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "20px",
          marginBottom: "16px",
        }}
      >
        <button
          onClick={() => tick("down")}
          aria-label="Tick price down"
          style={{
            width: 44,
            height: 44,
            borderRadius: "50%",
            background: "var(--down-dim)",
            border: "1px solid var(--down)30",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
          }}
        >
          <TrendingDown size={18} style={{ color: "var(--down)" }} />
        </button>

        <span
          key={price.key}
          className={price.dir === "up" ? "flash-up" : price.dir === "down" ? "flash-down" : ""}
          style={{
            fontSize: "36px",
            fontWeight: 800,
            color: price.dir === "up" ? "var(--up)" : price.dir === "down" ? "var(--down)" : "var(--text-primary)",
            tabularNums: "tabular-nums",
            padding: "0 8px",
            borderRadius: 10,
            transition: "color 0.2s",
            fontVariantNumeric: "tabular-nums",
          } as React.CSSProperties}
        >
          {price.value}¢
        </span>

        <button
          onClick={() => tick("up")}
          aria-label="Tick price up"
          style={{
            width: 44,
            height: 44,
            borderRadius: "50%",
            background: "var(--up-dim)",
            border: "1px solid var(--up)30",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
          }}
        >
          <TrendingUp size={18} style={{ color: "var(--up)" }} />
        </button>
      </div>
      <p style={{ margin: 0, fontSize: "11px", color: "var(--text-muted)", lineHeight: 1.5, textAlign: "center" }}>
        Flash: 600ms background decay. Color: transitions in 200ms. Both fire on tick.
      </p>
    </div>
  );
}

function ReducedMotionNote() {
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
        <div style={{ background: "var(--surface-raised)", borderRadius: 12, padding: "12px" }}>
          <p style={{ margin: "0 0 6px", fontSize: "11px", fontWeight: 700, color: "var(--accent)", letterSpacing: "0.06em" }}>MOTION ON</p>
          <p style={{ margin: 0, fontSize: "11px", color: "var(--text-secondary)", lineHeight: 1.4 }}>
            Springs, flashes, rolls, fill animation, sheet entrance
          </p>
        </div>
        <div style={{ background: "var(--surface-raised)", borderRadius: 12, padding: "12px" }}>
          <p style={{ margin: "0 0 6px", fontSize: "11px", fontWeight: 700, color: "var(--gold)", letterSpacing: "0.06em" }}>MOTION OFF</p>
          <p style={{ margin: 0, fontSize: "11px", color: "var(--text-secondary)", lineHeight: 1.4 }}>
            Instant transitions, no flashes, layout still responds
          </p>
        </div>
      </div>
      <p style={{ margin: "12px 0 0", fontSize: "11px", color: "var(--text-muted)", lineHeight: 1.4 }}>
        Every animation uses CSS <code style={{ background: "var(--surface-raised)", padding: "1px 4px", borderRadius: 4 }}>@media (prefers-reduced-motion: reduce)</code>{" "}
        and Framer Motion's built-in reduced motion awareness. The experience degrades gracefully — it doesn't break.
      </p>
    </div>
  );
}

function AccessibilityDemo() {
  return (
    <div>
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        <Row label="Price up" color="var(--up)" icon={<TrendingUp size={14} />} ariaLabel="price rising" />
        <Row label="Price down" color="var(--down)" icon={<TrendingDown size={14} />} ariaLabel="price falling" />
        <Row label="Neutral" color="var(--text-muted)" icon={<span style={{ fontSize: 14 }}>–</span>} ariaLabel="price stable" />
      </div>
      <p style={{ margin: "12px 0 0", fontSize: "11px", color: "var(--text-muted)", lineHeight: 1.4 }}>
        Color + icon + ARIA label: three distinct channels. No colorblind user misses a tick direction.
      </p>
    </div>
  );
}

function Row({ label, color, icon, ariaLabel }: { label: string; color: string; icon: React.ReactNode; ariaLabel: string }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "10px",
        background: "var(--surface-raised)",
        padding: "10px 12px",
        borderRadius: 10,
      }}
    >
      <span aria-label={ariaLabel} style={{ color, display: "flex", alignItems: "center" }}>{icon}</span>
      <span style={{ flex: 1, fontSize: "13px", color: "var(--text-secondary)" }}>{label}</span>
      <code style={{ fontSize: "11px", color, background: "rgba(0,0,0,0.3)", padding: "2px 6px", borderRadius: 5 }}>
        {color}
      </code>
    </div>
  );
}

function TokenTable() {
  const rows = [
    { token: "spring", value: "stiffness 400, damping 35", use: "Buttons, chips" },
    { token: "springGentle", value: "stiffness 260, damping 28", use: "Card entrances" },
    { token: "springSheet", value: "stiffness 320, damping 32", use: "Bottom sheet" },
    { token: "fast", value: "120ms", use: "Button tap feedback" },
    { token: "normal", value: "200ms", use: "State transitions" },
    { token: "slow", value: "350ms", use: "Page entrances" },
    { token: "easeOut", value: "[0, 0, 0.2, 1]", use: "Entrances" },
    { token: "easeIn", value: "[0.4, 0, 1, 1]", use: "Exits" },
  ];

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={tokens.motion.springGentle}
    >
      <h2 style={{ margin: "0 0 12px", fontSize: "15px", fontWeight: 700, color: "var(--text-primary)" }}>
        Token reference
      </h2>
      <div
        style={{
          background: "var(--surface)",
          border: "1px solid var(--border)",
          borderRadius: 16,
          overflow: "hidden",
        }}
      >
        {rows.map((r, i) => (
          <div
            key={r.token}
            style={{
              display: "grid",
              gridTemplateColumns: "auto 1fr auto",
              gap: "10px",
              padding: "10px 14px",
              borderBottom: i < rows.length - 1 ? "1px solid var(--border)" : "none",
              alignItems: "center",
            }}
          >
            <code style={{ fontSize: "12px", color: "var(--accent)", fontWeight: 600 }}>{r.token}</code>
            <span style={{ fontSize: "11px", color: "var(--text-secondary)" }}>{r.value}</span>
            <span style={{ fontSize: "10px", color: "var(--text-muted)", textAlign: "right" }}>{r.use}</span>
          </div>
        ))}
      </div>
    </motion.section>
  );
}
