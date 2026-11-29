import type { IntentMode } from "@/stores/intent";

// Intent-mode copy for the Prototype panel. The home itself is composed in `lib/home2027.ts` (module order per intent mode).
export const MODE_COPY: Record<IntentMode, { name: string; blurb: string }> = {
  cold: { name: "Cold start", blurb: "No history yet — trending and savings lead, then the editorial modules." },
  returning: { name: "Returning", blurb: "Signals found — Recently viewed and Your collections rise to the top." },
  deal: { name: "Deal intent", blurb: "Offer interaction detected — the savings module (Splurge this season) leads for this session." },
};
