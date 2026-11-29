"use client";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useId, useRef, useState } from "react";
import { Img, SIZES } from "@/components/ui/Img";
import { ProductCard } from "@/components/product/ProductCard";
import { Rail } from "@/components/product/Rail";
import { heroImage, productById } from "@/data/catalog";
import { labelById } from "@/data/labels";
import { BRAND_WALL, GLOBAL, LOOKS, SEASONS, SEASON_ORDER, type SeasonId } from "@/data/nf-home";
import { usePrefersReducedMotion } from "@/hooks/useMediaQuery";
import { cn } from "@/lib/cn";
import { recentlyViewed } from "@/lib/recs";
import { track } from "@/lib/track";
import { useStore } from "@/lib/store";
import { useWishlist } from "@/stores/commerce";
import { intentStore } from "@/stores/intent";
import { useSavedLooks } from "@/stores/looks";
import { EditorialLink, ModuleSection, Scrim, TextCta } from "./primitives";

/* ── 7 · Seasonal destination ──────────────────────────────────────────────────────────────────────────────────
   One reusable structure — hero, title, three category entries — applied to Winter, Party Store and Nykaa Wali Shaadi.
   The caption sits below the hero (no text over the model); switching seasons cross-fades. */
export function SeasonalDestination({ initial = "winter" }: { initial?: SeasonId }) {
  const [id, setId] = useState<SeasonId>(initial);
  const reduce = usePrefersReducedMotion();
  const base = useId();
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const s = SEASONS[id];

  const pick = (next: SeasonId, focus = false) => {
    setId(next);
    track("season_switch", { season: next });
    if (focus) tabs.current[SEASON_ORDER.indexOf(next)]?.focus();
  };
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    pick(SEASON_ORDER[(i + d + SEASON_ORDER.length) % SEASON_ORDER.length], true);
  };

  return (
    <ModuleSection id="seasonal" tone="blush" title="Seasonal destinations" hideTitle>
      <div role="tablist" aria-label="Seasonal destinations" className="scrollbar-none -mx-4 mb-5 flex gap-2 overflow-x-auto px-4 md:mx-0 md:mb-6 md:px-0 lg:mb-8">
        {SEASON_ORDER.map((sid, i) => {
          const on = sid === id;
          return (
            <button key={sid} ref={(el) => { tabs.current[i] = el; }} id={`${base}-tab-${sid}`} role="tab" aria-selected={on} aria-controls={`${base}-panel`} tabIndex={on ? 0 : -1} onClick={() => pick(sid)} onKeyDown={(e) => onKey(e, i)} className={cn("h-11 shrink-0 border px-4 type-stm3 transition-colors duration-200", on ? "border-nf-ink bg-nf-ink text-white" : "border-nf-ink/20 bg-white text-nf-ink hover:border-nf-ink")}>
              {SEASONS[sid].chip}
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={id} id={`${base}-panel`} role="tabpanel" aria-labelledby={`${base}-tab-${id}`} initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }} className="lg:grid lg:grid-cols-12 lg:items-center lg:gap-12">
          <div className="lg:col-span-7">
            <Link href={s.entries[0].href} className="group block" aria-label={`${s.eyebrow}: ${s.title}`}>
              <div className="nf-reveal relative aspect-[4/3] overflow-hidden md:aspect-[16/9]">
                <Img imgKey={s.img} alt={s.alt} sizes={SIZES.half} position={s.position} fillParent imgClassName="transition-transform duration-[1400ms] ease-editorial group-hover:scale-[1.03]" />
              </div>
              <div className="bg-nf-dark px-4 py-4 text-white md:px-6">
                <p className="type-label-sm text-white/75">{s.eyebrow}</p>
                <p className="type-h2 mt-1">{s.title}</p>
              </div>
            </Link>
          </div>
          <div className="mt-6 lg:col-span-5 lg:mt-0">
            <h3 className="type-h3 text-nf-ink md:type-h2">{s.heading}</h3>
            <p className="type-bs1 mt-1 text-nf-muted md:type-bl2">{s.subtitle}</p>
            <ul className="mt-4 grid grid-cols-3 gap-2 md:mt-6 md:gap-3 lg:grid-cols-1">
              {s.entries.map((e) => (
                <li key={e.label}>
                  <Link href={e.href} className="group flex h-11 items-center justify-between gap-2 bg-white px-3 type-stm3 text-nf-ink transition-colors duration-200 hover:bg-nf-ink hover:text-white active:scale-[0.99] md:h-12 md:px-4 md:type-stm2 lg:h-14">
                    <span className="truncate">{e.label}</span>
                    <ArrowUpRight aria-hidden size={13} className="hidden shrink-0 transition-transform duration-300 group-hover:-translate-y-px group-hover:translate-x-px md:block" />
                  </Link>
                </li>
              ))}
            </ul>
            <EditorialLink href={`/seasonal/${s.id === "winter" ? "winter-edit" : s.id === "party" ? "party-store" : "nykaa-wali-shaadi"}`} className="mt-5 lg:mt-8">Enter {s.chip}</EditorialLink>
          </div>
        </motion.div>
      </AnimatePresence>
    </ModuleSection>
  );
}

/* ── 8 · Global discovery ──────────────────────────────────────────────────────────────────────────────────────── */
export function GlobalDiscovery() {
  return (
    <ModuleSection id="global" tone="warm" title={GLOBAL.title} subtitle={GLOBAL.subtitle}>
      <div className="lg:grid lg:grid-cols-12 lg:items-center lg:gap-12">
        <Link href={GLOBAL.links[0].href} className="group relative block overflow-hidden lg:col-span-7" aria-label={`${GLOBAL.eyebrow}: ${GLOBAL.headline}`}>
          <div className="nf-reveal relative aspect-[360/195] md:aspect-[16/9]">
            <Img imgKey={GLOBAL.img} alt={GLOBAL.alt} sizes={SIZES.half} position={GLOBAL.position} fillParent imgClassName="transition-transform duration-[1400ms] ease-editorial group-hover:scale-[1.04]" />
            <Scrim>
              <p className="type-label-sm text-white/80">{GLOBAL.eyebrow}</p>
              <p className="type-h3 mt-1 md:type-h2">{GLOBAL.headline}</p>
            </Scrim>
          </div>
        </Link>
        <div className="mt-4 lg:col-span-5 lg:mt-0">
          <ul className="grid grid-cols-3 divide-x divide-nf-ink/10 border-y border-nf-ink/10 lg:grid-cols-1 lg:divide-x-0 lg:divide-y">
            {GLOBAL.links.map((l) => (
              <li key={l.label}>
                <Link href={l.href} className="group flex min-h-11 items-center justify-between gap-1 px-2 py-3 type-stm3 text-nf-ink first:pl-0 md:type-stm2 lg:min-h-16 lg:px-0 lg:type-h4">
                  <span>{l.label}</span>
                  <ArrowUpRight aria-hidden size={13} className="shrink-0 transition-transform duration-300 group-hover:-translate-y-px group-hover:translate-x-px" />
                </Link>
              </li>
            ))}
          </ul>
          <p className="type-bs1 mt-4 text-nf-muted md:type-bl2">{GLOBAL.note}</p>
        </div>
      </div>
    </ModuleSection>
  );
}

/* ── 9 · New-buyer brands ──────────────────────────────────────────────────────────────────────────────────────────
   Six identities at once, one consistent tile size; names stand in for approved logos. */
export function NewBuyerBrands() {
  return (
    <ModuleSection id="brands" title={BRAND_WALL.title} subtitle={BRAND_WALL.subtitle}>
      <ul className="grid grid-cols-3 gap-2 md:gap-3 lg:grid-cols-6 lg:gap-4">
        {BRAND_WALL.labelIds.map((id) => {
          const l = labelById[id];
          return (
            <li key={id}>
              <Link href={`/brands/${id}`} aria-label={l.name} className="group flex h-20 items-end bg-nf-warm p-3 transition-colors duration-200 hover:bg-nf-ink hover:text-white active:scale-[0.99] md:h-24 lg:h-28">
                <span className="type-stb2 line-clamp-2 uppercase tracking-[0.03em] text-nf-ink group-hover:text-white md:type-stb1">{l.name}</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <EditorialLink href={BRAND_WALL.all.href} className="mt-5 md:mt-6">{BRAND_WALL.all.label}</EditorialLink>
    </ModuleSection>
  );
}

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
            <li key={p.id}><ProductCard product={p} source="recently-viewed" sizes={SIZES.card} /></li>
          ))}
        </ul>
      ) : (
        <Rail label="Recently viewed" itemClass="w-[44vw] sm:w-[30vw] lg:w-[20vw] xl:w-[16vw]">
          {items.map((p) => <ProductCard key={p.id} product={p} source="recently-viewed" sizes={SIZES.rail} />)}
        </Rail>
      )}
    </ModuleSection>
  );
}

export function YourCollections() {
  const looks = useSavedLooks();
  const wish = useWishlist();
  if (!looks.length && !wish.length) return null;
  const lookImgs = looks.map((id) => LOOKS.find((l) => l.id === id)?.img).filter(Boolean).slice(0, 3) as string[];
  const wishImgs = wish.map((w) => productById[w.productId]).filter(Boolean).slice(0, 3).map((p) => heroImage(p));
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
