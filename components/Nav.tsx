"use client";
import { motion } from "framer-motion";
import { TrendingUp, Briefcase, FileText } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { tokens } from "@/lib/tokens";

const NAV = [
  { href: "/", label: "Markets", icon: TrendingUp },
  { href: "/portfolio", label: "Portfolio", icon: Briefcase },
  { href: "/principles", label: "Design", icon: FileText },
];

export function Nav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main navigation"
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        background: "rgba(10,11,13,0.9)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        borderTop: "1px solid var(--border)",
        paddingBottom: "max(env(safe-area-inset-bottom, 0px), 8px)",
        zIndex: 30,
      }}
    >
      <ul
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          listStyle: "none",
          margin: 0,
          padding: "4px 0 0",
        }}
      >
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "3px",
                  padding: "8px 4px",
                  textDecoration: "none",
                  color: active ? "var(--accent)" : "var(--text-muted)",
                  transition: "color 0.15s",
                }}
              >
                <div style={{ position: "relative" }}>
                  {active && (
                    <motion.div
                      layoutId="nav-indicator"
                      transition={tokens.motion.springGentle}
                      style={{
                        position: "absolute",
                        inset: "-4px -6px",
                        background: "var(--accent-dim)",
                        borderRadius: 10,
                        zIndex: -1,
                      }}
                    />
                  )}
                  <Icon size={20} aria-hidden="true" />
                </div>
                <span style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.04em" }}>
                  {label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
