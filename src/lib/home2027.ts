import type { IntentMode } from "@/stores/intent";

// Home 2027 composition. After the first scroll every module is self-contained (same padding, light surface), so the order
// can change per user without breaking rhythm — PRD "dynamic widget ordering". The intent engine picks a base order and the
// Prototype panel's "Shuffle" proves any permutation holds together.
export type NfModuleId = "trending" | "plan" | "splurge" | "nexpress" | "guides" | "spotlight" | "luxe" | "notebook" | "seasonal" | "global" | "brands" | "recent" | "collections";

export const NF_MODULES: Array<{ id: NfModuleId; name: string }> = [
  { id: "trending", name: "Styles hot right now" },
  { id: "plan", name: "What’s the plan? (occasion switchboard)" },
  { id: "splurge", name: "Splurge this season (price difference)" },
  { id: "nexpress", name: "NExpress" },
  { id: "guides", name: "Style guides" },
  { id: "spotlight", name: "Brands in focus (paid)" },
  { id: "luxe", name: "A world of Luxe + Darveys" },
  { id: "notebook", name: "The stylist’s notebook" },
  { id: "seasonal", name: "Seasonal destination" },
  { id: "global", name: "A world of good finds" },
  { id: "brands", name: "Find your favourites (brand wall)" },
  { id: "recent", name: "Recently viewed" },
  { id: "collections", name: "Your collections" },
];

const BASE: Record<IntentMode, NfModuleId[]> = {
  cold: ["trending", "plan", "splurge", "nexpress", "guides", "spotlight", "luxe", "notebook", "seasonal", "global", "brands", "recent", "collections"],
  returning: ["recent", "collections", "plan", "trending", "notebook", "guides", "splurge", "luxe", "spotlight", "nexpress", "seasonal", "global", "brands"],
  deal: ["splurge", "nexpress", "plan", "trending", "guides", "spotlight", "luxe", "notebook", "seasonal", "global", "brands", "recent", "collections"],
};

function mulberry32(a: number) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** `shuffle` 0 = intent order; any other integer = a seeded Fisher–Yates permutation (deterministic, no Math.random in render). */
export function composeNfHome(mode: IntentMode, shuffle = 0): NfModuleId[] {
  const order = [...BASE[mode]];
  if (!shuffle) return order;
  const rnd = mulberry32(shuffle * 7919);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}
