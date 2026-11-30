"use client";
import { Portfolio } from "@/components/Portfolio";
import { Nav } from "@/components/Nav";

export default function PortfolioPage() {
  return (
    <>
      <div style={{ minHeight: "100dvh", background: "var(--bg)" }}>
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
            Portfolio
          </h1>
          <p style={{ margin: "2px 0 0", fontSize: "11px", color: "var(--text-muted)" }}>
            Your open positions
          </p>
        </header>
        <main style={{ maxWidth: 480, margin: "0 auto" }}>
          <Portfolio />
        </main>
      </div>
      <Nav />
    </>
  );
}
