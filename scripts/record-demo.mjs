// Records the README demo on a phone viewport against the live site.
//   npm i --no-save playwright-core ffmpeg-static
//   node scripts/record-demo.mjs [url]
// Writes docs/media/demo.mp4 and docs/media/demo.gif. Uses your installed Google Chrome.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import ffmpeg from "ffmpeg-static";
import { chromium } from "playwright-core";

const SITE = process.argv[2] ?? "https://live-ticket-psi.vercel.app";
const OUT = new URL("../docs/media/", import.meta.url).pathname;
const W = 390;
const H = 844;

// A soft dot that follows the pointer while it's down, so taps and swipes read in the recording.
const touchIndicator = () => {
  addEventListener("DOMContentLoaded", () => {
    const dot = document.createElement("div");
    Object.assign(dot.style, {
      position: "fixed", left: "0", top: "0", width: "38px", height: "38px", margin: "-19px 0 0 -19px",
      borderRadius: "50%", background: "rgba(255,255,255,0.28)", border: "2px solid rgba(255,255,255,0.55)",
      pointerEvents: "none", zIndex: "2147483647", opacity: "0", transition: "opacity 120ms, transform 120ms",
      transform: "scale(0.6)",
    });
    document.body.appendChild(dot);
    const move = (e) => { dot.style.left = `${e.clientX}px`; dot.style.top = `${e.clientY}px`; };
    addEventListener("pointermove", move, true);
    addEventListener("pointerdown", (e) => { move(e); dot.style.opacity = "1"; dot.style.transform = "scale(1)"; }, true);
    addEventListener("pointerup", () => { dot.style.opacity = "0"; dot.style.transform = "scale(0.6)"; }, true);
  });
};

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function tap(page, locator, hold = 90) {
  const b = await locator.boundingBox();
  const x = b.x + b.width / 2;
  const y = b.y + b.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await wait(hold);
  await page.mouse.up();
}

async function swipe(page, from, to, ms, flick = false) {
  const steps = Math.max(8, Math.round(ms / 16));
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    // A flick accelerates through release; a deliberate drag eases in and out.
    const e = flick ? t * t : t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
    await page.mouse.move(from.x + (to.x - from.x) * e, from.y + (to.y - from.y) * e);
    await wait(ms / steps);
  }
  await page.mouse.up();
}

const raw = mkdtempSync(join(tmpdir(), "live-ticket-rec-"));
const browser = await chromium.launch({ channel: "chrome", headless: true });
const ctx = await browser.newContext({
  viewport: { width: W, height: H },
  deviceScaleFactor: 2,
  hasTouch: true,
  colorScheme: "dark",
  recordVideo: { dir: raw, size: { width: W * 2, height: H * 2 } },
});
await ctx.addInitScript(touchIndicator);
const page = await ctx.newPage();
const t0 = Date.now();

// Markets: skeleton, then live cards; let a few real ticks land.
await page.goto(SITE, { waitUntil: "commit" });
await page.waitForSelector("article", { timeout: 20_000 });
await wait(5200);

// Trade ticket: open on the second card's first side, pick $100, swipe to fill.
const cards = page.locator("article");
await tap(page, cards.nth(1).locator("button").first());
await wait(1100);
await tap(page, page.getByRole("button", { name: "$100" }));
await wait(1300);
const thumb = await page.locator('[role=dialog] button[aria-describedby]').boundingBox();
const track = await page.locator('[role=dialog] button[aria-describedby]').locator("..").boundingBox();
await swipe(page, { x: thumb.x + 24, y: thumb.y + 24 }, { x: track.x + track.width - 20, y: thumb.y + 24 }, 650);
await wait(2400);

// Portfolio: the new position, marked to the live price.
await tap(page, page.locator('nav a[href="/portfolio"]'));
await wait(3600);

// Back to markets; open a ticket and flick it away to show velocity-based dismiss.
await tap(page, page.locator('nav a[href="/"]'));
await wait(1600);
await tap(page, cards.nth(0).locator("button").nth(1));
await wait(1200);
const grip = await page.locator("[role=dialog] h2").boundingBox();
await swipe(page, { x: W / 2, y: grip.y - 30 }, { x: W / 2, y: grip.y + 110 }, 140, true);
await wait(1300);

// Principles: price-change anatomy, then reduced-motion preview.
await tap(page, page.locator('nav a[href="/principles"]'));
await wait(1200);
const priceDemo = page.getByRole("heading", { name: /three signals/ });
await page.evaluate((y) => window.scrollTo({ top: y, behavior: "smooth" }), (await priceDemo.boundingBox()).y - 90);
await wait(1100);
const plus = page.getByRole("button", { name: "+3¢" });
const minus = page.getByRole("button", { name: "−3¢" });
for (const b of [plus, plus, minus]) {
  await tap(page, b);
  await wait(900);
}
await tap(page, page.getByRole("button", { name: "Preview reduced motion" }));
await wait(500);
for (const b of [plus, minus]) {
  await tap(page, b);
  await wait(900);
}
await wait(600);
const seconds = (Date.now() - t0) / 1000;

await ctx.close();
await browser.close();

const webm = join(raw, readdirSync(raw).find((f) => f.endsWith(".webm")));
mkdirSync(OUT, { recursive: true });
const skip = "0.3";
execFileSync(ffmpeg, ["-y", "-ss", skip, "-i", webm, "-vf", "fps=30,format=yuv420p", "-c:v", "libx264", "-preset", "slow", "-crf", "24", "-movflags", "+faststart", "-an", join(OUT, "demo.mp4")], { stdio: "ignore" });
execFileSync(ffmpeg, ["-y", "-ss", skip, "-i", webm, "-vf", "fps=15,scale=320:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle", join(OUT, "demo.gif")], { stdio: "ignore" });
rmSync(raw, { recursive: true, force: true });
console.log(`Recorded ${seconds.toFixed(1)}s → ${OUT}demo.mp4, demo.gif`);
