// Home 2027 content — copy from the Figma Proposed frames, destinations wired to real routes, imagery from the library
// (see docs/HOME_2027.md). Structured data only: modules read from here, never hard-code copy. Plain erasable TS.
//
// Home 2027 is composed ONLY of widgets from the Figma Widgets page (NFHP26 · "Homepage continuation — Ordered flow"), modified per the PRD:
// light uniform surfaces, text below imagery, no sticker tags, ₹ savings, ↗ for editorial entries only, Inter only. Brand names in the Figma
// (Genz, Revolve, Luxe, Nexpress…) are kept as the widget's own titles; items marked "sample" are illustrative, not catalogue products.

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


/* ═════════════════════════════════════════════════════════════════════════════════════════════════════════════
   Widgets page · "04 · Homepage continuation — Ordered flow" (Figma NFHP26). One object per widget, in page order.
   Images are the photographs exported from those Figma frames (public/img/nf/w, scripts/nf/build-images.py).
   ═════════════════════════════════════════════════════════════════════════════════════════════════════════════ */

export interface FlowImg { img: string; alt: string; position?: string }
export interface FlowTile extends FlowImg { label: string; cta: string; href: string }
/** An illustrative product (not in the catalogue): the Figma widgets show sample items with sample prices. */
export interface SampleItem extends FlowImg { id: string; edit: string; name: string; price: number; mrp?: number; meta: string; href: string }

/** 01 · Lead ins — "What's the plan?" switchboard */
export const SWITCHBOARD = {
  eyebrow: "The style switchboard", title: "What’s the plan?", subtitle: "A good outfit starts with a little inspiration.",
  cards: [
    { id: "desk", tone: "bg-nf-sage", eyebrow: "Dress for your day", title: "Desk to dinner", body: "Sharp shirts. Softer plans.", cta: "Workwear", href: "/c/women/jackets", img: "nf/w/plan-desk", position: "50% 30%", alt: "A woman in a white shirt and grey trousers seated in a cane chair" },
    { id: "night", tone: "bg-nf-blush", eyebrow: "Dress for your day", title: "Out after hours", body: "A little shimmer goes a long way.", cta: "Going out", href: "/seasonal/party-store", img: "nf/w/plan-night", position: "50% 30%", alt: "A woman in a black satin slip dress against a plum backdrop" },
    { id: "weekend", tone: "bg-nf-linen", eyebrow: "Dress for your day", title: "Weekend, your way", body: "Easy denim. Zero dress codes.", cta: "Off-duty", href: "/c/women/tops", img: "nf/w/plan-weekend", position: "50% 35%", alt: "A woman in a striped tee and wide-leg jeans holding a tan bag" },
  ],
  chips: [{ label: "Clothing", href: "/c/women" }, { label: "Bags", href: "/c/women/bags" }, { label: "Accessories", href: "/c/women/jewellery" }],
};

/** 02 · Flash sales — Price crash. The saving in ₹ leads (PRD); prices are illustrative. */
export const FLASH = {
  eyebrow: "Flash finds", note: "Illustrative prices",
  banner: { eyebrow: "Price crash", title: "Big style. Small(er) prices.", body: "Save ₹1,000 on a ₹2,000 piece. A fresh look, at exactly half the price.", cta: "Explore price crash", href: "/edits/the-offer-edit" },
  items: [
    { id: "denim", edit: "The denim edit", name: "Cropped denim jacket", price: 1000, mrp: 2000, meta: "Indigo · XS–XL", href: "/c/women/jackets", img: "nf/w/flash-denim", alt: "A cropped indigo denim jacket on a pink ground" },
    { id: "tank", edit: "The everyday edit", name: "Ribbed knit tank", price: 600, mrp: 1000, meta: "Ivory · XS–XL", href: "/c/women/tops", img: "nf/w/flash-tank", alt: "An ivory ribbed knit tank on grey linen" },
    { id: "shirt", edit: "The office edit", name: "Striped cotton shirt", price: 900, mrp: 1500, meta: "Blue · XS–XL", href: "/c/women/tops", img: "nf/w/flash-shirt", alt: "A blue pinstripe cotton shirt on a pink ground" },
  ] satisfies SampleItem[],
  all: { label: "View all deals", href: "/edits/the-offer-edit" },
};

