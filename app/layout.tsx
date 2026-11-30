import type { Metadata, Viewport } from "next";
import { Nav } from "@/components/Nav";
import { Providers } from "@/components/Providers";
import { Toaster } from "@/components/Toaster";
import "./globals.css";

export const metadata: Metadata = {
  title: "Live Ticket · Sports prediction trading",
  description:
    "A mobile-first trading interface for live sports prediction markets, with real Polymarket prices and obsessive attention to motion.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#07080a",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:rounded-chip focus:bg-accent focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-accent-ink"
          >
            Skip to content
          </a>
          {children}
          <Toaster />
          <Nav />
        </Providers>
      </body>
    </html>
  );
}
