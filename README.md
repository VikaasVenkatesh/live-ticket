# Live Ticket

**A mobile-first sports prediction market trading interface.** Built for the [Novig](https://novig.com) Design Engineer application. Craft is the entire point.

<video src="public/demo.webm" autoplay loop muted playsinline width="390" style="border-radius:20px"></video>

> _Recorded from the live app on a 390×844 mobile viewport._

**Live:** [live-ticket-psugnnxvy-vikaasvenkateshs-projects.vercel.app](https://live-ticket-psugnnxvy-vikaasvenkateshs-projects.vercel.app) · **Repo:** [VikaasVenkatesh/live-ticket](https://github.com/VikaasVenkatesh/live-ticket)

---

## Why I built this

I built and ran **BigShot Bets** — a live sports arbitrage platform across 50+ sportsbooks — and a **Polymarket copy-trading app**. Both shipped fast and worked well technically, but they felt generic. Every interaction was correct, none of them felt right.

Live Ticket is the trading experience I wish those products had: obsessive micro-interactions, spring physics that mirror natural motion, and price ticks that communicate instantly without ever feeling jarring. This is what happens when you let a designer-engineer own the full stack.

---

## Screens

| Markets Feed | Trade Ticket | Portfolio | Motion Principles |
|---|---|---|---|
| Live cards with real-time price ticks, flash + roll animations, skeleton loading | Spring-physics bottom sheet, drag-to-dismiss, velocity-aware snap, swipe-to-confirm gesture | Open positions with live P&L that animates as prices move, sparklines | `/principles` — interactive demos of every motion rule |

---

## Motion principles (brief)

Full interactive demos at `/principles`.

| Token | Value | Used for |
|---|---|---|
| `spring` | stiffness 400, damping 35 | Button taps, chips |
| `springGentle` | stiffness 260, damping 28 | Card entrances |
| `springSheet` | stiffness 320, damping 32 | Bottom sheet |
| `fast` | 120ms | Tap feedback |
| `normal` | 200ms | State transitions |
| `slow` | 350ms | Page entrances |
| `easeOut` | `[0, 0, 0.2, 1]` | Entrances |
| `easeIn` | `[0.4, 0, 1, 1]` | Exits |

**Key rules:**
1. **Springs over durations** — stiffness + damping produce natural deceleration; no easing curves needed
2. **Two channels per price tick** — background flash (600ms decay) + color transition (200ms). Never just color
3. **Fast for user-caused, slower for system** — button tap at 120ms feels instant; page entrance at 350ms feels deliberate
4. **Never animate layout** — only `transform` and `opacity` for 60fps on low-end mobile

---

## Accessibility

- Semantic HTML throughout; no `div` soup
- Price direction: color + icon (`TrendingUp`/`TrendingDown`) + `aria-label` — three distinct channels for colorblind users
- Bottom sheet: `role="dialog"` + `aria-modal` + `aria-label`
- Toast: `role="status"` + `aria-live="polite"`
- Full keyboard navigation; visible `:focus-visible` states on all interactive elements
- `prefers-reduced-motion`: flashes and roll animations removed, layout transitions preserved — UI remains fully usable

---

## Performance

- All animations use `transform` and `opacity` only — zero layout thrash
- Composited layers via Framer Motion's hardware-accelerated transforms
- No web fonts (system font stack), minimal bundle
- Price ticks throttled to 2.5s intervals — smooth without overloading the React render cycle

---

## Data

Pulls live sports markets from [Polymarket](https://polymarket.com) GAMMA API (read-only, no keys required). Falls back to a realistic simulated tick feed (labeled **SIMULATED** in the header) when the API is unreachable. No real trading — order placement is fully simulated.

---

## Tech

- **Next.js 16** (App Router) + **TypeScript**
- **Tailwind CSS** + CSS custom properties for the design token system
- **Framer Motion** for all animations
- **lucide-react** for icons

---

## Run locally

```bash
npm install
npm run dev
# → http://localhost:3000
```
