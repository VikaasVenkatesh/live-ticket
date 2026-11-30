import { useId } from "react";

type Props = { values: number[]; width?: number; height?: number; tone?: "up" | "down" | "auto"; className?: string };

export function Sparkline({ values, width = 72, height = 28, tone = "auto", className }: Props) {
  const id = useId();
  const pts = values.length >= 2 ? values : [values[0] ?? 0.5, values[0] ?? 0.5];
  const min = Math.min(...pts);
  const max = Math.max(...pts);
  const range = max - min || 1;
  const pad = 2;
  const coords = pts.map((v, i) => [
    (i / (pts.length - 1)) * width,
    pad + (height - pad * 2) * (1 - (max === min ? 0.5 : (v - min) / range)),
  ]);
  const line = coords.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const area = `${line} L${width} ${height} L0 ${height} Z`;
  const resolved = tone === "auto" ? (pts[pts.length - 1] >= pts[0] ? "up" : "down") : tone;
  const color = resolved === "up" ? "var(--color-up)" : "var(--color-down)";
  const [lx, ly] = coords[coords.length - 1];

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className={className} aria-hidden="true" overflow="visible">
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity="0.22" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${id})`} />
      <path d={line} fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={lx} cy={ly} r="2" fill={color} />
    </svg>
  );
}
