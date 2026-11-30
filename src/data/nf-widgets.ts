// Home 2027 content for the rest of the Figma Widgets page: section 01 (Redesigned widgets), 03 (Homepage concepts) and the
// original explorations of 02 that have no redesign. Same rules as nf-home.ts: structured data only, copy from the Figma
// frames, photographs exported from them (public/img/nf/w, scripts/nf/build-images.py). Items marked sample are illustrative.
import type { FlowImg, FlowTile, SampleItem } from "./nf-home";

/** 01 · Discovery — Trending styles (1:1316) */
export const TREND = {
  title: "Styles hot right now", subtitle: "The pieces everyone is wearing",
  cards: [
    { img: "nf/w/tr-teal", position: "50% 25%", alt: "A woman in a teal sleeveless top and wide black trousers", label: "Clean tailoring", cta: "Shop the look", href: "/c/women/tops" },
    { img: "nf/w/tr-gold", position: "50% 30%", alt: "A woman in a gold embellished blouse and draped skirt", label: "Drape and shimmer", cta: "Festive edit", href: "/edits/festive" },
    { img: "nf/w/tr-blue", position: "50% 20%", alt: "A woman in a cobalt wrap top and white trousers", label: "Colour, up close", cta: "New tops", href: "/c/women/tops" },
  ] satisfies FlowTile[],
};

/** 01 · Discovery — New arrivals (1:1341) and 02 · Curated fresh drops (1:298). Seven tiles cut from four photographs. */
export const ARRIVALS = {
  title: "New arrivals", subtitle: "Discover the latest additions", all: { label: "See all new", href: "/edits/new-in" },
  tiles: [
    { key: "shirts", label: "Shirts", img: "nf/w/na-shirt", position: "50% 8%", href: "/c/women/tops", alt: "A woman in a black top" },
    { key: "jeans", label: "Jeans", img: "nf/w/na-shirt", position: "50% 96%", href: "/c/women/bottoms", alt: "Wide-leg light-wash jeans" },
    { key: "tops", label: "Tops", img: "nf/w/na-tops", position: "50% 10%", href: "/c/women/tops", alt: "A white off-the-shoulder top with a rosette" },
    { key: "skirts", label: "Skirts", img: "nf/w/na-tops", position: "50% 92%", href: "/c/women/bottoms", alt: "A black full skirt" },
    { key: "heels", label: "Heels", img: "nf/w/na-heels", position: "50% 55%", href: "/c/women/footwear", alt: "Tan slingback heels" },
    { key: "dress", label: "Dress", img: "nf/w/na-dress", position: "50% 45%", href: "/c/women/dresses", alt: "A pale blue ruched mini dress" },
    { key: "bags", label: "Bags", img: "nf/w/na-bag", position: "50% 65%", href: "/c/women/bags", alt: "A cream bucket bag held against denim" },
  ],
};

/** 01 · Top selling categories (02 original 1:267) */
export const TOP_CATEGORIES = {
  title: "Top selling categories", subtitle: "What the app is buying most",
  tiles: [
    { label: "Tops", img: "nf/w/tr-blue", position: "50% 20%", href: "/c/women/tops", alt: "A cobalt wrap top" },
    { label: "Westernwear", img: "nf/w/tr-teal", position: "50% 30%", href: "/c/women/dresses", alt: "A teal top with wide trousers" },
    { label: "Shoes", img: "nf/w/tc-shoes", position: "50% 50%", href: "/c/women/footwear", alt: "Black pointed slingback flats" },
    { label: "Indianwear", img: "nf/w/tr-gold", position: "50% 30%", href: "/c/women/indianwear", alt: "A gold embellished blouse with a draped skirt" },
    { label: "Bags", img: "nf/w/tc-bag", position: "50% 50%", href: "/c/women/bags", alt: "A burgundy leather hobo bag" },
  ] satisfies Array<FlowImg & { label: string; href: string }>,
};

