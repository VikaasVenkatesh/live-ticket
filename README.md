# Live Ticket

A mobile-first trading interface for live sports prediction markets, where every interaction is designed to feel right. Real prices from Polymarket, simulated orders.

**Live:** [live-ticket-psi.vercel.app](https://live-ticket-psi.vercel.app) · open it on your phone, or in a mobile viewport

<p align="center">
  <img src="docs/media/demo.gif" alt="Screen recording: live NBA prices tick on market cards; a trade sheet springs up, $100 is selected, a swipe fills the order with an undo toast; the position appears in the portfolio; a ticket is flicked away; the motion principles page demos price-change cues and reduced motion." width="320">
</p>
<p align="center"><sub>30 seconds, recorded with Playwright on a 390×844 viewport against the live site. <a href="docs/media/demo.mp4">Full-quality MP4</a>.</sub></p>

## Why I built this

I built and ran **BigShot Bets**, a live sports arbitrage platform across 50+ sportsbooks, and a **Polymarket copy-trading app**. Both worked, but neither felt like anything. Live Ticket is the trading experience I wish those products had: prices you can read at a glance while they move, a ticket that responds to your hand, and a fill that feels like something happened.

## What's in it

- **Markets feed**: live and starting-soon games with real scores and clock, a sparkline of the last hour, and prices that roll in the direction they moved, with a decaying flash and an arrow. Skeletons while loading.
- **Trade ticket**: a bottom sheet on spring physics. Drag it from the header and it dismisses based on where your flick is heading, not where your finger stopped. Quick amounts, a live payout preview, and swipe to confirm (or hold Enter/Space).
- **Fill moment**: the ticket confirms in place, then a toast with a working **Undo**, and the portfolio tab badge pops.
- **Portfolio**: positions marked to the live midpoint, with P&L that counts toward each new value and a sparkline since entry. Saved across reloads.
- **[/principles](https://live-ticket-psi.vercel.app/principles)**: the motion rules, each with a live demo built from the app's own components.

## Motion principles, briefly

1. **Speed follows cause.** Feedback for your own action is 100–140ms. Change the system made is 360–900ms, so it reads as information, not flicker.
2. **Springs for anything the hand touches.** Springs keep their velocity when interrupted, so a reversed gesture never snaps.
3. **A price change is three signals.** Direction-aware roll, a 900ms decaying flash, and an arrow. Color is never the only cue.
4. **Dismiss on intent.** The sheet projects `offset + velocity × 0.2s` and closes past 35% of its height.
5. **Know when not to animate.** Unchanged prices render nothing, typing never lags, cards stagger in once, and movement is transform and opacity only.

All of it comes from one token file, [`lib/motion.ts`](lib/motion.ts). Color, radius and type tokens live in the Tailwind theme in [`app/globals.css`](app/globals.css).

## Accessibility

- **The sheet is a real modal dialog.** `role="dialog"` with `aria-modal` and a label. Focus moves in on open and is trapped inside, Escape closes it, focus returns to the button that opened it, and the page behind doesn't scroll.
- **Every gesture has a keyboard path.** Swipe to confirm can also be done by holding Enter or Space; letting go early cancels.
- **Toasts are announced.** They sit in a `role="status"` live region, and auto-dismiss pauses while you hover or focus them, so Undo doesn't vanish mid-reach.
- **Up and down never rely on color alone.** Price changes show an arrow, and P&L gets trend icons with text labels.
- **Reduced motion gets a different design, not a blank one.** The sheet fades instead of sliding, digits crossfade instead of rolling, numbers jump to their value, and the pulse and shimmer stop. The /principles page has a toggle to preview this.
- **Basics are covered.** Semantic landmarks and headings, a skip link, visible focus rings, and pinch-zoom left on.

## Performance

Lighthouse, mobile preset, on the production URL (two runs, Nov 29 2026):

| Performance | Accessibility | Best practices | SEO |
| :-: | :-: | :-: | :-: |
| 98–100 | 100 | 100 | 100 |

LCP is 1.7–2.0s, total blocking time 40–130ms, CLS 0.04. Movement animates only `transform` and `opacity`, the skeleton shimmer included. Price polling pauses while the tab is hidden, and market cards are memoized, so a tick re-renders only the cards whose price changed.

## Data

Server routes read Polymarket with no keys or credentials. [`/api/markets`](app/api/markets/route.ts) gets sports events from the Gamma API, keeps moneyline games that are live or start within 24 hours, prices them from CLOB order-book midpoints, and attaches an hour of price history. [`/api/prices`](app/api/prices/route.ts) is polled every 3 seconds for fresh midpoints, and it only accepts numeric token IDs. If Polymarket can't be reached, the app switches to a clearly labeled simulated feed. Orders are never sent anywhere.

## Stack

Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Framer Motion · lucide-react · deployed on Vercel

## Run it

```bash
npm install
npm run dev
```

Re-record the demo (uses your installed Chrome):

```bash
npm i --no-save playwright-core ffmpeg-static && node scripts/record-demo.mjs
```
