// Every frame on the Figma Widgets page (NFHP26, page 0:1) and what it became. One row per frame, so nothing is silently dropped.
// `module` is a Home 2027 module id (src/lib/home2027.ts) or "looks-stack" (the Full-image concept, shown in the library only).
// `how`: "built" = its own component; "variant" = a state of a component (tab / slide / prop); "same" = the same widget as another
// frame (original vs redesign), built from the redesign.
export type FrameHow = "built" | "variant" | "same";
export interface NfFrame { node: string; name: string; section: "01" | "02" | "03" | "04"; module: string; how: FrameHow; note?: string }

export const NF_FRAMES: NfFrame[] = [
  // 04 · Homepage continuation — Ordered flow
  { node: "1:1014", name: "Lead ins · What’s the plan?", section: "04", module: "plan", how: "built" },
  { node: "1:1033", name: "Flash sales · Price crash", section: "04", module: "flash", how: "built" },
  { node: "1:1052", name: "Nexpress discovery", section: "04", module: "nexpress", how: "built" },
  { node: "1:926", name: "Genz collection", section: "04", module: "genz", how: "built" },
  { node: "1:948", name: "Revolve collection", section: "04", module: "revolve", how: "built" },
  { node: "1:971", name: "Luxe collection", section: "04", module: "luxe", how: "built" },
  { node: "1:990", name: "Hidden Gems", section: "04", module: "hidden", how: "built" },
  { node: "1:896", name: "Winter Store", section: "04", module: "winter", how: "built" },
  { node: "1:914", name: "Nykaa Wali Shaadi", section: "04", module: "shaadi", how: "built" },
  { node: "1:825", name: "Category takeover · Bags", section: "04", module: "bags", how: "built" },
  { node: "1:855", name: "Sneakerland", section: "04", module: "sneaker", how: "built" },
  // 01 · Redesigned widgets
  { node: "1:1316", name: "Discovery — Trending styles", section: "01", module: "trend", how: "built" },
  { node: "1:1341", name: "Discovery — New arrivals", section: "01", module: "arrivals", how: "built" },
  { node: "1:1381", name: "Stylish brands — Variant 01", section: "01", module: "stylish", how: "variant", note: "Slide 1 of the pager" },
  { node: "1:1646", name: "Stylish brands — Variant 02 · Aachho & August", section: "01", module: "stylish", how: "variant", note: "Slide 2" },
  { node: "1:1405", name: "Stylish brands — Variant 03", section: "01", module: "stylish", how: "variant", note: "Slide 3" },
  { node: "1:1682", name: "Stylish brands — Editorial spotlight", section: "01", module: "spotlight", how: "built" },
  { node: "1:1429", name: "Shop by brands — Variant 01", section: "01", module: "brands", how: "built", note: "Dark brown surface becomes a light linen one (PRD)" },
  { node: "1:1613", name: "Shop by brands — Variant 02", section: "01", module: "brands", how: "same", note: "Same composition as Variant 01 on white; built once" },
  { node: "1:1568", name: "Shop by brands — Variant 03", section: "01", module: "wall", how: "built" },
  { node: "1:1702", name: "Previous reference — Luxe and Darveys", section: "01", module: "lux2", how: "variant", note: "Darveys tab" },
  { node: "1:1462", name: "Offers — Savings rail", section: "01", module: "splurge", how: "variant", note: "Pieces tab" },
  { node: "1:1549", name: "Offers — Discount cards", section: "01", module: "splurge", how: "variant", note: "Brands tab" },
  { node: "1:1524", name: "Offers — Category editorial", section: "01", module: "splurge", how: "variant", note: "Categories tab; the arch crop is square" },
  { node: "1:1766", name: "Activewear — Movement Inspiration", section: "01", module: "active", how: "built" },
  { node: "1:1820", name: "Collection Spotlight — Luxe", section: "01", module: "lux2", how: "variant", note: "Luxe tab" },
  { node: "1:1853", name: "Stores — Global Fashion", section: "01", module: "stores", how: "built" },
  { node: "1:1738", name: "Sneakerland — Sneaker Style Guide", section: "01", module: "guide", how: "built" },
  { node: "1:1792", name: "Offers Zone — Sneaker Picks", section: "01", module: "guide", how: "variant", note: "Second half of the same module" },
  // 03 · Homepage concepts
  { node: "1:141", name: "Homepage opening (In Focus)", section: "03", module: "infocus", how: "built" },
  { node: "1:82", name: "Personalisation / Tabbed rail (Picked around you)", section: "03", module: "picked", how: "built" },
  { node: "1:45", name: "Homepage discovery (Labels to love)", section: "03", module: "labels", how: "built" },
  { node: "1:36", name: "Stylist picks preview", section: "03", module: "notebook", how: "built" },
  { node: "1:63", name: "Discover Stores destination", section: "03", module: "discover", how: "built" },
  { node: "1:76", name: "Additional destination (Workwear Store)", section: "03", module: "discover", how: "variant", note: "Row under the Occasion Store" },
  { node: "1:589", name: "Personalised looks — Product rail concept", section: "03", module: "looks", how: "built" },
  { node: "1:653", name: "Personalised looks — Full-image concept", section: "03", module: "looks-stack", how: "variant", note: "Library only; the home uses the rail concept" },
  { node: "1:683", name: "Occasion rail — For your next trip", section: "03", module: "occasion", how: "built" },
  // 02 · Source widgets — Original explorations
  { node: "1:386", name: "Source — Shop by occasion", section: "02", module: "occasions", how: "built" },
  { node: "1:361", name: "Source — Previous exploration", section: "02", module: "recent", how: "same", note: "Recently viewed rail, real history" },
  { node: "1:324", name: "Source — Your collections", section: "02", module: "collections", how: "built", note: "Appears once there are saves" },
  { node: "1:298", name: "Source — Curated fresh drops", section: "02", module: "arrivals", how: "same", note: "Original of New arrivals" },
  { node: "1:267", name: "Source — Top selling categories", section: "02", module: "categories", how: "built" },
  { node: "1:250", name: "Source — Activewear spotlight", section: "02", module: "active", how: "same", note: "Original of Activewear" },
  { node: "1:167", name: "Source — Fast fashion brand rail", section: "02", module: "wall", how: "same", note: "Original of the brand wall" },
  { node: "1:211", name: "Source — Fast fashion collection cards", section: "02", module: "collections", how: "same", note: "Same two-mosaic card as Your collections" },
  { node: "1:479", name: "Source — Brand in spotlight", section: "02", module: "spotlight", how: "same", note: "Original of the editorial spotlight" },
  { node: "1:497", name: "Source — Mehendi ready looks", section: "02", module: "mehendi", how: "built" },
  { node: "1:660", name: "Source — Complete wedding look", section: "02", module: "wedding", how: "built" },
  { node: "1:438", name: "Source — Aachho product carousel", section: "02", module: "mehendi", how: "same", note: "Aachho product cards, same pattern as Mehendi ready looks" },
  { node: "1:426", name: "Source — Luxury hero banner", section: "02", module: "lux2", how: "same", note: "Original of Collection Spotlight" },
];
