import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Inter, Instrument_Serif, Playfair_Display } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { BagDrawer } from "@/components/layout/BagDrawer";
import { BottomNav } from "@/components/layout/BottomNav";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { Logo } from "@/components/layout/Logo";
import { MobileShopSheet } from "@/components/layout/MobileShopSheet";
import { PrototypePanel } from "@/components/layout/PrototypePanel";
import { SearchOverlay } from "@/components/layout/SearchOverlay";
import { NotifyMeHost } from "@/components/product/NotifyMeDialog";
import { QuickViewHost } from "@/components/product/QuickView";
import { SizeGuideHost } from "@/components/product/SizeGuideDialog";
import { ToastRegion } from "@/components/ui/ToastRegion";

// ₹ lives in latin-ext for Geist; Instrument Serif has no ₹ so the stack falls back to Geist for it.
const geist = Geist({ subsets: ["latin", "latin-ext"], variable: "--font-geist", display: "swap" });
// Inter belongs to the Home 2027 experience only (Typography Rules); it is never preloaded, so legacy pages pay nothing for it.
const inter = Inter({ subsets: ["latin", "latin-ext"], variable: "--font-inter", display: "swap", preload: false });
// Home 2027 display serif — the Widgets-page frames set their editorial titles in Playfair Display. Home 2027 only; never preloaded (₹ is not in its subset, so the stack falls back to Inter for it).
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", display: "swap", preload: false });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap", preload: false });
const instrument = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-instrument", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: "Nykaa Fashion — Style Files (redesign prototype)", template: "%s · Nykaa Fashion" },
  description: "A curation-first redesign concept for Nykaa Fashion: Hidden Gems, Luxe, the Responsible Edit and House of Nykaa — discover by taste, not discount. Prototype: checkout, payments and personalisation are simulated.",
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: "#f5f1ea", width: "device-width", initialScale: 1 };

function HeaderFallback() {
  return (
    <div className="sticky top-0 z-40 border-b border-transparent bg-bone">
      <div className="container-x flex h-[var(--header-h)] items-center">
        <Logo />
      </div>
    </div>
  );
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geist.variable} ${mono.variable} ${instrument.variable} ${inter.variable} ${playfair.variable}`}>
      <body>
        <a href="#main" className="sr-only z-[100] bg-ink px-4 py-3 text-bone focus:not-sr-only focus:fixed focus:left-3 focus:top-3">
          Skip to content
        </a>
        <Providers>
          {/* Legacy chrome is wrapped (display: contents — no layout effect) so the Home 2027 route group can swap in its own. */}
          <div className="contents" data-legacy-chrome>
            <AnnouncementBar />
            {/* usePathname suspends on routes with params unknown at build time (e.g. order ids) — keep the shell prerendered. */}
            <Suspense fallback={<HeaderFallback />}>
              <Header />
            </Suspense>
          </div>
          <main id="main" tabIndex={-1} className="min-h-[70vh] outline-none">
            {children}
          </main>
          <div className="contents" data-legacy-chrome>
            <Footer />
            <Suspense>
              <BottomNav />
            </Suspense>
          </div>
          <BagDrawer />
          <SearchOverlay />
          <MobileShopSheet />
          <QuickViewHost />
          <SizeGuideHost />
          <NotifyMeHost />
          <PrototypePanel />
          <ToastRegion />
        </Providers>
      </body>
    </html>
  );
}
