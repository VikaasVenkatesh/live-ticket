import { cn } from "@/lib/utils";

export function LeaguePill({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-md border border-line-strong px-1.5 py-0.5 font-mono text-[11px] font-semibold tracking-wider text-fg-2 uppercase">
      {children}
    </span>
  );
}

export function LiveDot({ className }: { className?: string }) {
  return (
    <span className={cn("relative inline-flex size-2", className)} aria-hidden="true">
      <span className="live-pulse absolute inset-0 rounded-full bg-live" />
      <span className="relative size-2 rounded-full bg-live" />
    </span>
  );
}

export function SkeletonCard() {
  return (
    <div className="rounded-card border border-line bg-surface p-4" aria-hidden="true">
      <div className="flex gap-2">
        <div className="skeleton h-4 w-10 rounded-md" />
        <div className="skeleton h-4 w-24 rounded-md" />
      </div>
      <div className="mt-4 flex items-center justify-between">
        <div className="skeleton h-5 w-44 rounded-md" />
        <div className="skeleton h-7 w-16 rounded-md" />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <div className="skeleton h-12 rounded-control" />
        <div className="skeleton h-12 rounded-control" />
      </div>
    </div>
  );
}