/** 03 · Nexpress discovery — static (no countdown, PRD); availability varies by location */
export const NEXPRESS_FLOW = {
  title: "Nexpress", subtitle: "A fresh perspective on your next outfit.", eyebrow: "A discovery edit", explore: { label: "Explore", href: "/nexpress" },
  hero: { img: "nf/w/nx-hero", position: "50% 20%", alt: "A woman in a blue blazer and white trousers on a city street" } satisfies FlowImg,
  bag: { img: "nf/w/nx-bag", alt: "A pale blue top-handle bag on a block beside silver earrings" } satisfies FlowImg,
  mood: { eyebrow: "The mood", title: "Cool tones. Fresh pairings." },
  chips: [{ label: "Polished layers", href: "/c/women/jackets" }, { label: "Finishing touches", href: "/c/women/bags" }],
  cta: { label: "Discover Nexpress", href: "/nexpress" },
  note: "Faster delivery on eligible styles. Availability depends on your location.",
};

/** 04 · Genz collection */
export const GENZ = {
  wordmark: "Genz", tag: "No rules club", eyebrow: "Your feed. Your fit.", title: "Main character? Always.", body: "Clashing colours. Big denim. All you.",
  tiles: [
    { img: "nf/w/genz-a", position: "50% 30%", alt: "A woman in a baby-blue tee and wide denim at a graffiti wall", label: "Denim on repeat", cta: "Find your fit", href: "/c/women/tops" },
    { img: "nf/w/genz-b", position: "50% 30%", alt: "A woman in a lime knit top and hot-pink trousers on an orange backdrop", label: "More is more", cta: "Turn it up", href: "/c/women/tops" },
  ] satisfies FlowTile[],
  strip: "Wear it loud · Make it yours",
  cta: { label: "Explore Genz", href: "/edits/new-in" },
};

/** 05 · Revolve collection */
export const REVOLVE = {
  wordmark: "Revolve", eyebrow: "The after-dark edit", link: { label: "Go somewhere", href: "/global/revolve" },
  hero: { img: "nf/w/rev-hero", position: "70% 40%", alt: "A woman in a brown satin slip dress on a sunlit terrace by the sea", title: "Plans worth dressing for.", body: "The contemporary mood: fluid silhouettes, golden-hour glamour, a little drama." },
  tiles: [
    { img: "nf/w/rev-night", position: "50% 25%", alt: "A woman in a black one-shoulder dress with a high slit", label: "Dress the night", cta: "Evening dressing", href: "/c/women/dresses" },
    { img: "nf/w/rev-detail", position: "50% 50%", alt: "Black strappy heels, a cream clutch and gold earrings on a stone ledge", label: "The final detail", cta: "Statement accents", href: "/c/women/footwear" },
  ] satisfies FlowTile[],
  cta: { label: "Explore Revolve", href: "/global/revolve" },
};

/** 06 · Luxe collection */
export const LUXE_FLOW = {
  eyebrow: "Nykaa Fashion / The considered edit", wordmark: "Luxe", tagline: "Less noise. More presence.",
  hero: { img: "nf/w/lux-hero", position: "50% 35%", alt: "A woman in an ivory suit seated in a stone archway" } satisfies FlowImg,
  /** Tap a pin to see the piece (illustrative). x / y are % of the photograph. */
  hotspots: [
    { id: "blazer", x: 50, y: 40, name: "Ivory tailored blazer", price: 14900, meta: "Ivory · XS–XL", href: "/edits/luxe" },
    { id: "pouch", x: 54, y: 74, name: "Soft drawstring pouch", price: 6900, meta: "Ecru · One size", href: "/c/women/bags" },
  ],
  body: "Beautiful lines. Rich textures. A wardrobe that speaks softly and stays with you.",
  tiles: [
    { img: "nf/w/lux-a", position: "50% 30%", alt: "A woman in a black blazer and ivory skirt in a sunlit hall", label: "Sculpted to stay", cta: "Explore silhouettes", href: "/edits/luxe" },
    { img: "nf/w/lux-b", position: "50% 50%", alt: "A tan top-handle bag beside a gold ornament on a stone block", label: "Objects of desire", cta: "Discover accessories", href: "/c/women/bags" },
  ] satisfies FlowTile[],
  cta: { label: "Enter Luxe", href: "/edits/luxe" },
};