/** 01 · Stylish brands — Variant 01 / 02 (Aachho & August) / 03 (1:1381, 1:1646, 1:1405): one swipe pager */
export const STYLISH = {
  title: "Super stylish brands", subtitle: "Discover the latest additions", href: "/brands",
  slides: [
    { id: "aachho-split", kind: "split", img: "nf/w/sb-a", position: "50% 20%", alt: "A woman in a white ribbed tank and tan trousers", panel: "bg-[#34406a]", eyebrow: "Modern Indian", brand: "AACHHO", cta: "Discover", href: "/brands" },
    { id: "aachho-august", kind: "pair", a: { img: "nf/w/sb-a", position: "50% 20%", alt: "A woman in a white ribbed tank and tan trousers", brand: "AACHHO", line: "Modern Indian" }, b: { img: "nf/w/sb-b", position: "50% 25%", alt: "A woman in a chocolate off-shoulder top and ivory trousers", brand: "August", line: "Celebration" }, cta: "Discover", href: "/brands" },
    { id: "aachho-mono", kind: "split", img: "nf/w/sb-bw", position: "50% 30%", alt: "A black and white portrait, hair falling across the face", panel: "bg-[#161d33]", eyebrow: "Modern Indian", brand: "AACHHO", cta: "Discover", href: "/brands" },
  ] as const,
};

/** 01 · Stylish brands — Editorial spotlight (1:1682) and 02 · Brand in spotlight (1:479) */
export const SPOTLIGHT = {
  title: "Brand in spotlight", subtitle: "Super stylish brands · Discover the latest additions",
  hero: { img: "nf/w/spot-hero", position: "50% 40%", alt: "A woman in a black leather trench holding a black structured bag against a blue sky" } satisfies FlowImg,
  brand: "AACHHO", line: "Essentials • Modern Indian", cta: { label: "Explore all", href: "/brands" },
};

/** 01 · Shop by brands — Variant 01 / 02 (1:1429, 1:1613) */
export const SHOP_BRANDS = {
  title: "Shop by brands", subtitle: "Discover the latest additions",
  brands: [
    { label: "Iconic", img: "nf/w/br-iconic", position: "50% 30%", alt: "A woman in a burgundy blazer seen from behind, ICONIC lettered across the back", href: "/brands" },
    { label: "Celine Paris", img: "nf/w/br-celine", position: "50% 40%", alt: "A woman in a red coat carrying a red leather bag, CELINE PARIS lettered across it", href: "/brands" },
  ],
  categories: [
    { label: "Bags", img: "nf/w/cat-bags", href: "/c/women/bags", alt: "A burgundy pleated clutch" },
    { label: "Perfumes", img: "nf/w/cat-perfume", href: "/c/women/jewellery", alt: "A glass perfume bottle" },
    { label: "Jewellery", img: "nf/w/cat-jewel", href: "/c/women/jewellery", alt: "A sculptural gold ring" },
  ],
};

/** 01 · Shop by brands — Variant 03 (1:1568) and 02 · Fast fashion brands (1:167, 1:211) */
export const BRAND_WALL = {
  title: "Fast fashion brands", subtitle: "Everyday names, all in one place", all: { label: "View all", href: "/brands" },
  logos: [
    { name: "Vero Moda", src: "/img/nf/w/lg-vero.webp", w: 400, h: 125 }, { name: "Biba", src: "/img/nf/w/lg-biba.webp", w: 400, h: 300 },
    { name: "Levi's", src: "/img/nf/w/lg-levis.webp", w: 400, h: 166 }, { name: "Puma", src: "/img/nf/w/lg-puma.webp", w: 300, h: 168 },
    { name: "Nike", src: "/img/nf/w/lg-nike.svg", w: 183, h: 80 }, { name: "Lacoste", src: "/img/nf/w/lg-lacoste.svg", w: 182, h: 40 },
    { name: "Gap", src: "/img/nf/w/lg-gap.webp", w: 400, h: 289 }, { name: "Cider", src: "/img/nf/w/lg-cider.webp", w: 500, h: 126 },
  ],
};

