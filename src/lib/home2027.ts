import type { IntentMode } from "@/stores/intent";

// Home 2027 composition. After the first scroll every module is self-contained (same padding, light surface), so the order
// can change per user without breaking rhythm — PRD "dynamic widget ordering". The intent engine picks a base order and the
// Prototype panel's "Shuffle" proves any permutation holds together.
export type NfModuleId =
  | "plan" | "flash" | "nexpress" | "genz" | "revolve" | "luxe" | "hidden" | "winter" | "shaadi" | "bags" | "sneaker" | "notebook" | "recent" | "collections"
  | "trend" | "arrivals" | "categories" | "stylish" | "spotlight" | "brands" | "wall" | "splurge" | "active" | "lux2" | "stores" | "discover" | "guide"
  | "infocus" | "picked" | "labels" | "looks" | "occasion" | "occasions" | "mehendi" | "wedding";

// Widgets page · "04 · Homepage continuation — Ordered flow": Discover (lead ins, flash sales, Nexpress) → Collections (Genz, Revolve,
// Luxe, Hidden Gems) → Seasonal (Winter Store, Nykaa Wali Shaadi) → Destinations (Bags, Sneakerland). The other Widgets-page frames
// (sections 01 Redesigned, 03 Concepts, and the 02 originals with no redesign) are woven between them so that no two neighbours share a
// composition or surface; intent only re-orders them.
export const NF_MODULES: Array<{ id: NfModuleId; name: string; frames: string }> = [
  { id: "plan", name: "What’s the plan? (lead ins)", frames: "1:1014" },
  { id: "flash", name: "Flash finds (price crash)", frames: "1:1033" },
  { id: "nexpress", name: "Nexpress", frames: "1:1052" },
  { id: "genz", name: "Genz", frames: "1:926" },
  { id: "revolve", name: "Revolve", frames: "1:948" },
  { id: "luxe", name: "Luxe", frames: "1:971" },
  { id: "hidden", name: "Hidden Gems", frames: "1:990" },
  { id: "winter", name: "The Winter Store", frames: "1:896" },
  { id: "shaadi", name: "Nykaa Wali Shaadi", frames: "1:914" },
  { id: "bags", name: "Category takeover: Bags", frames: "1:825" },
  { id: "sneaker", name: "Sneakerland", frames: "1:855" },
  { id: "notebook", name: "Stylist picks (preview)", frames: "1:36" },
  { id: "recent", name: "Recently viewed", frames: "1:361" },
  { id: "collections", name: "Your collections", frames: "1:324, 1:211" },
  { id: "trend", name: "Trending styles", frames: "1:1316" },
  { id: "arrivals", name: "New arrivals", frames: "1:1341, 1:298" },
  { id: "categories", name: "Top selling categories", frames: "1:267" },
  { id: "stylish", name: "Stylish brands", frames: "1:1381, 1:1646, 1:1405" },
  { id: "spotlight", name: "Brand in spotlight", frames: "1:1682, 1:479" },
  { id: "brands", name: "Shop by brands", frames: "1:1429, 1:1613" },
  { id: "wall", name: "Fast fashion brands", frames: "1:1568, 1:167" },
  { id: "splurge", name: "Splurge this season (offers)", frames: "1:1462, 1:1549, 1:1524" },
  { id: "active", name: "Activewear", frames: "1:1766, 1:250" },
  { id: "lux2", name: "Collection spotlight: Luxe and Darveys", frames: "1:1820, 1:1702, 1:426" },
  { id: "stores", name: "Global stores", frames: "1:1853" },
  { id: "discover", name: "Discover stores", frames: "1:63, 1:76" },
  { id: "guide", name: "Sneaker style guide and offers zone", frames: "1:1738, 1:1792" },
  { id: "infocus", name: "In focus (sponsored)", frames: "1:141" },
  { id: "picked", name: "Picked around you", frames: "1:82" },
  { id: "labels", name: "Labels to love", frames: "1:45" },
  { id: "looks", name: "Looks for you", frames: "1:589, 1:653" },
  { id: "occasion", name: "Occasion rail: for your next trip", frames: "1:683" },
  { id: "occasions", name: "Shop by occasion", frames: "1:386" },
  { id: "mehendi", name: "Mehendi ready looks", frames: "1:497, 1:438" },
  { id: "wedding", name: "Build the complete wedding look", frames: "1:660" },
];

const COLD: NfModuleId[] = [
  "plan", "flash", "nexpress", "trend", "genz", "stylish", "revolve", "arrivals", "luxe", "brands", "hidden", "infocus", "winter", "occasions", "shaadi", "mehendi", "wedding",
  "bags", "splurge", "sneaker", "guide", "active", "picked", "looks", "labels", "spotlight", "categories", "wall", "occasion", "lux2", "stores", "discover", "notebook", "recent", "collections",
];
const front = (ids: NfModuleId[]) => [...ids, ...COLD.filter((m) => !ids.includes(m))];
const BASE: Record<IntentMode, NfModuleId[]> = {
  cold: COLD,
  returning: front(["recent", "collections", "picked", "labels"]),
  deal: front(["flash", "splurge", "picked"]),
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
