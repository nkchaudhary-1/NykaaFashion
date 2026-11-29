// Home 2027 content — copy from the Figma Proposed frames, destinations wired to real routes, imagery from the library
// (see docs/HOME_2027.md). Structured data only: modules read from here, never hard-code copy. Plain erasable TS.
//
// Brand note: AACHHO / DUNE / VERO MODA / BIBA… in the Figma are placeholder identities ("replace with approved logos").
// The prototype's catalogue has its own labels, so spotlights and the brand wall point at those — every tile lands somewhere real.
// Swapping in a real brand = editing one object below.

export type SeasonId = "winter" | "party" | "shaadi";
export type LookTag = "trends" | "occasions" | "festive";

export interface HeroSlide { id: string; eyebrow: string; title: string; body: string; cta: string; href: string; img: string; position: string; alt: string }
export const HERO_SLIDES: HeroSlide[] = [
  { id: "new-season", eyebrow: "The new season", title: "A fresh point of view", body: "Discover the pieces defining now", cta: "Shop the edit", href: "/edits/new-in", img: "nf/hero-1", position: "72% 28%", alt: "A woman in a cream cropped jacket and trousers in a sunlit room" },
  { id: "festive", eyebrow: "The festive edit", title: "Colour, worn lightly", body: "Kurta sets and sarees for the season ahead", cta: "Shop the edit", href: "/edits/festive", img: "nf/hero-2", position: "58% 30%", alt: "A woman in a blush chanderi kurta set with a dupatta" },
  { id: "luxe", eyebrow: "The Luxe edit", title: "Dressed in ease", body: "Quietly confident pieces, thoughtfully made", cta: "Shop the edit", href: "/edits/luxe", img: "nf/hero-3", position: "80% 30%", alt: "A woman in an ivory kurta holding a tan leather bag" },
];

export const LEAD_INS = {
  title: "Find your next favourite",
  subtitle: "Explore by category",
  items: [
    { label: "Western", href: "/c/women/dresses", img: "nf/cut-cat-western", alt: "A grey blazer with tailored trousers" },
    { label: "Indian", href: "/c/women/indianwear", img: "nf/cut-cat-indian", alt: "A mustard tussar silk saree" },
    { label: "Accessories", href: "/c/women/bags", img: "nf/cut-cat-acc", alt: "A tan top-handle leather bag" },
  ],
};
export const OFFER_STRIP = { eyebrow: "A little extra for you", cta: "Explore offers", href: "/offers" };

export const TRENDING = {
  title: "Styles hot right now",
  subtitle: "The pieces everyone is wearing",
  lead: { label: "The new romantics", cta: "Shop the edit", href: "/edits/new-in", img: "nf/cut-trend-lead", alt: "A wine satin slip dress" },
  side: [
    { label: "Easy layers", href: "/c/women/knitwear", img: "nf/cut-trend-a", alt: "A stone cardigan layered over a white tee" },
    { label: "Modern Indian", href: "/c/women/indianwear", img: "nf/cut-trend-b", alt: "An ivory saree with a gold border" },
  ],
};

export const GUIDES = {
  title: "Style guides for every look",
  subtitle: "Your shortcut to getting dressed",
  all: { label: "All style guides", href: "/discover" },
  items: [
    { label: "The work edit", href: "/c/women/jackets", img: "nf/guide-work", alt: "A grey tailored blazer", position: "50% 30%" },
    { label: "Weekend ease", href: "/c/women/tops", img: "nf/guide-weekend", alt: "A white tank with light jeans", position: "50% 40%" },
    { label: "Occasion ready", href: "/edits/festive", img: "nf/guide-occasion", alt: "A gold sequin mini dress", position: "50% 40%" },
    { label: "The finishing touch", href: "/c/women/bags", img: "nf/guide-finish", alt: "A beaded wine potli bag", position: "50% 50%" },
  ],
};