/** 01 · Offers — Savings rail / Discount cards / Category editorial (1:1462, 1:1549, 1:1524) */
export const SPLURGE = {
  title: "Splurge this season", subtitle: "The pieces you love, for a little less",
  pieces: [
    { id: "knit", edit: "Iconic", name: "Rib-knit top and trousers", price: 4999, mrp: 7999, meta: "Chocolate · XS–XL", href: "/c/women/knitwear", img: "nf/w/so-brown", position: "50% 25%", alt: "A woman in a chocolate knit top and matching trousers" },
    { id: "pair", edit: "Iconic", name: "Sleeveless top and pleated trousers", price: 4999, mrp: 7999, meta: "Ivory · XS–XL", href: "/c/women/tops", img: "nf/w/so-cream", position: "50% 25%", alt: "A woman in an ivory sleeveless top and wide trousers" },
    { id: "dress", edit: "Iconic", name: "Ruched mini dress", price: 4999, mrp: 7999, meta: "Powder blue · XS–XL", href: "/c/women/dresses", img: "nf/w/na-dress", position: "50% 30%", alt: "A woman in a powder-blue ruched mini dress" },
  ] satisfies SampleItem[],
  brands: [
    { id: "perfumes", brand: "Cider", line: "Perfumes", offer: "At 20% off", img: "nf/w/cat-perfume", href: "/brands", alt: "A glass perfume bottle" },
    { id: "bags", brand: "Cider", line: "Bags", offer: "At 20% off", img: "nf/w/cat-bags", href: "/brands", alt: "A burgundy pleated clutch" },
  ],
  editorial: {
    hero: { img: "nf/w/so-bride", position: "50% 25%", alt: "A woman in a red embroidered veil and lehenga, in profile" } satisfies FlowImg,
    eyebrow: "Category editorial", title: "Dressed for the season", body: "Westernwear, Indianwear and the finishing touches, for a little less.",
    tiles: [
      { label: "Westernwear", img: "nf/w/tr-teal", position: "50% 25%", href: "/c/women/dresses", alt: "A woman in a teal top and wide trousers" },
      { label: "Indianwear", img: "nf/w/tr-gold", position: "50% 30%", href: "/c/women/indianwear", alt: "A woman in a gold embellished blouse" },
      { label: "Accessories", img: "nf/w/tc-bag", position: "50% 50%", href: "/c/women/bags", alt: "A burgundy leather bag" },
    ],
  },
};

/** 01 · Activewear — Movement inspiration (1:1766) and 02 · Activewear spotlight (1:250) */
export const ACTIVE = {
  title: "Make time to move", subtitle: "Activewear for every pace.",
  bands: [
    { id: "easy", tone: "bg-nf-linen", title: "Take it easy", body: "Comfort for slower days.", img: "nf/w/aw-brown", position: "50% 38%", alt: "A woman walking in a brown cropped top and shorts", href: "/c/women/tops" },
    { id: "pace", tone: "bg-nf-blush", title: "Pick up the pace", body: "Styles for life on the go.", img: "nf/w/aw-navy", position: "50% 40%", alt: "A woman in a navy sports bra and shorts", href: "/c/women/bottoms" },
    { id: "flow", tone: "bg-nf-sage", title: "Find your flow", body: "Ease into every stretch.", img: "nf/w/aw-sage", position: "50% 40%", alt: "A woman in a sage cropped top and leggings, arms raised", href: "/c/women/tops" },
  ],
};

/** 01 · Collection Spotlight — Luxe (1:1820), Previous reference — Luxe and Darveys (1:1702), 02 · Previous exploration (1:361), Luxury hero banner (1:426) */
export const SPOTLIGHT_LUXE = {
  title: "Collection spotlight", subtitle: "Luxe and Darveys",
  tabs: [
    { id: "luxe", label: "Luxe", wordmark: "Luxe", name: "The Luxe collection", line: "Explore our premium fashion edit.", img: "nf/w/lx-gold", position: "50% 40%", alt: "A woman in a champagne sequinned strapless dress", cta: "Shop Luxe", href: "/edits/luxe", ids: ["maa-01", "maa-02", "maa-03"] },
    { id: "darveys", label: "Darveys", wordmark: "Darveys", name: "Designer finds", line: "Global luxury houses, gathered into one considered edit.", img: "nf/luxe-hero", position: "50% 30%", alt: "A woman in an ivory suit seated in a stone archway", cta: "Shop Darveys", href: "/global/darveys", ids: ["til-01", "noo-01", "lik-01"] },
  ] as const,
};

