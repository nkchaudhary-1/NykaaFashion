"use client";
import Image from "next/image";
import Link from "next/link";
import { Check } from "lucide-react";
import { useState, type ReactNode } from "react";
import { products } from "@/data/catalog";
import { labelById } from "@/data/labels";
import { PHOTOGRAPHED_IDS } from "@/data/nf-home";
import { ACTIVE, ARRIVALS, BRAND_WALL, DISCOVER, GLOBAL_STORES, IN_FOCUS, LABELS, LOOKS_FOR_YOU, MEHENDI, OCCASION, OCCASION_CARDS, PICKED, SHOP_BRANDS, SNEAKER_GUIDE, SPLURGE, SPOTLIGHT, SPOTLIGHT_LUXE, STYLISH, TOP_CATEGORIES, TREND, WEDDING } from "@/data/nf-widgets";
import { cn } from "@/lib/cn";
import { inr } from "@/lib/format";
import { track } from "@/lib/nfTrack";
import { recentlyViewed } from "@/lib/recs";
import { createStore, useStore } from "@/lib/store";
import { intentStore } from "@/stores/intent";
import { arrow, BarCta, Chips, click, Eyebrow, Photo, SampleCard, SampleHeart } from "./Flow";
import { tick } from "./motion";
import { Img, SIZES } from "./NfImg";
import { ProductRail } from "./NfProductTile";
import { EditorialLink, ModuleSection, TextCta } from "./primitives";
import { useCarousel } from "./useCarousel";

/**
 * Home 2027 · the rest of the Figma Widgets page (sections 01 Redesigned, 03 Concepts and the originals of 02 that have no
 * redesign). Same rules as Flow.tsx: flat and square, one composition per widget, captions below photographs, ₹ savings,
 * ↗ only on editorial entries, light surfaces with dark only as an inset, motion only where it means something
 * (swipe pagers and rails, variant switches, the pincode-style small interactions). Sample items are labelled illustrative.
 */

const GUT = "-mx-4 px-4 scroll-px-4 md:-mx-6 md:px-6 md:scroll-px-6 lg:-mx-8 lg:px-8 lg:scroll-px-8";