export interface Spotlight { id: string; labelId: string; name: string; descriptor: string; cta: string; href: string; img: string; position: string; alt: string }
export const SPOTLIGHTS = {
  title: "Brands in focus",
  subtitle: "Discover something worth knowing",
  items: [
    { id: "ajrakh", labelId: "ajrakh-and-ash", name: "Ajrakh & Ash", descriptor: "Modern · Indian", cta: "Shop", href: "/brands/ajrakh-and-ash", img: "nf/brand-aachho", position: "78% 40%", alt: "A woman in a green kurta and gold-edged dupatta" },
    { id: "stride", labelId: "stride-lab", name: "Stride Lab", descriptor: "Active · Everyday", cta: "Shop", href: "/brands/stride-lab", img: "nf/brand-dune", position: "70% 45%", alt: "A woman in a yellow dress walking down a sunlit lane" },
    { id: "haven", labelId: "haven-denim", name: "Haven Denim", descriptor: "Denim · Everyday", cta: "Shop", href: "/brands/haven-denim", img: "nf/brand-haven", position: "50% 40%", alt: "Three friends laughing together in casual separates" },
  ] satisfies Spotlight[],
};

export const LUXE = {
  title: "A world of Luxe",
  subtitle: "Exceptional labels, thoughtfully curated",
  edit: { eyebrow: "The Luxe edit", line: "Discover the extraordinary", href: "/edits/luxe", img: "nf/luxe-hero", position: "50% 30%", alt: "A close portrait of a woman in an embroidered ivory kurta with chandelier earrings" },
  darveys: { name: "Darveys", descriptor: "Designer finds, all in one place", cta: "Explore", href: "/global/darveys" },
};

export const NEXPRESS = {
  eyebrow: "NExpress",
  title: "Good style, sooner.",
  body: "Explore styles with faster delivery",
  cta: "Explore",
  href: "/nexpress",
  note: "Delivery availability varies by location",
  img: "nf/cut-nexpress",
  alt: "A plum satin slip dress",
};

export interface Season { id: SeasonId; chip: string; eyebrow: string; title: string; heading: string; subtitle: string; img: string; position: string; alt: string; entries: Array<{ label: string; href: string }>; page: { lede: string; categories: string[]; labelIds?: string[] } }
export const SEASONS: Record<SeasonId, Season> = {
  winter: {
    id: "winter", chip: "Winter edit", eyebrow: "Winter edit", title: "The art of layering", heading: "Layers for colder days", subtitle: "Explore the edit",
    img: "nf/season-winter", position: "50% 38%", alt: "A woman in a camel wool coat standing by a bright window",
    entries: [{ label: "Coats", href: "/c/women/jackets" }, { label: "Knitwear", href: "/c/women/knitwear" }, { label: "Boots", href: "/c/women/footwear" }],
    page: { lede: "Texture on texture — wool, knits and structured outerwear for the months that ask for more.", categories: ["women/knitwear", "women/jackets", "women/footwear"] },
  },
  party: {
    id: "party", chip: "Party Store", eyebrow: "Party Store", title: "After dark", heading: "Looks made to stand out", subtitle: "Explore the edit",
    img: "nf/season-party", position: "72% 40%", alt: "A woman in a gold kurta holding a lit diya, string lights glowing behind her",
    entries: [{ label: "Dresses", href: "/c/women/dresses" }, { label: "Heels", href: "/c/women/footwear" }, { label: "Accessories", href: "/c/women/bags" }],
    page: { lede: "Sequins, satin and the shoes that go with them — dressed for the evening.", categories: ["women/dresses", "women/footwear", "women/bags"] },
  },
  shaadi: {
    id: "shaadi", chip: "Nykaa Wali Shaadi", eyebrow: "Nykaa Wali Shaadi", title: "For every celebration", heading: "Find your wedding-season look", subtitle: "Explore the edit",
    img: "nf/season-shaadi", position: "68% 40%", alt: "A woman in a maroon saree with a gold border, marigold petals at her feet",
    entries: [{ label: "Wedding guest", href: "/edits/festive" }, { label: "Festive", href: "/c/women/indianwear" }, { label: "Jewellery", href: "/c/women/jewellery" }],
    page: { lede: "Sarees, kurta sets and the jewellery that finishes them — from mehendi mornings to the big night.", categories: ["women/indianwear", "women/jewellery"] },
  },
};
export const SEASON_ORDER: SeasonId[] = ["winter", "party", "shaadi"];

