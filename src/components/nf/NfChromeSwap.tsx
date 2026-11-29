"use client";
import { useLayoutEffect, useRef } from "react";

/**
 * Hides the app's legacy header / footer / bottom nav (wrapped in `[data-legacy-chrome]` by the root layout) while the
 * Home 2027 shell is on screen. Server-rendered, so there is no flash of the old chrome.
 *
 * Next keeps the previous route alive inside a hidden <Activity>, so a plain <style> would keep hiding the legacy chrome on
 * the *next* page too. The layout effect is cleaned up when the route is hidden or unmounted and re-armed when it returns.
 */
export function NfChromeSwap() {
  const ref = useRef<HTMLStyleElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.media = "all";
    return () => {
      el.media = "not all";
    };
  }, []);
  return <style ref={ref}>{"[data-legacy-chrome]{display:none !important}"}</style>;
}