/** 07 · Hidden Gems collection */
export const HIDDEN = {
  label: "Hidden gems", side: "Not the usual find", title: "Meet your next ‘where’s that from?’", body: "A new point of view, waiting to be found. Explore the independent spirit.",
  tiles: [
    { img: "nf/w/hid-a", position: "50% 30%", alt: "A woman in a rust block-print co-ord against a deep green wall", label: "Print with a pulse", cta: "Meet the print edit", href: "/edits/hidden-gems" },
    { img: "nf/w/hid-b", position: "50% 50%", alt: "A woven potli bag with gold earrings on a mustard cloth", label: "Small details. Big personality.", cta: "Discover the craft edit", href: "/c/women/bags" },
  ] satisfies FlowTile[],
  note: { eyebrow: "A note from the style desk", body: "Look closer: unexpected prints, expressive shapes and details worth talking about." },
  cta: { label: "Uncover Hidden Gems", href: "/edits/hidden-gems" },
};

/** 08 · Winter Store */
export const WINTER = {
  eyebrow: "The seasonal wardrobe / Winter",
  hero: { img: "nf/w/win-hero", position: "50% 35%", alt: "A woman in a camel wool coat and scarf in a snowy village" } satisfies FlowImg,
  caption: { eyebrow: "Texture, on texture", title: "The Winter Store", body: "The art of feeling warm. Coats, knits and all the layers in between.", cta: { label: "Layer up", href: "/seasonal/winter-edit" } },
  chips: [{ label: "Coats & jackets", href: "/c/women/jackets" }, { label: "Knitwear", href: "/c/women/knitwear" }, { label: "Scarves", href: "/seasonal/winter-edit" }],
  tiles: [
    { img: "nf/w/win-knit", position: "50% 50%", alt: "Stacked wool knits in grey, brown and oatmeal", label: "Soft landing", cta: "Discover knits", href: "/c/women/knitwear" },
    { img: "nf/w/win-coat", position: "50% 30%", alt: "A woman in a long brown coat walking down a city street", label: "Outer limits", cta: "Find your layer", href: "/c/women/jackets" },
  ] satisfies FlowTile[],
  note: "Style note: start light, add texture, finish with a statement layer.",
};

/** 09 · Nykaa Wali Shaadi */
export const SHAADI = {
  eyebrow: "One invitation. So many possibilities.",
  hero: { img: "nf/w/sha-hero", position: "50% 40%", alt: "Two women in a pink lehenga and a green saree among flowers and sandstone arches" } satisfies FlowImg,
  caption: { eyebrow: "The wedding wardrobe", title: "Nykaa Wali Shaadi", body: "For every ritual, every dance and every “one more photo”.", cta: { label: "Find your celebration look", href: "/seasonal/nykaa-wali-shaadi" } },
  heading: "Dress for every chapter",
  cards: [
    { id: "mehendi", img: "nf/w/sha-mehendi", position: "50% 40%", alt: "A woman in a lime-green lehenga on a flower-draped seat", eyebrow: "The occasion edit", title: "Mehendi mornings", body: "Fresh greens, joyful prints, easy movement.", cta: "Explore mehendi looks", href: "/c/women/indianwear" },
    { id: "sangeet", img: "nf/w/sha-sangeet", position: "50% 40%", alt: "A woman twirling in a navy embroidered lehenga under string lights", eyebrow: "The occasion edit", title: "Sangeet nights", body: "Shimmer that moves with every beat.", cta: "Explore sangeet looks", href: "/edits/festive" },
    { id: "big", img: "nf/w/sha-big", position: "50% 40%", alt: "A woman in a red saree standing in a golden archway", eyebrow: "The occasion edit", title: "The big celebration", body: "Sarees, festive sets and finishing touches.", cta: "Explore wedding looks", href: "/seasonal/nykaa-wali-shaadi" },
  ],
};