export const GLOBAL = {
  title: "A world of good finds",
  subtitle: "Go beyond the familiar",
  eyebrow: "The Global edit",
  headline: "New labels. New perspective.",
  img: "nf/global-hero", position: "62% 45%", alt: "A couple walking through a sunlit stone lane lined with flowers",
  note: "Discover fashion from everywhere",
  links: [
    { label: "Revolve", href: "/global/revolve" },
    { label: "Hidden gems", href: "/edits/hidden-gems" },
    { label: "Global store", href: "/global/global-store" },
  ],
};

export const BRAND_WALL = {
  title: "Find your favourites",
  subtitle: "Great labels to start with",
  labelIds: ["twenty-dresses", "haven-denim", "juniper-row", "mira-and-co", "studio-vesper", "stride-lab"],
  all: { label: "Explore all brands", href: "/brands" },
};

/** Destination pages that are not edits/categories */
export interface Collection { slug: string; eyebrow: string; title: string; lede: string; img: string; position: string; alt: string; labelIds?: string[]; flags?: Array<"luxe" | "hiddenGem">; categories?: string[] }
export const COLLECTIONS: Record<string, Collection> = {
  darveys: { slug: "darveys", eyebrow: "Darveys", title: "Designer finds, all in one place", lede: "Global luxury houses and designer labels, gathered into one considered edit.", img: "nf/luxe-hero", position: "50% 30%", alt: "A close portrait of a woman in an embroidered ivory kurta", flags: ["luxe"] },
  revolve: { slug: "revolve", eyebrow: "Revolve", title: "Curated shops from around the world", lede: "Contemporary international styling — an edit of the pieces defining the season elsewhere.", img: "nf/global-revolve", position: "60% 40%", alt: "A woman in a red sweater and printed skirt against a pink wall", flags: ["luxe", "hiddenGem"], categories: ["women"] },
  "global-store": { slug: "global-store", eyebrow: "Global store", title: "Fashion from everywhere", lede: "Independent and international labels, brought together for the shopper who likes to look further.", img: "nf/global-store", position: "70% 40%", alt: "A woman in a beige blazer walking through a bright open studio", flags: ["luxe", "hiddenGem"] },
};