/** 01 · Stores — Global Fashion (1:1853) */
export const GLOBAL_STORES = {
  title: "Global Stores", subtitle: "Discover fashion from around the world.",
  hero: { img: "nf/w/gs-hero", position: "50% 30%", alt: "A woman in a dark leather jacket standing on a rock among cherry branches" } satisfies FlowImg,
  logos: [
    { name: "Prada", src: "/img/nf/w/gs-prada.webp", dark: true, w: 360, h: 360 },
    { name: "Boss", src: "/img/nf/w/gs-boss.webp", dark: false, w: 360, h: 240 },
    { name: "Only", src: "/img/nf/w/gs-only.webp", dark: false, w: 360, h: 203 },
  ],
  cta: { label: "Explore stores", href: "/global/global-store" },
};

/** 03 · Discover Stores destination (1:63) and Additional destination (1:76) */
export const DISCOVER = {
  title: "Discover Stores", subtitle: "Step into a new style point of view.",
  hero: { img: "nf/w/ds-occasion", position: "50% 40%", alt: "Two women in a pink and a mustard lehenga walking through a flower-hung sandstone lane" } satisfies FlowImg,
  caption: { eyebrow: "NF / Destination", title: "The Occasion Store", body: "From the first celebration to the after-party.", cta: { label: "Enter store", href: "/seasonal/party-store" } },
  row: { img: "nf/w/ds-work", alt: "A woman in a dark trouser suit walking down a cobbled street, in black and white", title: "The Workwear Store", body: "For your every day, elevated.", href: "/c/women/jackets" },
};

/** 01 · Sneakerland — Sneaker Style Guide (1:1738) and Offers Zone — Sneaker Picks (1:1792) */
export const SNEAKER_GUIDE = {
  title: "Sneaker style guide", subtitle: "Explore sneakers by style and occasion.",
  hero: { img: "nf/w/sg-hero", position: "50% 55%", alt: "A woman lacing a cream and brown trainer" } satisfies FlowImg,
  styles: [
    { label: "Everyday", img: "nf/w/sz-everyday", href: "/c/women/footwear", alt: "A cream and tan chunky trainer" },
    { label: "Streetwear", img: "nf/w/sg-shoe", href: "/c/women/footwear", alt: "A brown and cream runner" },
    { label: "Sport", img: "nf/w/sz-outdoor", href: "/c/women/footwear", alt: "A grey technical trail sneaker" },
    { label: "Weekend", img: "nf/w/sz-retro", href: "/c/women/footwear", alt: "A pink and cream retro sneaker" },
  ],
  zone: {
    title: "Offers zone", subtitle: "Explore offers on sneakers",
    rows: [
      { id: "everyday", edit: "Everyday edit", name: "Cream Sport Sneaker", img: "nf/w/sz-everyday", href: "/c/women/footwear", alt: "A cream sport sneaker" },
      { id: "outdoor", edit: "Outdoor edit", name: "Grey Trail Sneaker", img: "nf/w/sz-outdoor", href: "/c/women/footwear", alt: "A grey trail sneaker" },
      { id: "retro", edit: "Retro edit", name: "Pink Retro Sneaker", img: "nf/w/sz-retro", href: "/c/women/footwear", alt: "A pink retro sneaker" },
    ],
  },
};

/** 03 · Homepage opening — In Focus (1:141). Sponsored placement. */
export const IN_FOCUS = {
  title: "In Focus", sponsor: "Sponsored*",
  brand: "KAZO", headline: "Statement pieces. Effortless impact.", offer: "Up to 50% off",
  img: "nf/w/if-kazo", position: "50% 35%", alt: "A woman in a burgundy long-sleeved dress beside a travertine column",
  chips: [{ label: "Occasionwear", href: "/edits/festive" }, { label: "Westernwear", href: "/c/women/dresses" }],
  cta: { label: "Explore KAZO", href: "/brands" }, more: { label: "Explore more brands", href: "/brands" },
};

