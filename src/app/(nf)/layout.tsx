import { Suspense } from "react";
import { NfBottomNav } from "@/components/nf/NfBottomNav";
import { NfChromeSwap } from "@/components/nf/NfChromeSwap";
import { NfFooter } from "@/components/nf/NfFooter";
import { NfHeader } from "@/components/nf/NfHeader";

/**
 * Home 2027 shell. The legacy header / footer / bottom nav are wrapped in `[data-legacy-chrome]` by the root layout; this
 * layout hides them and renders the new chrome instead. Leaving this route group (client navigation) releases the rule
 * (see NfChromeSwap) and the legacy chrome returns — legacy pages are untouched.
 */
export default function NfLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <NfChromeSwap />
      <div data-nf-shell className="bg-white text-nf-ink" style={{ fontFamily: "var(--font-inter), ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif" }}>
        <Suspense fallback={<div className="h-14 md:h-16" />}><NfHeader /></Suspense>
        {children}
        <NfFooter />
        <Suspense fallback={null}><NfBottomNav /></Suspense>
      </div>
    </>
  );
}