export interface Look { id: string; kicker: string; title: string; body: string; img: string; tag: LookTag; productIds: string[] }
export const LOOKS: Look[] = [
  { id: "soft-tailoring", kicker: "The work edit", title: "A softer take on tailoring", body: "A polished look for plans that go beyond nine to five.", img: "nf/cut-look-1", tag: "trends", productIds: ["jun-02", "jun-05", "pip-03"] },
  { id: "modern-celebration", kicker: "Occasion edit", title: "The modern celebration", body: "A fresh way to dress up for the moments that matter.", img: "nf/cut-look-2", tag: "occasions", productIds: ["til-01", "gaj-01", "rsv-05"] },
  { id: "denim-done-right", kicker: "The weekend edit", title: "Denim, done right", body: "Wide legs, easy tees and shoes you can walk in.", img: "nf/cut-look-3", tag: "trends", productIds: ["hav-02", "jun-04", "ves-03"] },
  { id: "cold-day-layers", kicker: "The winter edit", title: "Layers for colder days", body: "Cable knit, close tailoring and a longer line.", img: "nf/cut-look-4", tag: "trends", productIds: ["mir-02", "jun-05", "mir-03"] },
  { id: "after-dark", kicker: "Party Store", title: "After dark", body: "Sequins catch the light; a block heel keeps you dancing.", img: "nf/cut-look-5", tag: "occasions", productIds: ["rsv-01", "rsv-04", "rsv-05"] },
  { id: "prints-that-travel", kicker: "The print edit", title: "Prints that travel", body: "A block-print wrap that goes from market to dinner.", img: "nf/cut-look-6", tag: "trends", productIds: ["aja-03", "jun-04", "pip-03"] },
  { id: "quiet-greens", kicker: "The festive edit", title: "Quiet greens", body: "Velvet and zardozi, worn lightly over cream.", img: "nf/cut-look-7", tag: "festive", productIds: ["noo-03", "jun-01", "gaj-02"] },
  { id: "finishing-touch", kicker: "The festive edit", title: "The finishing touch", body: "The small things that make the whole outfit.", img: "nf/cut-look-8", tag: "festive", productIds: ["til-03", "gaj-01", "gaj-02"] },
];
export const LOOK_TAGS: Array<{ id: LookTag | "all"; label: string }> = [
  { id: "all", label: "All looks" }, { id: "trends", label: "Trends" }, { id: "occasions", label: "Occasions" }, { id: "festive", label: "Festive" },
];

/** NExpress eligibility is simulated: a stable subset of the catalogue, and pincode prefixes that are "served". */
export const NEXPRESS_PINCODES = { served: ["1", "2", "3", "4", "5", "6"], sample: ["110001", "400001", "560001", "795001"] };

/** Catalogue products that now carry real photography (docs/HOME_2027.md) — the price widget only features these, so a card never mixes photo and illustration. */
export const PHOTOGRAPHED_IDS: string[] = [
  "twd-01", "twd-02", "twd-03", "twd-04", "twd-05", "twd-06", "twd-07", "rsv-01", "rsv-03", "ind-02", "mau-01",
  "lik-01", "lik-02", "lik-03", "lik-04", "lik-05", "aja-01", "aja-02", "aja-03", "maa-01", "maa-02", "maa-03", "maa-04", "kor-01", "til-01", "noo-01", "noo-02",
  "ves-01", "ves-03", "rsv-05", "pip-03", "gaj-04", "til-03", "rsv-02", "jun-02", "jun-04", "nyk-01", "nyk-04", "kor-02",
  "hav-01", "hav-02", "jun-01", "jun-03", "jun-05", "nyk-02", "mau-03", "mir-01", "mir-02", "mir-03", "nyk-03", "loo-04", "mau-02", "noo-03", "hav-03",
];

/** "What's the plan?" — occasion switchboard (Figma Widgets · "Personalisation / Tabbed rail"). Photographed, in-stock catalogue pieces only. */
export interface PlanTab { id: string; label: string; blurb: string; shop: { label: string; href: string }; productIds: string[] }
export const PLAN = {
  title: "What’s the plan?",
  subtitle: "A good outfit starts with a little inspiration",
  tabs: [
    { id: "desk", label: "Desk to dinner", blurb: "Sharp shirts. Softer plans.", shop: { label: "Shop the work edit", href: "/c/women/jackets" }, productIds: ["jun-02", "jun-05", "mau-02", "twd-02", "pip-03", "mir-03"] },
    { id: "night", label: "Out after hours", blurb: "A little shimmer goes a long way.", shop: { label: "Shop party looks", href: "/seasonal/party-store" }, productIds: ["rsv-01", "twd-04", "rsv-03", "mau-01", "rsv-05", "til-03"] },
    { id: "weekend", label: "Weekend your way", blurb: "Easy denim. Zero dress codes.", shop: { label: "Shop weekend ease", href: "/c/women/tops" }, productIds: ["hav-02", "jun-04", "hav-03", "nyk-01", "hav-01", "nyk-02"] },
  ] satisfies PlanTab[],
};
