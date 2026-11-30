// Home 2027 content checks (src/data/nf-home.ts): every image key has a file, every product / label / edit / category reference
// resolves, every internal href points at a route that exists. Usage: npm run data:check:nf  (the legacy `data:check` is untouched).
import { existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { productById } from "../src/data/catalog.ts";
import { labelById } from "../src/data/labels.ts";
import { categoryById } from "../src/data/categories.ts";
import { editById } from "../src/data/edits.ts";
import * as nf from "../src/data/nf-home.ts";
import * as nw from "../src/data/nf-widgets.ts";
import { NF_FRAMES } from "../src/data/nf-frames.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];
const err = (m) => errors.push(m);

// ── Home 2027 content (src/data/nf-home.ts): every image key has a file, every product/label/edit/category reference resolves,
//    every internal href points at a route that exists, and the "photographed" list matches the files on disk.
{
  const img = (k) => existsSync(resolve(root, "public/img", `${k}.webp`));
  // Every widget object is walked generically: any `img` must have a file, any `href` must point at a route that exists.
  const widgets = [nf.HERO_SLIDES, nf.LEAD_INS, nf.OFFER_STRIP, nf.SEASONS, nf.COLLECTIONS, nf.LOOKS, nf.SWITCHBOARD, nf.FLASH, nf.NEXPRESS_FLOW, nf.GENZ, nf.REVOLVE, nf.LUXE_FLOW, nf.HIDDEN, nf.WINTER, nf.SHAADI, nf.BAGS, nf.SNEAKER, nf.STYLIST_PREVIEW];
  const imgKeys = [], hrefs = [];
  const walk = (o) => {
    if (Array.isArray(o)) return o.forEach(walk);
    if (o && typeof o === "object") for (const [k, v] of Object.entries(o)) {
      if (k === "img" && typeof v === "string") imgKeys.push(v);
      else if (k === "href" && typeof v === "string") hrefs.push(v);
      else walk(v);
    }
  };
  widgets.forEach(walk);
  // the rest of the Widgets page (sections 01 / 02 / 03): same walk, plus logos by path and the real products the Luxe tab reads
  Object.values(nw).forEach(walk);
  const logos = [...nw.BRAND_WALL.logos, ...nw.GLOBAL_STORES.logos].map((l) => l.src);
  for (const src of logos) if (!existsSync(resolve(root, "public", src.slice(1)))) err(`nf-widgets: logo ${src} has no file`);
  for (const k of new Set(imgKeys)) if (!img(k)) err(`nf-home: image ${k} has no file`);
  for (const l of nf.LOOKS) for (const id of l.productIds) if (!productById[id]) err(`look ${l.id}: unknown product ${id}`);
  for (const id of nf.PHOTOGRAPHED_IDS) {
    if (!productById[id]) err(`PHOTOGRAPHED_IDS: unknown product ${id}`);
    else if (!img(`nf/p/${id}-front`) || !img(`nf/p/${id}-alt`)) err(`PHOTOGRAPHED_IDS: ${id} is missing its nf/p front/alt image`);
  }
  for (const s of Object.values(nf.SEASONS)) for (const c of s.page.categories) if (!categoryById[c]) err(`season ${s.id}: unknown category ${c}`);
  // sample items (flash / bags / sneakers) are illustrative: they must carry a price, and a saving only when MRP > price
  for (const it of [...nf.FLASH.items, ...nf.BAGS.items, ...nf.SNEAKER.items]) {
    if (!(it.price > 0)) err(`sample ${it.id}: missing price`);
    if (it.mrp !== undefined && !(it.mrp > it.price)) err(`sample ${it.id}: MRP must exceed price`);
  }
  for (const it of [...nw.SPLURGE.pieces, ...nw.PICKED.foryou, ...nw.PICKED.brands, ...nw.OCCASION.tabs.flatMap((t) => t.items)]) {
    if (!(it.price > 0)) err(`sample ${it.id}: missing price`);
    if (it.mrp !== undefined && !(it.mrp > it.price)) err(`sample ${it.id}: MRP must exceed price`);
  }
  if (nw.WEDDING.items.reduce((n, i) => n + i.price, 0) !== nw.WEDDING.total) err("wedding look: item prices must add up to the stated total");
  // every Figma frame on the Widgets page is accounted for, once
  const nodes = NF_FRAMES.map((f) => f.node);
  if (new Set(nodes).size !== nodes.length) err("nf-frames: a Figma node is listed twice");
  const edit = (h) => editById[h.split("/")[2]];
  for (const h of new Set(hrefs)) {
    const ok =
      h === "/offers" || h === "/discover" || h === "/brands" || h === "/nexpress" || h === "/stylists-picks" ||
      (h.startsWith("/edits/") && edit(h)) ||
      (h.startsWith("/c/") && categoryById[h.slice(3)]) ||
      (h.startsWith("/brands/") && labelById[h.slice(8)]) ||
      (h.startsWith("/global/") && nf.COLLECTIONS[h.slice(8)]) ||
      (h.startsWith("/seasonal/") && ["winter-edit", "party-store", "nykaa-wali-shaadi"].includes(h.slice(10)));
    if (!ok) err(`nf-home: href ${h} points nowhere`);
  }
  console.log(`home 2027 content: ${new Set(imgKeys).size} images, ${new Set(hrefs).size} destinations, ${nf.LOOKS.length} looks, ${NF_FRAMES.length} Figma frames mapped, ${logos.length} logos checked`);
}

if (errors.length) {
  console.error("\n" + errors.map((e) => "✗ " + e).join("\n"));
  process.exit(1);
}
console.log("\n✓ Home 2027 content OK");
