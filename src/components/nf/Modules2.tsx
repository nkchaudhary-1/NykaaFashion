"use client";
import { useState } from "react";
import { Img } from "./NfImg";
import { productById } from "@/data/catalog";
import { LOOKS } from "@/data/nf-home";
import { nfImage } from "@/lib/nfProduct";
import { recentlyViewed } from "@/lib/recs";
import { useStore } from "@/lib/store";
import { useWishlist } from "@/stores/commerce";
import { intentStore } from "@/stores/intent";
import { useSavedLooks } from "@/stores/looks";
import Link from "next/link";
import { NfProductTile, ProductRail } from "./NfProductTile";
import { ModuleSection, TextCta } from "./primitives";

/* ── Utility widgets (text CTA, never the ↗ arrow) ─────────────────────────────────────────────────────────────── */
export function RecentlyViewedModule() {
  const intent = useStore(intentStore);
  const [all, setAll] = useState(false);
  const items = recentlyViewed(intent, 9).slice(0, 8);
  if (items.length < 2) return null;
  return (
    <ModuleSection
      id="recent"
      title="Recently viewed"
      action={
        <button type="button" aria-expanded={all} onClick={() => setAll((a) => !a)} className="tap link-u type-stb2 text-nf-ink">
          {all ? "Show less" : "View all"}
        </button>
      }
    >
      {all ? (
        <ul className="grid grid-cols-2 gap-x-2 gap-y-6 md:grid-cols-4 md:gap-x-4 lg:gap-x-6">
          {items.map((p) => (
            <li key={p.id}><NfProductTile product={p} source="recently-viewed" /></li>
          ))}
        </ul>
      ) : (
        <ProductRail products={items} label="Recently viewed" source="recently-viewed" />
      )}
    </ModuleSection>
  );
}

export function YourCollections() {
  const looks = useSavedLooks();
  const wish = useWishlist();
  if (!looks.length && !wish.length) return null;
  const lookImgs = looks.map((id) => LOOKS.find((l) => l.id === id)?.img).filter(Boolean).slice(0, 3) as string[];
  const wishImgs = wish.map((w) => productById[w.productId]).filter(Boolean).slice(0, 3).map((p) => nfImage(p));
  const tile = (title: string, count: number, imgs: string[], href: string, cut: boolean) => (
    <Link href={href} className="group block bg-nf-warm p-3 transition-colors duration-200 hover:bg-nf-linen md:p-4">
      <div className="flex h-20 items-end gap-1.5 md:h-24">
        {imgs.length ? imgs.map((k) => (
          <div key={k} className="relative h-full flex-1 overflow-hidden bg-white">
            <Img imgKey={k} alt="" sizes="96px" cover={!cut} fillParent imgClassName={cut ? "object-contain object-bottom" : undefined} />
          </div>
        )) : <p className="type-bs1 text-nf-muted">Nothing saved yet</p>}
      </div>
      <p className="type-stb2 mt-3 text-nf-ink">{title}</p>
      <p className="type-bs1 text-nf-muted">{count} {count === 1 ? "item" : "items"}</p>
    </Link>
  );
  return (
    <ModuleSection id="collections" title="Your collections" action={<TextCta href="/wishlist">View all</TextCta>}>
      <div className="grid grid-cols-2 gap-2 md:max-w-[640px] md:gap-4">
        {tile("Saved looks", looks.length, lookImgs, "/stylists-picks?saved=1", true)}
        {tile("Wishlist", wish.length, wishImgs, "/wishlist", false)}
      </div>
    </ModuleSection>
  );
}