/** 03 · Personalisation / Tabbed rail — Picked around you (1:82). Sample items; the third tab reads the real recently-viewed list. */
export const PICKED = {
  title: "Picked around you", subtitle: "Fresh finds from the styles you explored.", note: "Illustrative prices",
  tabs: [
    { id: "foryou", label: "For you" }, { id: "brands", label: "Brands" }, { id: "seen", label: "Seen recently" },
  ] as const,
  foryou: [
    { id: "waist", edit: "Maaesa", name: "Tailored denim waistcoat", price: 1799, mrp: 2999, meta: "Navy · XS–XL", href: "/c/women/jackets", img: "nf/w/pk-denim", position: "50% 25%", alt: "A woman in a denim waistcoat and wide jeans" },
    { id: "shirt", edit: "Maaesa", name: "Everyday cotton shirt", price: 1499, mrp: 2499, meta: "Ivory · XS–XXL", href: "/c/women/tops", img: "nf/w/pk-shirt", position: "50% 25%", alt: "A woman in a white cotton shirt and beige trousers" },
    { id: "midi", edit: "Maaesa", name: "Square-neck midi dress", price: 2099, mrp: 3499, meta: "Black · XS–XL", href: "/c/women/dresses", img: "nf/w/pk-dress", position: "50% 25%", alt: "A woman in a black square-neck midi dress" },
  ] satisfies SampleItem[],
  brands: [
    { id: "kazo", edit: "KAZO", name: "Fit-and-flare dress", price: 3299, mrp: 4999, meta: "Burgundy · XS–XL", href: "/brands", img: "nf/w/lb-kazo", position: "50% 25%", alt: "A woman in a burgundy fit-and-flare dress" },
    { id: "libas", edit: "Libas", name: "Embroidered anarkali set", price: 3999, mrp: 5499, meta: "Sage · S–XXL", href: "/c/women/indianwear", img: "nf/w/lb-libas", position: "50% 25%", alt: "A woman in a sage embroidered anarkali" },
    { id: "maaesa", edit: "Maaesa", name: "Tailored denim waistcoat", price: 1799, mrp: 2999, meta: "Navy · XS–XL", href: "/c/women/jackets", img: "nf/w/pk-denim", position: "50% 25%", alt: "A woman in a denim waistcoat and wide jeans" },
  ] satisfies SampleItem[],
};

/** 03 · Homepage discovery — Labels to love (1:45) */
export const LABELS = {
  title: "Labels to love", subtitle: "New perspectives from familiar names.",
  items: [
    { brand: "Maaesa", cta: "Explore denim", img: "nf/w/pk-denim", position: "50% 20%", alt: "A woman in a denim waistcoat and wide jeans", href: "/c/women/jackets" },
    { brand: "Libas", cta: "Explore Indianwear", img: "nf/w/lb-libas", position: "50% 20%", alt: "A woman in a sage embroidered anarkali", href: "/c/women/indianwear" },
    { brand: "KAZO", cta: "Shop occasionwear", img: "nf/w/lb-kazo", position: "50% 20%", alt: "A woman in a burgundy dress beside a travertine column", href: "/edits/festive" },
  ],
};

