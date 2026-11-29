// Cross-reference checks across all prototype data. Usage: node scripts/validate-data.mjs
import { existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { products, productById } from "../src/data/catalog.ts";
import { labelById } from "../src/data/labels.ts";
import { categoryById } from "../src/data/categories.ts";
import { edits, editById } from "../src/data/edits.ts";
import { stories } from "../src/data/stories.ts";
import { scenes, sceneByKey } from "../src/data/scenes.ts";
import { editProducts } from "../src/data/queries.ts";
import { TRENDING_SEARCHES } from "../src/data/content.ts";
import * as nf from "../src/data/nf-home.ts";
import { categories } from "../src/data/categories.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];
const err = (m) => errors.push(m);

for (const p of products) {
  if (!labelById[p.labelId]) err(`product ${p.id}: unknown label ${p.labelId}`);
  if (!categoryById[p.categoryPath.join("/")]) err(`product ${p.id}: unknown category ${p.categoryPath.join("/")}`);
  if (p.mrp < p.price) err(`product ${p.id}: mrp < price`);
}
for (const s of stories) {
  if (s.editId && !editById[s.editId]) err(`story ${s.id}: unknown edit ${s.editId}`);
  for (const id of s.productIds) if (!productById[id]) err(`story ${s.id}: unknown product ${id}`);
  for (const b of s.blocks) {
    if (b.t === "rail") for (const id of b.productIds) if (!productById[id]) err(`story ${s.id}: rail product ${id}`);
    if (b.t === "scene" && !sceneByKey[b.scene.replace(/^scenes\//, "")]) err(`story ${s.id}: scene ${b.scene} missing`);
  }
  for (const k of Object.values(s.cover)) if (!sceneByKey[k.replace(/^scenes\//, "")]) err(`story ${s.id}: cover scene ${k} missing`);
}
for (const sc of scenes) for (const it of sc.items) if (!productById[it.product]) err(`scene ${sc.key}: unknown product ${it.product}`);
for (const e of edits) {
  const n = editProducts(e).length;
  if (e.primary && n < 6) err(`edit ${e.id}: only ${n} products`);
  if (e.primary || e.id) {
    for (const k of [`edit-${e.id}-tall`, `edit-${e.id}-wide`]) if (!sceneByKey[k]) err(`edit ${e.id}: scene ${k} missing`);
  }
  console.log(`edit ${e.id.padEnd(16)} ${String(n).padStart(3)} products`);
}
for (const k of ["cat-women", "cat-men", "cat-kids", "cat-home", "auth-side"]) if (!sceneByKey[k]) err(`scene ${k} missing`);
console.log("trending searches:", TRENDING_SEARCHES.length);

// Optional: check generated imagery exists on disk (after rendering).
if (process.argv.includes("--images")) {
  let missing = 0;
  for (const p of products) for (const v of p.variants) for (const k of v.images) if (!existsSync(resolve(root, "public/img", `${k}.webp`))) missing++;
  for (const sc of scenes) if (!existsSync(resolve(root, "public/img/scenes", `${sc.key}.webp`))) missing++;
  console.log("missing images:", missing);
  if (missing) err(`${missing} images missing`);
}

// ── Home 2027 content (src/data/nf-home.ts): every image key has a file, every product/label/edit/category reference resolves,
//    every internal href points at a route that exists, and the "photographed" list matches the files on disk.
{
  const img = (k) => existsSync(resolve(root, "public/img", `${k}.webp`));
  const imgKeys = [
    ...nf.HERO_SLIDES.map((x) => x.img), ...nf.LEAD_INS.items.map((x) => x.img), nf.TRENDING.lead.img, ...nf.TRENDING.side.map((x) => x.img),
    ...nf.GUIDES.items.map((x) => x.img), ...nf.SPOTLIGHTS.items.map((x) => x.img), nf.LUXE.edit.img, nf.NEXPRESS.img, nf.GLOBAL.img,
    ...Object.values(nf.SEASONS).map((x) => x.img), ...Object.values(nf.COLLECTIONS).map((x) => x.img), ...nf.LOOKS.map((x) => x.img),
  ];
  for (const k of new Set(imgKeys)) if (!img(k)) err(`nf-home: image ${k} has no file`);
  for (const l of nf.LOOKS) for (const id of l.productIds) if (!productById[id]) err(`look ${l.id}: unknown product ${id}`);
  for (const t of nf.PLAN.tabs) for (const id of t.productIds) {
    if (!productById[id]) err(`plan ${t.id}: unknown product ${id}`);
    else if (productById[id].soldOut) err(`plan ${t.id}: ${id} is sold out`);
    else if (!nf.PHOTOGRAPHED_IDS.includes(id)) err(`plan ${t.id}: ${id} has no real photography`);
  }
  for (const id of nf.BRAND_WALL.labelIds) if (!labelById[id]) err(`brand wall: unknown label ${id}`);
  for (const sp of nf.SPOTLIGHTS.items) if (!labelById[sp.labelId]) err(`spotlight ${sp.id}: unknown label ${sp.labelId}`);
  for (const id of nf.PHOTOGRAPHED_IDS) {
    if (!productById[id]) err(`PHOTOGRAPHED_IDS: unknown product ${id}`);
    else if (!img(`products/${id}/v1-front`)) err(`PHOTOGRAPHED_IDS: ${id} has no front image`);
  }
  for (const s of Object.values(nf.SEASONS)) for (const c of s.page.categories) if (!categoryById[c]) err(`season ${s.id}: unknown category ${c}`);
  const hrefs = [
    ...nf.HERO_SLIDES.map((x) => x.href), ...nf.LEAD_INS.items.map((x) => x.href), nf.OFFER_STRIP.href, nf.TRENDING.lead.href, ...nf.TRENDING.side.map((x) => x.href),
    ...nf.GUIDES.items.map((x) => x.href), ...nf.SPOTLIGHTS.items.map((x) => x.href), nf.LUXE.edit.href, nf.LUXE.darveys.href, nf.NEXPRESS.href,
    ...Object.values(nf.SEASONS).flatMap((x) => x.entries.map((e) => e.href)), ...nf.GLOBAL.links.map((x) => x.href), ...nf.PLAN.tabs.map((t) => t.shop.href),
  ];
  const edit = (h) => editById[h.split("/")[2]];
  for (const h of new Set(hrefs)) {
    const ok =
      h === "/offers" || h === "/discover" || h === "/brands" || h === "/nexpress" ||
      (h.startsWith("/edits/") && edit(h)) ||
      (h.startsWith("/c/") && categoryById[h.slice(3)]) ||
      (h.startsWith("/brands/") && labelById[h.slice(8)]) ||
      (h.startsWith("/global/") && nf.COLLECTIONS[h.slice(8)]) ||
      (h.startsWith("/seasonal/") && ["winter-edit", "party-store", "nykaa-wali-shaadi"].includes(h.slice(10)));
    if (!ok) err(`nf-home: href ${h} points nowhere`);
  }
  console.log(`home 2027 content: ${new Set(imgKeys).size} images, ${new Set(hrefs).size} destinations, ${nf.LOOKS.length} looks checked`);
}

if (errors.length) {
  console.error("\n" + errors.map((e) => "✗ " + e).join("\n"));
  process.exit(1);
}
console.log(`\n✓ data OK — ${products.length} products, ${edits.length} edits, ${stories.length} stories, ${scenes.length} scenes`);