/** Edge-padded swipe rail (snap, partial next card, mouse drag on desktop). Children are <li class="shrink-0 snap-start …">. */
function Rail({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  const { ref, onScroll, handlers, dragging } = useCarousel<HTMLUListElement>();
  return (
    <ul ref={ref} {...handlers} onScroll={onScroll} data-drag aria-label={label} tabIndex={0} className={cn("scrollbar-none relative flex gap-3 overflow-x-auto pb-1 outline-offset-[-2px] select-none", GUT, dragging ? "cursor-grabbing" : "snap-x snap-mandatory lg:cursor-grab", className)}>
      {children}
    </ul>
  );
}

/** Square segmented switch for variants of one widget. */
function Seg<T extends string>({ items, value, onChange, label, module, className, scroll = false }: { items: ReadonlyArray<{ id: T; label: string }>; value: T; onChange: (v: T) => void; label: string; module: string; className?: string; /** one swipeable row instead of wrapping */ scroll?: boolean }) {
  return (
    <div role="group" aria-label={label} className={cn("flex gap-2", scroll ? cn("scrollbar-none overflow-x-auto pb-1", GUT) : "flex-wrap", className)}>
      {items.map((t) => (
        <button key={t.id} type="button" aria-pressed={value === t.id} onClick={() => { tick(6); track("home_module_click", { module, what: `tab:${t.id}` }); onChange(t.id); }} className={cn("inline-flex h-11 shrink-0 items-center whitespace-nowrap border px-4 type-stm3 transition-colors duration-200", value === t.id ? "border-nf-ink bg-nf-ink text-white" : "border-nf-ink/25 text-nf-ink hover:border-nf-ink")}>
          {t.label}
        </button>
      ))}
    </div>
  );
}

/** Underlined editorial entry line (↗). */
function EdLink({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn("type-label-sm mt-1.5 inline-flex items-center gap-1 text-nf-ink underline decoration-nf-ink/35 underline-offset-[5px]", className)}>{children}{arrow}</span>;
}

/** Three flat swipe cards: photograph, serif caption, one editorial entry. */
function LookCard({ t, module, ratio, load }: { t: { label: string; cta: string; href: string; img: string; alt: string; position?: string }; module: string; ratio: string; load?: "eager" }) {
  return (
    <Link href={t.href} onClick={click(module, t.label)} draggable={false} className="block outline-offset-4">
      <Photo f={t} ratio={ratio} sizes={SIZES.rail} load={load} />
      <p className="type-serif-sm mt-3 text-nf-ink">{t.label}</p>
      <EdLink>{t.cta}</EdLink>
    </Link>
  );
}

/* ── 01 · Trending styles ─────────────────────────────────────────────────────────────────────────────────── */
export function TrendingStyles() {
  const T = TREND;
  const ratio = ["4/5", "3/4", "4/5"];
  const drop = ["mt-0", "mt-8", "mt-3"];
  return (
    <ModuleSection id="trend" title={T.title} subtitle={T.subtitle}>
      <Rail label={T.title} className="items-start">
        {T.cards.map((c, i) => (
          <li key={c.label} className={cn("w-[62%] shrink-0 snap-start sm:w-[44%] md:w-[32%]", drop[i])}>
            <LookCard t={c} module="trend" ratio={ratio[i]} load={i === 0 ? "eager" : undefined} />
          </li>
        ))}
      </Rail>
    </ModuleSection>
  );
}

/* ── 01 · New arrivals (and 02 · Curated fresh drops) ─────────────────────────────────────────────────────── */
export function NewArrivals() {
  const A = ARRIVALS;
  const cols = [["shirts", "jeans"], ["tops", "skirts", "heels"], ["dress", "bags"]];
  const grow: Record<string, number> = { shirts: 3, jeans: 5, tops: 3, skirts: 3, heels: 2, dress: 5, bags: 3 };
  return (
    <ModuleSection id="arrivals" tone="warm" title={A.title} subtitle={A.subtitle} action={<EditorialLink href={A.all.href}>{A.all.label}</EditorialLink>}>
      <div className="flex h-[460px] gap-2 md:h-[620px] md:gap-3">
        {cols.map((col, ci) => (
          <div key={ci} className="flex min-w-0 flex-1 flex-col gap-2 md:gap-3">
            {col.map((k) => {
              const t = A.tiles.find((x) => x.key === k)!;
              return (
                <Link key={k} href={t.href} onClick={click("arrivals", t.label)} style={{ flex: `${grow[k]} 1 0%` }} className="flex min-h-0 flex-col outline-offset-4">
                  <div className="relative min-h-0 flex-1 overflow-hidden bg-white">
                    <Img imgKey={t.img} alt={t.alt} sizes={SIZES.card} position={t.position} fillParent />
                  </div>
                  <span className="type-label-sm mt-1.5 text-nf-ink">{t.label}</span>
                </Link>
              );
            })}
          </div>
        ))}
      </div>
    </ModuleSection>
  );
}

/* ── 02 · Top selling categories ──────────────────────────────────────────────────────────────────────────── */
export function TopCategories() {
  const C = TOP_CATEGORIES;
  const [a, b, c, d, e] = C.tiles;
  const cell = (t: (typeof C.tiles)[number], ratio: string, cls?: string) => (
    <Link key={t.label} href={t.href} onClick={click("categories", t.label)} className={cn("block outline-offset-4", cls)}>
      <Photo f={t} ratio={ratio} sizes={SIZES.tile} />
      <span className="type-label-sm mt-1.5 inline-block text-nf-ink">{t.label}</span>
    </Link>
  );
  return (
    <ModuleSection id="categories" tone="linen" title={C.title} subtitle={C.subtitle}>
      <div className="grid grid-cols-12 gap-x-2 gap-y-5 md:gap-x-4">
        {cell(b, "3/4", "col-span-7 row-span-2")}
        {cell(a, "1/1", "col-span-5")}
        {cell(c, "4/5", "col-span-5")}
        {cell(d, "4/5", "col-span-5")}
        {cell(e, "1/1", "col-span-7")}
      </div>
    </ModuleSection>
  );
}

/* ── 01 · Stylish brands (variants 01 / 02 / 03) as one swipe pager ───────────────────────────────────────── */
export function StylishBrands() {
  const S = STYLISH;
  const { ref, index, goTo, onScroll, handlers, dragging } = useCarousel<HTMLUListElement>();
  return (
    <ModuleSection id="stylish" tone="warm" serif title={S.title} subtitle={S.subtitle} action={<EditorialLink href={S.href}>All brands</EditorialLink>}>
      <ul ref={ref} {...handlers} onScroll={onScroll} data-drag aria-label="Stylish brands" tabIndex={0} className={cn("scrollbar-none flex gap-2 overflow-x-auto outline-offset-[-2px] select-none", dragging ? "cursor-grabbing" : "snap-x snap-mandatory lg:cursor-grab")}>
        {S.slides.map((s, i) => (
          <li key={s.id} aria-label={`Slide ${i + 1} of ${S.slides.length}`} className="w-full shrink-0 snap-center md:w-[64%]">
            {s.kind === "split" ? (
              <Link href={s.href} onClick={click("stylish", s.brand)} draggable={false} className="grid h-[216px] grid-cols-[56fr_44fr] outline-offset-4 md:h-[320px]">
                <div className="relative"><Img imgKey={s.img} alt={s.alt} sizes={SIZES.half} position={s.position} fillParent load={i === 0 ? "eager" : undefined} /></div>
                <div className={cn("flex flex-col justify-between p-4 text-white md:p-6", s.panel)}>
                  <p className="type-label-sm text-white/75">{s.eyebrow}</p>
                  <p className="type-serif-sm md:text-[32px]">{s.brand}</p>
                  <span className="type-label-sm inline-flex items-center gap-1">{s.cta}{arrow}</span>
                </div>
              </Link>
            ) : (
              <div className="grid h-[216px] grid-cols-2 gap-2 md:h-[320px]">
                {[s.a, s.b].map((x, k) => (
                  <Link key={x.brand} href={s.href} onClick={click("stylish", x.brand)} draggable={false} className="flex min-h-0 flex-col outline-offset-4">
                    <div className="relative min-h-0 flex-1"><Img imgKey={x.img} alt={x.alt} sizes={SIZES.half} position={x.position} fillParent /></div>
                    <div className={cn("p-3 text-white", k === 0 ? "bg-[#34406a]" : "bg-nf-plum")}>
                      <p className="type-serif-sm">{x.brand}</p>
                      <p className="type-label-sm mt-0.5 text-white/75">{x.line}</p>
                      <span className="type-label-sm mt-2 inline-flex items-center gap-1">{s.cta}{arrow}</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </li>
        ))}
      </ul>
      <div role="group" aria-label="Choose a brand slide" className="mt-1 flex">
        {S.slides.map((s, i) => (
          <button key={s.id} type="button" aria-label={`Show slide ${i + 1}`} aria-current={index === i} onClick={() => { tick(6); goTo(i); }} className="flex h-11 w-10 items-center justify-start">
            <span className={cn("block h-[3px] w-8 transition-colors duration-200", index === i ? "bg-nf-ink" : "bg-nf-ink/20")} />
          </button>
        ))}
      </div>
    </ModuleSection>
  );
}

/* ── 01 · Brand in spotlight (editorial) ──────────────────────────────────────────────────────────────────── */
export function BrandSpotlight() {
  const S = SPOTLIGHT;
  return (
    <ModuleSection id="spotlight" tone="sky" serif title={S.title} subtitle={S.subtitle}>
      <div className="md:grid md:grid-cols-12 md:items-end md:gap-8">
        <Photo f={S.hero} ratio="4/5" sizes={SIZES.half} className="md:col-span-7" />
        <div className="bg-white p-5 md:col-span-5 md:p-8">
          <p className="type-serif text-nf-ink">{S.brand}</p>
          <p className="type-bl2 mt-1 text-nf-muted">{S.line}</p>
          <BarCta href={S.cta.href} module="spotlight" className="mt-5">{S.cta.label}</BarCta>
        </div>
      </div>
    </ModuleSection>
  );
}

/* ── 01 · Shop by brands (variants 01 / 02) ───────────────────────────────────────────────────────────────── */
export function ShopByBrands() {
  const S = SHOP_BRANDS;
  const [a, b] = S.brands;
  return (
    <ModuleSection id="brands" tone="lilac" serif title={S.title} subtitle={S.subtitle} action={<EditorialLink href="/brands">All brands</EditorialLink>}>
      <div className="grid grid-cols-12 items-start gap-2 md:gap-4">
        <Link href={a.href} onClick={click("brands", a.label)} className="col-span-7 block outline-offset-4">
          <Photo f={a} ratio="4/5" sizes={SIZES.half} />
          <EdLink className="!mt-2.5">{a.label}</EdLink>
        </Link>
        <Link href={b.href} onClick={click("brands", b.label)} className="col-span-5 mt-8 block outline-offset-4">
          <Photo f={b} ratio="3/5" sizes={SIZES.tile} />
          <EdLink className="!mt-2.5">{b.label}</EdLink>
        </Link>
      </div>
      <ul className="mt-6 grid grid-cols-3 gap-2 md:gap-4">
        {S.categories.map((c) => (
          <li key={c.label}>
            <Link href={c.href} onClick={click("brands", c.label)} className="block outline-offset-4">
              <Photo f={c} ratio="4/5" sizes={SIZES.card} className="bg-white" />
              <span className="type-label-sm mt-1.5 inline-block text-nf-ink">{c.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </ModuleSection>
  );
}

/* ── 01 · Shop by brands (variant 03) and 02 · Fast fashion brands ────────────────────────────────────────── */
export function BrandWall() {
  const B = BRAND_WALL;
  return (
    <ModuleSection id="wall" title={B.title} subtitle={B.subtitle}>
      <ul className="grid grid-cols-3 gap-2 md:gap-3">
        {B.logos.map((l) => (
          <li key={l.name}>
            <Link href={B.all.href} aria-label={l.name} onClick={click("wall", l.name)} className="flex aspect-[5/3] items-center justify-center bg-nf-warm p-5 transition-colors duration-200 hover:bg-nf-linen active:bg-nf-linen md:p-8">
              <Image src={l.src} alt="" width={l.w} height={l.h} unoptimized={l.src.endsWith(".svg")} className="h-auto max-h-full w-auto max-w-full object-contain mix-blend-multiply" />
            </Link>
          </li>
        ))}
        <li>
          <Link href={B.all.href} onClick={click("wall", "View all")} className="flex aspect-[5/3] items-end bg-nf-ink p-3 type-stb2 text-white transition-colors hover:bg-black active:bg-black">{B.all.label}</Link>
        </li>
      </ul>
    </ModuleSection>
  );
}

/* ── 01 · Offers — Savings rail / Discount cards / Category editorial ─────────────────────────────────────── */
type SplurgeTab = "pieces" | "brands" | "categories";
export function Splurge() {
  const S = SPLURGE;
  const [tab, setTab] = useState<SplurgeTab>("pieces");
  return (
    <ModuleSection id="splurge" tone="warm" serif title={S.title} subtitle={S.subtitle}>
      <Seg<SplurgeTab> label="Offer view" module="splurge" value={tab} onChange={setTab} className="mb-6" items={[{ id: "pieces", label: "Pieces" }, { id: "brands", label: "Brands" }, { id: "categories", label: "Categories" }]} />
      {tab === "pieces" && (
        <>
          <Rail label="Pieces on offer">
            {S.pieces.map((p) => (
              <li key={p.id} className="w-[46%] shrink-0 snap-start sm:w-[30%] md:w-[24%]"><SampleCard it={p} prefix="splurge" tint="bg-white" ratio="4/5" /></li>
            ))}
          </Rail>
          <p className="type-bs1 mt-4 text-nf-muted">Illustrative prices</p>
        </>
      )}
      {tab === "brands" && (
        <ul className="grid grid-cols-2 gap-2 md:max-w-[720px] md:gap-4">
          {S.brands.map((b) => (
            <li key={b.id}>
              <Link href={b.href} onClick={click("splurge", `${b.brand} ${b.line}`)} className="block outline-offset-4">
                <div className="relative aspect-square overflow-hidden bg-white"><Img imgKey={b.img} alt={b.alt} sizes={SIZES.tile} fillParent /></div>
                <Image src="/img/nf/w/lg-cider.webp" alt={b.brand} width={500} height={126} className="mt-3 h-5 w-auto mix-blend-multiply" />
                <p className="type-bs1 mt-1 text-nf-muted">{b.line}</p>
                <p className="type-stb2 mt-0.5 text-nf-ink">{b.offer}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {tab === "categories" && (
        <div className="md:grid md:grid-cols-12 md:gap-6">
          <div className="md:col-span-7">
            <Photo f={S.editorial.hero} ratio="4/5" sizes={SIZES.half} />
            <div className="bg-white p-5">
              <Eyebrow>{S.editorial.eyebrow}</Eyebrow>
              <p className="type-serif-sm mt-2 text-nf-ink">{S.editorial.title}</p>
              <p className="type-bl2 mt-1 text-nf-muted">{S.editorial.body}</p>
            </div>
          </div>
          <ul className="mt-2 grid grid-cols-3 gap-2 md:col-span-5 md:mt-0 md:grid-cols-1 md:gap-4">
            {S.editorial.tiles.map((t) => (
              <li key={t.label}>
                <Link href={t.href} onClick={click("splurge", t.label)} className="block outline-offset-4">
                  <Photo f={t} ratio="3/4" sizes={SIZES.card} />
                  <EdLink>{t.label}</EdLink>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </ModuleSection>
  );
}

/* ── 01 · Activewear — Movement inspiration ───────────────────────────────────────────────────────────────── */
export function Activewear() {
  const A = ACTIVE;
  return (
    <ModuleSection id="active" serif title={A.title} subtitle={A.subtitle}>
      <ul className="flex flex-col md:max-w-[760px]">
        {A.bands.map((b, i) => (
          <li key={b.id}>
            <Link href={b.href} onClick={click("active", b.title)} className={cn("flex min-h-[156px] outline-offset-4 md:min-h-[220px]", b.tone, i === 1 && "flex-row-reverse")}>
              <div className="flex flex-1 flex-col justify-end p-4 md:p-6">
                <p className="type-serif-sm text-nf-ink">{b.title}</p>
                <p className="type-bl2 mt-1 text-nf-muted">{b.body}</p>
                <EdLink>Shop</EdLink>
              </div>
              <div className="relative w-[44%] shrink-0"><Img imgKey={b.img} alt={b.alt} sizes={SIZES.tile} position={b.position} fillParent /></div>
            </Link>
          </li>
        ))}
      </ul>
    </ModuleSection>
  );
}

/* ── 01 · Collection spotlight — Luxe and Darveys ─────────────────────────────────────────────────────────── */
type LuxeTab = "luxe" | "darveys";
// Real catalogue products from the Luxe labels that already carry the new photography; the second four stand in for Darveys.
const LUXE_PICKS = products.filter((p) => labelById[p.labelId]?.flags.luxe && PHOTOGRAPHED_IDS.includes(p.id)).slice(0, 8);
export function CollectionSpotlight() {
  const S = SPOTLIGHT_LUXE;
  const [tab, setTab] = useState<LuxeTab>("luxe");
  const t = S.tabs.find((x) => x.id === tab)!;
  const products = tab === "luxe" ? LUXE_PICKS.slice(0, 4) : LUXE_PICKS.slice(4, 8);
  return (
    <ModuleSection id="lux2" title={S.title} subtitle={S.subtitle}>
      <Seg<LuxeTab> label="Collection" module="lux2" value={tab} onChange={setTab} className="mb-5" items={S.tabs} />
      <div className="md:grid md:grid-cols-12 md:items-end md:gap-8">
        <div className="md:col-span-6">
          <Photo f={t} ratio="4/5" sizes={SIZES.half} />
          <div className="bg-nf-linen p-5">
            <p className="type-serif uppercase tracking-[0.08em] text-nf-ink">{t.wordmark}</p>
            <p className="type-serif-sm mt-2 text-nf-ink">{t.name}</p>
            <p className="type-bl2 mt-1 text-nf-muted">{t.line}</p>
          </div>
        </div>
        <div className="mt-6 md:col-span-6 md:mt-0">
          <ProductRail products={products} label={`${t.label} picks`} source="lux2" />
          <BarCta href={t.href} module="lux2" className="mt-6">{t.cta}</BarCta>
        </div>
      </div>
    </ModuleSection>
  );
}

/* ── 01 · Stores — Global Fashion ─────────────────────────────────────────────────────────────────────────── */
export function GlobalStores() {
  const G = GLOBAL_STORES;
  return (
    <ModuleSection id="stores" tone="warm" serif title={G.title} subtitle={G.subtitle}>
      <div className="md:grid md:grid-cols-12 md:gap-8">
        <Photo f={G.hero} ratio="4/5" sizes={SIZES.half} className="md:col-span-6" />
        <div className="md:col-span-6 md:flex md:flex-col md:justify-end">
          <ul className="mt-2 grid grid-cols-3 gap-2 md:mt-0 md:gap-3">
            {G.logos.map((l) => (
              <li key={l.name}>
                <Link href={G.cta.href} aria-label={l.name} onClick={click("stores", l.name)} className={cn("flex aspect-[3/2] items-center justify-center p-3", l.dark ? "bg-black" : "bg-white")}>
                  <Image src={l.src} alt="" width={l.w} height={l.h} className="h-auto max-h-full w-auto max-w-full object-contain" />
                </Link>
              </li>
            ))}
          </ul>
          <BarCta href={G.cta.href} module="stores" className="mt-4">{G.cta.label}</BarCta>
        </div>
      </div>
    </ModuleSection>
  );
}

/* ── 03 · Discover Stores (destination) and the Workwear Store row ────────────────────────────────────────── */
export function DiscoverStores() {
  const D = DISCOVER;
  return (
    <ModuleSection id="discover" tone="linen" serif title={D.title} subtitle={D.subtitle}>
      <div className="md:grid md:grid-cols-12">
        <Photo f={D.hero} ratio="4/3" sizes={SIZES.half} className="md:col-span-7 md:!aspect-auto" />
        <div className="flex flex-col justify-end bg-nf-plum p-5 text-white md:col-span-5 md:p-8">
          <p className="type-label-sm text-white/75">{D.caption.eyebrow}</p>
          <p className="type-serif mt-3">{D.caption.title}</p>
          <p className="type-bl2 mt-2 max-w-[36ch] text-white/85">{D.caption.body}</p>
          <Link href={D.caption.cta.href} onClick={click("discover", D.caption.title)} className="mt-6 inline-flex h-12 w-fit items-center gap-4 bg-white px-5 type-stb2 text-nf-ink transition-colors hover:bg-nf-warm active:bg-nf-warm">
            {D.caption.cta.label}{arrow}
          </Link>
        </div>
      </div>
      <Link href={D.row.href} onClick={click("discover", D.row.title)} className="mt-2 flex items-center gap-4 bg-nf-warm p-3 outline-offset-4 transition-colors hover:bg-nf-linen active:bg-nf-linen">
        <span className="relative size-[72px] shrink-0 overflow-hidden bg-white"><Img imgKey={D.row.img} alt={D.row.alt} sizes="72px" fillParent /></span>
        <span className="min-w-0 flex-1">
          <span className="type-serif-sm block text-nf-ink">{D.row.title}</span>
          <span className="type-bl2 block text-nf-muted">{D.row.body}</span>
          <EdLink>Enter store</EdLink>
        </span>
      </Link>
    </ModuleSection>
  );
}

/* ── 01 · Sneakerland style guide + Offers zone ───────────────────────────────────────────────────────────── */
export function SneakerGuide() {
  const G = SNEAKER_GUIDE;
  return (
    <ModuleSection id="guide" tone="linen" serif title={G.title} subtitle={G.subtitle}>
      <div className="grid h-[460px] grid-cols-[1.15fr_1fr] gap-2 md:h-[560px] md:gap-4">
        <Link href="/c/women/footwear" onClick={click("guide", "hero")} className="relative block outline-offset-4">
          <Img imgKey={G.hero.img} alt={G.hero.alt} sizes={SIZES.half} position={G.hero.position} fillParent />
        </Link>
        <ul className="grid grid-rows-4 gap-2 md:gap-4">
          {G.styles.map((s) => (
            <li key={s.label} className="min-h-0">
              <Link href={s.href} onClick={click("guide", s.label)} className="flex h-full flex-col outline-offset-4">
                <span className="relative min-h-0 flex-1 bg-white"><Img imgKey={s.img} alt={s.alt} sizes={SIZES.card} position="50% 55%" fillParent /></span>
                <span className="type-label-sm mt-1 text-nf-ink">{s.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-10 md:mt-14">
        <h3 className="type-serif-sm text-nf-ink">{G.zone.title}</h3>
        <p className="type-bl2 mt-1 text-nf-muted">{G.zone.subtitle}</p>
        <ul className="mt-4 border-t border-nf-ink/15 md:max-w-[640px]">
          {G.zone.rows.map((r) => (
            <li key={r.id} className="border-b border-nf-ink/15">
              <Link href={r.href} onClick={click("guide", r.edit)} className="flex items-center justify-between gap-4 py-3 outline-offset-4">
                <span className="min-w-0">
                  <span className="type-label-sm block text-nf-ink">{r.edit}</span>
                  <span className="type-bl2 block text-nf-muted">{r.name}</span>
                  <EdLink>See offers</EdLink>
                </span>
                <span className="relative h-[84px] w-[42%] shrink-0 bg-white"><Img imgKey={r.img} alt={r.alt} sizes={SIZES.card} position="50% 55%" fillParent /></span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </ModuleSection>
  );
}

/* ── 03 · In Focus (sponsored) ────────────────────────────────────────────────────────────────────────────── */
export function InFocus() {
  const F = IN_FOCUS;
  return (
    <ModuleSection id="infocus" tone="warm" serif title={F.title} action={<span className="type-bs1 text-nf-muted">{F.sponsor}</span>}>
      <div className="md:grid md:grid-cols-12 md:items-end md:gap-8">
        <Photo f={F} ratio="1/1" sizes={SIZES.half} className="md:col-span-6" />
        <div className="bg-white p-5 md:col-span-6 md:p-8">
          <p className="type-label-sm text-nf-accent">{F.brand}</p>
          <p className="type-serif mt-2 text-nf-ink">{F.headline}</p>
          <p className="type-stb2 mt-2 text-nf-ink">{F.offer}</p>
          <Chips items={F.chips} module="infocus" className="mt-4" />
          <BarCta href={F.cta.href} module="infocus" className="mt-5">{F.cta.label}</BarCta>
          <TextCta href={F.more.href} className="mt-3 inline-flex">{F.more.label}</TextCta>
        </div>
      </div>
    </ModuleSection>
  );
}

/* ── 03 · Personalisation / tabbed rail — Picked around you ───────────────────────────────────────────────── */
type PickTab = (typeof PICKED.tabs)[number]["id"];
export function PickedAroundYou() {
  const P = PICKED;
  const [tab, setTab] = useState<PickTab>("foryou");
  const intent = useStore(intentStore);
  const seen = recentlyViewed(intent, 6);
  return (
    <ModuleSection id="picked" tone="pink" serif title={P.title} subtitle={P.subtitle}>
      <Seg<PickTab> label="Picked for" module="picked" value={tab} onChange={setTab} className="mb-6" items={P.tabs} />
      {tab !== "seen" && (
        <>
          <Rail label={tab === "foryou" ? "Picked for you" : "Picked from your brands"}>
            {(tab === "foryou" ? P.foryou : P.brands).map((it) => (
              <li key={`${tab}-${it.id}`} className="w-[46%] shrink-0 snap-start sm:w-[30%] md:w-[24%]"><SampleCard it={it} prefix="picked" tint="bg-white" ratio="3/4" /></li>
            ))}
          </Rail>
          <p className="type-bs1 mt-4 text-nf-muted">{P.note}</p>
        </>
      )}
      {tab === "seen" && (seen.length ? <ProductRail products={seen} label="Seen recently" source="picked" /> : <p className="type-bl2 max-w-[40ch] text-nf-muted">Nothing viewed yet. Browse a few styles and they will appear here.</p>)}
      <TextCta href="/discover" className="mt-6 inline-flex">More to explore</TextCta>
    </ModuleSection>
  );
}

/* ── 03 · Homepage discovery — Labels to love ─────────────────────────────────────────────────────────────── */
export function LabelsToLove() {
  const L = LABELS;
  return (
    <ModuleSection id="labels" serif title={L.title} subtitle={L.subtitle}>
      <Rail label={L.title}>
        {L.items.map((b) => (
          <li key={b.brand} className="w-[52%] shrink-0 snap-start sm:w-[34%] md:w-[26%]">
            <Link href={b.href} onClick={click("labels", b.brand)} draggable={false} className="block outline-offset-4">
              <Photo f={b} ratio="3/4" sizes={SIZES.rail} />
              <p className="type-stb2 mt-3 text-nf-ink">{b.brand}</p>
              <EdLink className="!mt-1">{b.cta}</EdLink>
            </Link>
          </li>
        ))}
      </Rail>
    </ModuleSection>
  );
}

/* ── 03 · Personalised looks — Product rail concept / Full-image concept ──────────────────────────────────── */
export function LooksForYou({ variant = "rail" }: { variant?: "rail" | "stack" }) {
  const L = LOOKS_FOR_YOU;
  const [a, b, c, d] = L.looks;
  return (
    <ModuleSection id={variant === "rail" ? "looks" : "looks-stack"} tone="blush" serif title={variant === "rail" ? L.title : `${L.title}, full-image concept`} subtitle={L.subtitle}>
      {variant === "rail" ? (
        <div className="grid grid-cols-2 items-start gap-x-2 gap-y-6 md:gap-x-4">
          <div className="flex flex-col gap-6">
            <LookCard t={a} module="looks" ratio="3/5" />
            <LookCard t={c} module="looks" ratio="4/5" />
          </div>
          <div className="mt-10 flex flex-col gap-6">
            <LookCard t={b} module="looks" ratio="4/5" />
            <LookCard t={d} module="looks" ratio="3/5" />
          </div>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 md:gap-4">
          {L.stack.map((s) => <LookCard key={s.id} t={s} module="looks" ratio="3/2" />)}
        </div>
      )}
      <p className="type-bs1 mt-6 text-nf-muted">{L.note}</p>
    </ModuleSection>
  );
}

/* ── 03 · Occasion rail — For your next trip ──────────────────────────────────────────────────────────────── */
export function OccasionRail() {
  const O = OCCASION;
  const [tab, setTab] = useState(O.tabs[0].id);
  const cur = O.tabs.find((t) => t.id === tab)!;
  return (
    <ModuleSection id="occasion" tone="linen" serif title={O.title} subtitle={O.subtitle}>
      <Seg label="Occasion" module="occasion" value={tab} onChange={setTab} className="mb-6" scroll items={O.tabs} />
      <Rail label={cur.label}>
        {cur.items.map((it) => (
          <li key={`${tab}-${it.id}`} className="w-[46%] shrink-0 snap-start sm:w-[30%] md:w-[24%]"><SampleCard it={it} prefix="occasion" tint="bg-white" ratio="3/4" tag="Offer" /></li>
        ))}
      </Rail>
      <p className="type-bs1 mt-4 text-nf-muted">{O.note}</p>
    </ModuleSection>
  );
}

/* ── 02 · Shop by occasion ────────────────────────────────────────────────────────────────────────────────── */
export function OccasionCards() {
  const O = OCCASION_CARDS;
  return (
    <ModuleSection id="occasions" tone="sage" serif title={O.title} subtitle={O.subtitle}>
      <Rail label={O.title}>
        {O.cards.map((c, i) => (
          <li key={c.id} className="w-[64%] shrink-0 snap-start sm:w-[40%] md:w-[30%]">
            <Link href={c.href} onClick={click("occasions", c.title)} draggable={false} className="block outline-offset-4">
              <Photo f={c} ratio={i % 2 ? "4/5" : "3/4"} sizes={SIZES.rail} />
              <p className="type-serif-sm mt-3 text-nf-ink">{c.title}</p>
              <p className="type-bl2 text-nf-muted">{c.body}</p>
              <EdLink>Shop</EdLink>
            </Link>
          </li>
        ))}
      </Rail>
    </ModuleSection>
  );
}

/* ── 02 · Mehendi ready looks (and the Aachho product carousel) ───────────────────────────────────────────── */
export function MehendiLooks() {
  const M = MEHENDI;
  return (
    <ModuleSection id="mehendi" tone="lilac" serif title={M.title} subtitle={M.subtitle}>
      <Rail label={M.title}>
        {M.items.map((it) => (
          <li key={it.id} className="w-[72%] shrink-0 snap-start sm:w-[44%] md:w-[32%]">
            <article className={cn("flex h-full flex-col", it.tone)}>
              <div className="p-4">
                <p className="type-label-sm text-nf-muted">{it.brand}</p>
                <h3 className="type-serif-sm mt-1 text-nf-ink">{it.name}</h3>
                <p className="mt-2 flex items-baseline justify-between gap-3">
                  <span className="type-stb2 tabular-nums text-nf-ink">{inr(it.price)}</span>
                  <Link href={it.href} onClick={click("mehendi", it.name)} draggable={false} className="type-label-sm tap inline-flex items-center gap-1 text-nf-ink underline decoration-nf-ink/35 underline-offset-[5px]">View{arrow}</Link>
                </p>
              </div>
              <div className="relative aspect-[4/5] bg-white/40">
                <Img imgKey={it.img} alt={it.alt} sizes={SIZES.rail} position={it.position} fillParent />
                <SampleHeart id={`mehendi-${it.id}`} name={it.name} />
              </div>
            </article>
          </li>
        ))}
      </Rail>
      <p className="type-bs1 mt-4 text-nf-muted">{M.note}</p>
    </ModuleSection>
  );
}

/* ── 02 · Build the complete wedding look ─────────────────────────────────────────────────────────────────── */
const weddingSaved = createStore<boolean>("nf.wedding.saved", false, { persist: "local" });
export function WeddingLook() {
  const W = WEDDING;
  const [picked, setPicked] = useState<string[]>(W.items.map((i) => i.id));
  const saved = useStore(weddingSaved);
  const total = W.items.filter((i) => picked.includes(i.id)).reduce((n, i) => n + i.price, 0);
  const toggle = (id: string) => { tick(6); setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id])); weddingSaved.set(false); };
  const [o, wa, ba, he] = W.items;
  const cell = (it: (typeof W.items)[number], grow: number) => {
    const on = picked.includes(it.id);
    return (
      <div key={it.id} style={{ flex: `${grow} 1 0%` }} className="flex min-h-0 flex-col">
        <div className="relative min-h-0 flex-1 overflow-hidden bg-nf-warm">
          <Link href={it.href} aria-label={`${it.name}, view`} onClick={click("wedding", it.name)} className="absolute inset-0 block"><Img imgKey={it.img} alt={it.alt} sizes={SIZES.tile} position={it.position} fillParent /></Link>
          <button type="button" aria-pressed={on} aria-label={`Include ${it.name}`} onClick={() => toggle(it.id)} className={cn("absolute left-0 top-0 inline-flex size-11 items-center justify-center transition-colors duration-200", on ? "bg-nf-ink text-white" : "bg-white text-nf-ink")}>
            {on ? <Check size={18} aria-hidden /> : <span aria-hidden className="size-4 border border-nf-ink" />}
          </button>
        </div>
        <p className="type-bs1 mt-1.5 text-nf-muted">{it.name}</p>
        <p className="type-stb2 tabular-nums text-nf-ink">{inr(it.price)}</p>
      </div>
    );
  };
  return (
    <ModuleSection id="wedding" tone="warm" serif title={W.title} subtitle={W.subtitle}>
      <div className="flex h-[420px] gap-2 md:h-[560px] md:gap-4">
        <div className="flex min-w-0 flex-1 flex-col gap-3">{cell(o, 5)}{cell(ba, 3)}</div>
        <div className="flex min-w-0 flex-1 flex-col gap-3">{cell(wa, 3)}{cell(he, 5)}</div>
      </div>
      <div className="mt-6 flex items-center justify-between gap-4 md:max-w-[560px]">
        <p className="type-bl2 text-nf-muted">{picked.length} of {W.items.length} · <span className="type-stb2 tabular-nums text-nf-ink">{inr(total)}</span></p>
        <button type="button" disabled={!picked.length} onClick={() => { tick(14); weddingSaved.set(!saved); track("home_module_click", { module: "wedding", what: saved ? "unsave" : "save" }); }} aria-pressed={saved} className={cn("inline-flex h-12 items-center px-5 type-stb2 transition-colors duration-200 disabled:opacity-100 disabled:bg-nf-ink/20 disabled:text-nf-ink", saved ? "border border-nf-ink text-nf-ink" : "bg-nf-ink text-white hover:bg-black")}>
          {saved ? "Saved to wishlist" : `Save ${picked.length === W.items.length ? "all 4" : picked.length}`}
        </button>
      </div>
      <p className="type-bs1 mt-4 text-nf-muted">{W.note}</p>
    </ModuleSection>
  );
}