/** 03 · Personalised looks — Product rail concept (1:589) and Full-image concept (1:653) */
export const LOOKS_FOR_YOU = {
  title: "Looks for you", subtitle: "Curated · ₹12k–30k · luxury festive", note: "Based on a simulated profile",
  looks: [
    { id: "cocoa", label: "Cocoa, head to toe", cta: "Shop the look", img: "nf/w/lf-brown", position: "50% 20%", alt: "A woman in a cocoa knit top and wide trousers", href: "/c/women/knitwear" },
    { id: "ivory", label: "Ivory, softened", cta: "Shop the look", img: "nf/w/lf-cream", position: "50% 20%", alt: "A woman in an ivory sleeveless top and pleated trousers", href: "/c/women/tops" },
    { id: "sage", label: "Sage suiting", cta: "Shop the look", img: "nf/w/lf-green", position: "50% 20%", alt: "A woman in a sage trouser suit", href: "/c/women/jackets" },
    { id: "noir", label: "After-hours noir", cta: "Shop the look", img: "nf/w/lf-black", position: "50% 20%", alt: "A woman in a black blazer and trousers against a dark ground", href: "/c/women/jackets" },
  ],
  stack: [
    { id: "zip-a", label: "Rust zip-through", cta: "Shop jackets", img: "nf/w/lf-zip-a", position: "50% 40%", alt: "A woman in a rust zip-through jacket", href: "/c/women/jackets" },
    { id: "zip-c", label: "Blush zip-through", cta: "Shop jackets", img: "nf/w/lf-zip-c", position: "50% 30%", alt: "A woman in a blush zip-through jacket", href: "/c/women/jackets" },
  ],
};

/** 03 · Occasion rail — For your next trip (1:683) */
export const OCCASION = {
  title: "For your next trip", subtitle: "Airport ready · Packable · Luxury resort wear", note: "Illustrative prices",
  tabs: [
    { id: "airport", label: "Airport ready", items: [
      { id: "a1", edit: "Revolve", name: "Black tank top", price: 1036, mrp: 1295, meta: "Black · XS–L", href: "/c/women/tops", img: "nf/w/oc-airport", position: "50% 25%", alt: "A woman in a black tank top and light jeans" },
      { id: "a2", edit: "Revolve", name: "White tank top", price: 1036, mrp: 1295, meta: "White · XS–L", href: "/c/women/tops", img: "nf/w/oc-brunch", position: "50% 25%", alt: "A woman in a white tank top and a denim skirt" },
      { id: "a3", edit: "Revolve", name: "Sleeveless knit top", price: 1036, mrp: 1295, meta: "Ivory · XS–L", href: "/c/women/tops", img: "nf/w/oc-trip", position: "50% 25%", alt: "A woman in a white sleeveless top and beige trousers" },
    ] satisfies SampleItem[] },
    { id: "brunch", label: "Sunday brunch", items: [
      { id: "b1", edit: "Revolve", name: "White tank top", price: 1036, mrp: 1295, meta: "White · XS–L", href: "/c/women/tops", img: "nf/w/oc-brunch", position: "50% 25%", alt: "A woman in a white tank top and a denim skirt" },
      { id: "b2", edit: "Revolve", name: "Sleeveless knit top", price: 1036, mrp: 1295, meta: "Ivory · XS–L", href: "/c/women/tops", img: "nf/w/oc-trip", position: "50% 25%", alt: "A woman in a white sleeveless top and beige trousers" },
      { id: "b3", edit: "Revolve", name: "Black tank top", price: 1036, mrp: 1295, meta: "Black · XS–L", href: "/c/women/tops", img: "nf/w/oc-airport", position: "50% 25%", alt: "A woman in a black tank top and light jeans" },
    ] satisfies SampleItem[] },
    { id: "sea", label: "Seacation", items: [
      { id: "s1", edit: "Revolve", name: "Ruffle maxi dress", price: 2799, mrp: 3499, meta: "Raspberry · XS–L", href: "/c/women/dresses", img: "nf/w/oc-sea", position: "50% 25%", alt: "A woman in a raspberry ruffle maxi dress in a garden" },
      { id: "s2", edit: "Revolve", name: "Black tank top", price: 1036, mrp: 1295, meta: "Black · XS–L", href: "/c/women/tops", img: "nf/w/oc-airport", position: "50% 25%", alt: "A woman in a black tank top and light jeans" },
      { id: "s3", edit: "Revolve", name: "White tank top", price: 1036, mrp: 1295, meta: "White · XS–L", href: "/c/women/tops", img: "nf/w/oc-brunch", position: "50% 25%", alt: "A woman in a white tank top and a denim skirt" },
    ] satisfies SampleItem[] },
    { id: "party", label: "Party", items: [
      { id: "p1", edit: "Revolve", name: "Satin crouch dress", price: 3199, mrp: 3999, meta: "Crimson · XS–L", href: "/seasonal/party-store", img: "nf/w/oc-date", position: "50% 25%", alt: "A woman crouching in a red coat and heels" },
      { id: "p2", edit: "Revolve", name: "Ruffle maxi dress", price: 2799, mrp: 3499, meta: "Raspberry · XS–L", href: "/c/women/dresses", img: "nf/w/oc-sea", position: "50% 25%", alt: "A woman in a raspberry ruffle maxi dress in a garden" },
      { id: "p3", edit: "Revolve", name: "Printed waistcoat dress", price: 2399, mrp: 2999, meta: "Rust · XS–L", href: "/c/women/dresses", img: "nf/w/oc-print", position: "50% 25%", alt: "A woman in a printed waistcoat dress" },
    ] satisfies SampleItem[] },
  ],
};