/** 10 · Category takeover — Bags */
export const BAGS = {
  eyebrow: "Category takeover / Bags", title: "Carry a little main-character energy.", body: "From your all-day ally to your after-dark plus-one.",
  hero: { img: "nf/w/bag-hero", position: "50% 55%", alt: "Three leather handbags in red, burgundy and butter yellow on stone blocks" } satisfies FlowImg,
  tiles: [
    { img: "nf/w/bag-tote", alt: "A brown leather tote on a cream plinth", label: "Everyday totes", cta: "Shop", href: "/c/women/bags" },
    { img: "nf/w/bag-mini", alt: "A pink top-handle bag on velvet", label: "Mini moments", cta: "Shop", href: "/c/women/bags" },
    { img: "nf/w/bag-hobo", alt: "A black buckled shoulder bag on a stone block", label: "Shoulder stories", cta: "Shop", href: "/c/women/bags" },
  ] satisfies FlowTile[],
  /** Tap a marker on the hero to see the piece (illustrative). x / y are % of the photograph. */
  hotspots: [
    { id: "cherry", x: 31, y: 57, name: "Cherry top-handle", price: 2190, meta: "Cherry · One size", href: "/c/women/bags" },
    { id: "wine", x: 52, y: 44, name: "Wine structured satchel", price: 2490, meta: "Wine · One size", href: "/c/women/bags" },
    { id: "butter", x: 76, y: 55, name: "Butter-yellow tote", price: 2290, meta: "Butter · One size", href: "/c/women/bags" },
  ],
  heading: "Your next plus-one",
  items: [
    { id: "tote", edit: "The daily carry", name: "Structured everyday tote", price: 2490, meta: "Chocolate · One size", href: "/c/women/bags", img: "nf/w/bag-p1", alt: "A structured chocolate-brown leather tote" },
    { id: "night", edit: "The night-out edit", name: "Sculpted mini shoulder bag", price: 1890, meta: "Cherry · One size", href: "/c/women/bags", img: "nf/w/bag-p2", alt: "A cherry-red sculpted shoulder bag" },
  ] satisfies SampleItem[],
  cta: { label: "Explore all bags", href: "/c/women/bags" },
};

/** 11 · Sneakerland */
export const SNEAKER = {
  label: "Sole searching?", side: "Step this way", title: "Sneaker Land.", body: "Retro souls. Future shapes. Find your next pair.",
  hero: { img: "nf/w/sn-hero", position: "50% 50%", alt: "A green and cream mesh running shoe floating against an orange backdrop" } satisfies FlowImg,
  caption: { eyebrow: "The statement pair", title: "Sculpted mesh runner", meta: "₹3,990 · EU 36–41", href: "/c/women/footwear" },
  chips: [{ label: "Retro lows", href: "/c/women/footwear" }, { label: "Chunky soles", href: "/c/women/footwear" }, { label: "Court classics", href: "/c/women/footwear" }],
  items: [
    { id: "retro", edit: "Retro lows", name: "Suede low-top sneakers", price: 2990, meta: "Olive / cream · EU 36–41", href: "/c/women/footwear", img: "nf/w/sn-p1", alt: "Olive suede low-top sneakers on a pale floor" },
    { id: "court", edit: "Court classics", name: "Colour-block court sneakers", price: 3490, meta: "Ivory / plum · EU 36–41", href: "/c/women/footwear", img: "nf/w/sn-p2", alt: "Ivory court sneakers with a plum heel tab" },
    { id: "chunky", edit: "Chunky soles", name: "Layered chunky trainers", price: 3290, meta: "Blush / cream · EU 36–41", href: "/c/women/footwear", img: "nf/w/sn-p3", alt: "Blush and cream chunky-soled trainers" },
  ] satisfies SampleItem[],
  more: { label: "Find your sole mate", href: "/c/women/footwear" },
  cta: { label: "Enter Sneakerland", href: "/c/women/footwear" },
};

/** Stylist picks preview (Widgets page · 03 concepts): a teaser for the /stylists-picks feed */
export const STYLIST_PREVIEW = {
  eyebrow: "Stylist picks / The city edit", title: "A little more presence.", body: "Sharp layers. Quiet confidence. Discover the new power dressing.",
  img: "nf/w/stylist-city", position: "50% 40%", alt: "A woman in a charcoal suit carrying a black bag down a cobbled street",
  cta: { label: "Explore the city edit", href: "/stylists-picks" },
};
