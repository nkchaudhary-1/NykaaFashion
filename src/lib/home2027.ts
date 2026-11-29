import type { IntentMode } from "@/stores/intent";

// Home 2027 composition. After the first scroll every module is self-contained (same padding, light surface), so the order
// can change per user without breaking rhythm — PRD "dynamic widget ordering". The intent engine picks a base order and the
// Prototype panel's "Shuffle" proves any permutation holds together.
export type NfModuleId = "plan" | "flash" | "nexpress" | "genz" | "revolve" | "luxe" | "hidden" | "winter" | "shaadi" | "bags" | "sneaker" | "notebook" | "recent" | "collections";

// Widgets page · "04 · Homepage continuation — Ordered flow": Discover (lead ins, flash sales, Nexpress) → Collections (Genz, Revolve,
// Luxe, Hidden Gems) → Seasonal (Winter Store, Nykaa Wali Shaadi) → Destinations (Bags, Sneakerland). The stylist-picks teaser and the
// two utility widgets sit after the flow; intent only re-orders them.
export const NF_MODULES: Array<{ id: NfModuleId; name: string }> = [
  { id: "plan", name: "What’s the plan? (lead ins)" },
  { id: "flash", name: "Flash finds (price crash)" },
  { id: "nexpress", name: "Nexpress" },
  { id: "genz", name: "Genz" },
  { id: "revolve", name: "Revolve" },
  { id: "luxe", name: "Luxe" },
  { id: "hidden", name: "Hidden Gems" },
  { id: "winter", name: "The Winter Store" },
  { id: "shaadi", name: "Nykaa Wali Shaadi" },
  { id: "bags", name: "Category takeover: Bags" },
  { id: "sneaker", name: "Sneakerland" },
  { id: "notebook", name: "Stylist picks (preview)" },
  { id: "recent", name: "Recently viewed" },
  { id: "collections", name: "Your collections" },
];

const BASE: Record<IntentMode, NfModuleId[]> = {
  cold: ["plan", "flash", "nexpress", "genz", "revolve", "luxe", "hidden", "winter", "shaadi", "bags", "sneaker", "notebook", "recent", "collections"],
  returning: ["recent", "collections", "plan", "flash", "nexpress", "genz", "revolve", "luxe", "hidden", "winter", "shaadi", "bags", "sneaker", "notebook"],
  deal: ["flash", "plan", "nexpress", "genz", "revolve", "luxe", "hidden", "winter", "shaadi", "bags", "sneaker", "notebook", "recent", "collections"],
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