/** 02 · Shop by occasion (1:386) */
export const OCCASION_CARDS = {
  title: "Shop by occasion", subtitle: "Daily power dressing, date nights and more",
  cards: [
    { id: "office", title: "Office looks", body: "Daily power dressing", img: "nf/w/oc-office", position: "50% 30%", alt: "A woman in a black trouser suit seated on a chair", href: "/c/women/jackets" },
    { id: "date", title: "Date night", body: "Colour that turns heads", img: "nf/w/oc-date", position: "50% 30%", alt: "A woman crouching in a red coat and heels", href: "/seasonal/party-store" },
    { id: "resort", title: "Resort days", body: "Swim, stretch, repeat", img: "nf/w/oc-resort", position: "50% 25%", alt: "A woman in a tie-dye bikini top and shorts", href: "/c/women/bottoms" },
    { id: "print", title: "Print stories", body: "Waistcoats and wraps", img: "nf/w/oc-print", position: "50% 25%", alt: "A woman in a patterned waistcoat dress", href: "/c/women/dresses" },
  ],
};

/** 02 · Mehendi ready looks (1:497) and Aachho product carousel (1:438). Sample items. */
export const MEHENDI = {
  title: "Mehendi ready looks for you", subtitle: "Curated · ₹12k–30k · luxury festive", note: "Illustrative prices",
  items: [
    { id: "choc", brand: "Aachho", name: "Chocolate Knit Dress", price: 14999, tone: "bg-nf-blush", img: "nf/w/lf-brown", position: "50% 20%", alt: "A woman in a chocolate knit top and trousers", href: "/c/women/dresses" },
    { id: "ivory", brand: "Aachho", name: "Ivory Sleeveless Co-ord", price: 14999, tone: "bg-nf-linen", img: "nf/w/lf-cream", position: "50% 20%", alt: "A woman in an ivory sleeveless top and trousers", href: "/c/women/tops" },
  ],
};

/** 02 · Build the complete wedding look (1:660). Sample items; prices add up to the ₹42,800 in the Figma frame. */
export const WEDDING = {
  title: "Build the complete wedding look", subtitle: "Outfit + accessories + footwear · ₹42,800 total · add all 4", note: "Illustrative prices",
  total: 42800,
  items: [
    { id: "outfit", name: "Silk shirt and trousers", price: 12800, img: "nf/w/ww-outfit", position: "50% 25%", alt: "A woman in a beige silk shirt and white trousers", href: "/c/women/tops" },
    { id: "watch", name: "Gold bracelet watch", price: 9900, img: "nf/w/ww-watch", position: "50% 50%", alt: "A gold bracelet watch on champagne satin", href: "/c/women/jewellery" },
    { id: "bags", name: "Structured handbags", price: 11500, img: "nf/w/ww-bags", position: "50% 60%", alt: "Three structured leather handbags in black, sand and tan", href: "/c/women/bags" },
    { id: "heels", name: "Bow slingback heels", price: 8600, img: "nf/w/ww-heels", position: "50% 50%", alt: "Cream slingback heels with a black bow", href: "/c/women/footwear" },
  ],
};
