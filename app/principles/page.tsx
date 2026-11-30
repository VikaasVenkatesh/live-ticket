"use client";
import { MotionConfig, animate, motion, useMotionValue, type PanInfo } from "framer-motion";
import { useState } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { PriceTicker } from "@/components/ui/PriceTicker";
import { usePriceTick, useReduceMotion } from "@/lib/hooks";
import { duration, ease, sheetPhysics, spring } from "@/lib/motion";
import { cn } from "@/lib/utils";

export default function PrinciplesPage() {
  return (
    <>
      <PageHeader title="Motion principles" subtitle="The rules behind every animation in this app" />
      <main id="main" className="mx-auto max-w-[480px] px-4 pt-5 pb-32">
        <p className="text-sm leading-relaxed text-fg-2">
          A trading screen moves constantly, so motion here has one job: tell you what changed and why, then get out of the way. Each
          rule below is enforced by a token in <Code>lib/motion.ts</Code>, and each demo uses the same components as the app.
        </p>

        <Rule n={1} title="Speed follows cause" body="Feedback for something you did is near-instant. Change the system made gets a little longer, so it reads as information rather than flicker.">
          <DurationLadder />
        </Rule>

        <Rule n={2} title="Springs for anything the hand touches" body="Sheets, thumbs and buttons use springs. A spring keeps its velocity when interrupted, so a gesture reversed mid-flight never snaps or restarts. Tap twice quickly to see the difference.">
          <SpringVsEase />
        </Rule>

        <Rule n={3} title="A price change is three signals, not one" body="Digits roll in the direction of the move, the button flashes and decays over 900ms, and an arrow appears. Color is never the only cue.">
          <PriceDemo />
        </Rule>

        <Rule n={4} title="Dismiss on intent, not position" body={`The trade sheet projects where a flick is heading: offset + velocity × ${sheetPhysics.lookahead}s. Past ${sheetPhysics.dismissFraction * 100}% of the sheet height it closes; otherwise it springs home. Drag the card.`}>
          <FlickDemo />
        </Rule>

        <Rule n={5} title="When not to animate" body="Restraint is most of the job.">
          <ul className="grid gap-2 text-sm text-fg-2">
            {[
              "Prices that didn't change. A poll that returns the same number renders nothing new.",
              "Typing. The amount field echoes every keystroke instantly; only the derived payout eases toward its new value.",
              "Layout. Movement uses transform and opacity only, so nothing reflows mid-frame.",
              "Repeats. Cards stagger in once on load, not on every refresh.",
            ].map((t) => (
              <li key={t} className="flex gap-2">
                <span className="mt-2 size-1 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                {t}
              </li>
            ))}
          </ul>
        </Rule>

        <Rule n={6} title="Reduced motion means a different design, not no design" body="With prefers-reduced-motion on, movement is swapped for something that carries the same meaning.">
          <table className="w-full text-left text-xs">
            <thead className="text-fg-3">
              <tr>
                <th className="pb-2 font-semibold">Element</th>
                <th className="pb-2 font-semibold">Default</th>
                <th className="pb-2 font-semibold">Reduced</th>
              </tr>
            </thead>
            <tbody className="text-fg-2 [&_td]:border-t [&_td]:border-line [&_td]:py-2 [&_td]:pr-2">
              <tr><td>Price change</td><td>Roll + flash + arrow</td><td>Crossfade + arrow, held 1.6s</td></tr>
              <tr><td>Trade sheet</td><td>Spring up from below</td><td>Fade in place</td></tr>
              <tr><td>P&amp;L numbers</td><td>Spring count</td><td>Jump to value</td></tr>
              <tr><td>Live dot, skeleton</td><td>Pulse, shimmer</td><td>Static</td></tr>
              <tr><td>Nav indicator</td><td>Slides between tabs</td><td>Moves instantly</td></tr>
            </tbody>
          </table>
        </Rule>

        <section className="mt-10" aria-labelledby="tokens">
          <h2 id="tokens" className="text-base font-bold text-fg">
            Tokens
          </h2>
          <p className="mt-1 text-xs text-fg-3">Read from lib/motion.ts at build time, so this table can&apos;t drift from the code.</p>
          <div className="mt-3 overflow-hidden rounded-card border border-line bg-surface font-mono text-xs">
            {[
              ...Object.entries(spring).map(([k, v]) => [`spring.${k}`, `k ${v.stiffness} · c ${v.damping}${"mass" in v ? ` · m ${v.mass}` : ""}`]),
              ...Object.entries(duration).map(([k, v]) => [`duration.${k}`, `${Math.round(v * 1000)}ms`]),
              ...Object.entries(ease).map(([k, v]) => [`ease.${k}`, `[${v.join(", ")}]`]),
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-b border-line px-4 py-2.5 last:border-0">
                <span className="text-accent">{k}</span>
                <span className="text-fg-2">{v}</span>
              </div>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}

function Rule({ n, title, body, children }: { n: number; title: string; body: string; children: React.ReactNode }) {
  return (
    <section className="mt-8" aria-labelledby={`rule-${n}`}>
      <div className="flex items-baseline gap-3">
        <span className="font-mono text-xs text-accent">{String(n).padStart(2, "0")}</span>
        <h2 id={`rule-${n}`} className="text-base font-bold text-fg">
          {title}
        </h2>
      </div>
      <p className="mt-1.5 text-sm leading-relaxed text-fg-3">{body}</p>
      <div className="mt-3 rounded-card border border-line bg-surface p-4">{children}</div>
    </section>
  );
}

function Code({ children }: { children: React.ReactNode }) {
  return <code className="rounded bg-raised px-1 py-0.5 font-mono text-[0.85em] text-fg">{children}</code>;
}

function DemoButton({ onClick, children, pressed }: { onClick: () => void; children: React.ReactNode; pressed?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={pressed}
      className={cn(
        "h-9 rounded-chip border px-3 text-xs font-semibold transition-colors",
        pressed ? "border-accent bg-accent/12 text-accent" : "border-line bg-raised text-fg-2 hover:text-fg",
      )}
    >
      {children}
    </button>
  );
}

function DurationLadder() {
  const [run, setRun] = useState(0);
  const rows = [
    { label: "Press feedback", d: duration.press },
    { label: "State change", d: duration.base },
    { label: "System change", d: duration.slow },
  ];
  return (
    <div>
      <div className="grid gap-3">
        {rows.map(({ label, d }) => (
          <div key={label} className="flex items-center gap-3">
            <span className="w-28 shrink-0 text-xs text-fg-2">{label}</span>
            <div className="relative h-6 flex-1 overflow-hidden rounded-full bg-raised">
              <motion.div
                key={run}
                className="absolute inset-y-1 left-1 w-4 rounded-full bg-accent"
                initial={{ x: 0 }}
                animate={{ x: run ? 180 : 0 }}
                transition={{ duration: d, ease: ease.out }}
              />
            </div>
            <span className="w-12 text-right font-mono text-xs text-fg-3">{Math.round(d * 1000)}ms</span>
          </div>
        ))}
      </div>
      <div className="mt-4">
        <DemoButton onClick={() => setRun((r) => r + 1)}>Play</DemoButton>
      </div>
    </div>
  );
}

function SpringVsEase() {
  const [on, setOn] = useState(false);
  return (
    <div>
      {(["Spring", "Ease in-out"] as const).map((kind) => (
        <div key={kind} className="mb-3 flex items-center gap-3">
          <span className="w-20 shrink-0 text-xs text-fg-2">{kind}</span>
          <div className="relative h-8 flex-1 rounded-full bg-raised">
            <motion.div
              className={cn("absolute top-1 left-1 size-6 rounded-full", kind === "Spring" ? "bg-accent" : "bg-fg-3")}
              animate={{ x: on ? 190 : 0 }}
              transition={kind === "Spring" ? spring.snappy : { duration: 0.5, ease: ease.inOut }}
            />
          </div>
        </div>
      ))}
      <DemoButton onClick={() => setOn((v) => !v)}>Toggle</DemoButton>
    </div>
  );
}

function PriceDemo() {
  const [reducedPreview, setReducedPreview] = useState(false);
  const osReduced = useReduceMotion();
  return (
    <MotionConfig reducedMotion={reducedPreview ? "always" : "user"}>
      <PriceDemoInner />
      <div className="mt-4 flex items-center gap-2">
        <DemoButton pressed={reducedPreview || osReduced} onClick={() => setReducedPreview((v) => !v)}>
          Preview reduced motion
        </DemoButton>
        {osReduced && <span className="text-xs text-fg-3">Your OS already has it on.</span>}
      </div>
    </MotionConfig>
  );
}

function PriceDemoInner() {
  const [cents, setCents] = useState(54);
  const tick = usePriceTick(cents);
  const reduce = useReduceMotion();
  const move = (d: number) => setCents((c) => Math.min(98, Math.max(2, c + d)));
  return (
    <div className="flex items-center justify-between gap-3">
      <DemoButton onClick={() => move(-3)}>−3¢</DemoButton>
      <div className="relative flex h-14 flex-1 items-center justify-center overflow-hidden rounded-control border border-line bg-raised">
        {tick && !reduce && (
          <motion.span
            key={tick.n}
            aria-hidden="true"
            className={cn("absolute inset-0", tick.dir === "up" ? "bg-up/15" : "bg-down/15")}
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            transition={{ duration: duration.flash, ease: ease.out }}
          />
        )}
        <PriceTicker cents={cents} tick={tick} className="relative text-3xl" />
      </div>
      <DemoButton onClick={() => move(3)}>+3¢</DemoButton>
    </div>
  );
}

function FlickDemo() {
  const y = useMotionValue(0);
  const [readout, setReadout] = useState<string | null>(null);
  const HEIGHT = 120;

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const projected = info.offset.y + info.velocity.y * sheetPhysics.lookahead;
    const dismiss = projected > HEIGHT * sheetPhysics.dismissFraction;
    setReadout(
      `${Math.round(info.offset.y)}px + ${Math.round(info.velocity.y)}px/s × ${sheetPhysics.lookahead} = ${Math.round(projected)}px → ${dismiss ? "dismiss" : "stay"}`,
    );
    if (dismiss) {
      animate(y, 200, spring.sheet).then(() => animate(y, 0, { ...spring.gentle, delay: 0.3 }));
    } else {
      animate(y, 0, spring.sheet);
    }
  };

  return (
    <div>
      <div className="relative h-52 overflow-hidden rounded-control border border-dashed border-line bg-bg">
        <div
          className="pointer-events-none absolute inset-x-0 border-t border-dashed border-accent/40"
          style={{ top: 24 + HEIGHT * sheetPhysics.dismissFraction }}
          aria-hidden="true"
        />
        <motion.div
          drag="y"
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={{ top: 0.05, bottom: 0.9 }}
          onDragEnd={onDragEnd}
          style={{ y, height: HEIGHT }}
          className="absolute inset-x-6 top-6 cursor-grab touch-none rounded-2xl border border-line-strong bg-raised active:cursor-grabbing"
          aria-hidden="true"
        >
          <div className="mx-auto mt-2 h-1.5 w-10 rounded-full bg-line-strong" />
          <p className="mt-8 text-center text-xs text-fg-3">Drag or flick me down</p>
        </motion.div>
      </div>
      <p className="mt-3 min-h-4 font-mono text-xs text-fg-2" aria-live="polite">
        {readout ?? "Dashed line = dismiss threshold for a slow drag"}
      </p>
    </div>
  );
}
