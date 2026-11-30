"use client";
import { AnimatePresence, motion } from "framer-motion";
import { BookOpen, BriefcaseBusiness, Radio } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { spring } from "@/lib/motion";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/", label: "Markets", icon: Radio },
  { href: "/portfolio", label: "Portfolio", icon: BriefcaseBusiness },
  { href: "/principles", label: "Principles", icon: BookOpen },
] as const;

export function Nav() {
  const pathname = usePathname();
  const count = useStore((s) => s.positions.length);

  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-bg/85 backdrop-blur-xl">
      <ul className="mx-auto grid max-w-[480px] grid-cols-3 px-2 pt-1.5 pb-[max(env(safe-area-inset-bottom),8px)]">
        {ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          const showBadge = href === "/portfolio" && count > 0;
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                aria-label={showBadge ? `${label}, ${count} open position${count === 1 ? "" : "s"}` : undefined}
                className={cn(
                  "relative flex flex-col items-center gap-1 rounded-xl py-2 text-xs font-semibold transition-colors",
                  active ? "text-fg" : "text-fg-3 hover:text-fg-2",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="nav-active"
                    transition={spring.snappy}
                    className="absolute inset-x-5 -top-1.5 h-0.5 rounded-full bg-accent"
                    aria-hidden="true"
                  />
                )}
                <span className="relative">
                  <Icon size={20} aria-hidden="true" />
                  <AnimatePresence>
                    {showBadge && (
                      <motion.span
                        key={count}
                        initial={{ scale: 0.4, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.4, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 600, damping: 18 }}
                        className="absolute -top-1.5 -right-2.5 grid h-4 min-w-4 place-items-center rounded-full bg-accent px-1 text-[11px] font-bold text-accent-ink tabular-nums"
                        aria-hidden="true"
                      >
                        {count}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
