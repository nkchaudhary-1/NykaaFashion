"use client";
import Link from "next/link";
import { ArrowUpRight, Eye } from "lucide-react";
import { SaveButton } from "@/components/product/SaveButton";
import { Img, SIZES } from "@/components/ui/Img";
import { products } from "@/data/catalog";
import { GUIDES, LUXE, NEXPRESS, PHOTOGRAPHED_IDS, SPOTLIGHTS, TRENDING } from "@/data/nf-home";
import type { Product } from "@/data/types";
import { cn } from "@/lib/cn";
import { setUI } from "@/stores/ui";
import { inr } from "@/lib/format";
import { heroImage } from "@/data/catalog";
import { EditorialLink, ModuleSection, Scrim } from "./primitives";
import { useCarousel } from "./useCarousel";

/* ── 1 · Trending styles ───────────────────────────────────────────────────────────────────────────────────────
   One larger model-led tile + two supporting entries. Cutouts sit on a quiet warm panel; captions are BELOW the image. */
export function TrendingStyles() {
  const { lead, side } = TRENDING;
  const panel = "relative overflow-hidden bg-nf-warm";
  const img = "object-contain object-bottom transition-transform duration-500 ease-editorial group-hover:scale-[1.04] group-active:scale-[0.99]";
  return (
    <ModuleSection id="trending" title={TRENDING.title} subtitle={TRENDING.subtitle}>
      <div className="grid grid-cols-[2fr_1fr] gap-2 md:gap-4 lg:grid-cols-[1.45fr_1fr_1fr] lg:gap-6">
        <Link href={lead.href} className="group flex flex-col outline-offset-4 lg:row-span-1" aria-label={`${lead.label} — ${lead.cta}`}>
          <div className={cn(panel, "aspect-[3/4] md:aspect-[4/5] lg:aspect-auto lg:h-[520px]")}>
            <Img imgKey={lead.img} alt={lead.alt} sizes={SIZES.tile} cover={false} fillParent imgClassName={cn(img, "px-[8%] pt-[4%]")} load="eager" />
          </div>
          <p className="type-h4 mt-2 text-nf-ink md:type-h3">{lead.label}</p>
          <span className="type-label-sm mt-1 inline-flex items-center gap-1 text-nf-ink">{lead.cta}<ArrowUpRight aria-hidden size={12} strokeWidth={2} className="transition-transform duration-300 group-hover:-translate-y-px group-hover:translate-x-px" /></span>
        </Link>
        <div className="grid grid-rows-2 gap-2 md:gap-4 lg:contents">
          {side.map((s) => (
            <Link key={s.label} href={s.href} className="group flex flex-col outline-offset-4">
              <div className={cn(panel, "aspect-[3/4] lg:aspect-auto lg:h-[520px]")}>
                <Img imgKey={s.img} alt={s.alt} sizes={SIZES.tile} cover={false} fillParent imgClassName={cn(img, "px-[8%] pt-[4%]")} />
              </div>
              <p className="type-stm3 mt-2 text-nf-ink md:type-stm2 lg:type-stb2">{s.label}</p>
            </Link>
          ))}
        </div>
      </div>
    </ModuleSection>
  );
}

/* ── 2 · Style guides ──────────────────────────────────────────────────────────────────────────────────────────
   Four entry points visible together (no horizontal scroll → even impressions). Staggered 5:4 / 4:5 columns on phones. */
export function StyleGuides() {
  const [a, b, c, d] = GUIDES.items;
  const tile = (g: (typeof GUIDES.items)[number], ratio: string) => (
    <Link key={g.label} href={g.href} className="group block outline-offset-4">
      <div className="relative overflow-hidden bg-nf-linen" style={{ aspectRatio: ratio }}>
        <Img imgKey={g.img} alt={g.alt} sizes={SIZES.tile} position={g.position} fillParent imgClassName="transition-transform duration-700 ease-editorial group-hover:scale-[1.05]" />
      </div>
      <p className="mt-2 flex items-center justify-between gap-2">
        <span className="type-stm3 text-nf-ink md:type-stm2">{g.label}</span>
        <ArrowUpRight aria-hidden size={13} className="shrink-0 text-nf-ink transition-transform duration-300 group-hover:-translate-y-px group-hover:translate-x-px" />
      </p>
    </Link>
  );
  return (
    <ModuleSection id="guides" tone="warm" title={GUIDES.title} subtitle={GUIDES.subtitle}>
      <div className="grid grid-cols-2 gap-x-2 gap-y-4 md:gap-x-4 lg:hidden">
        <div className="flex flex-col gap-4">{tile(a, "5/4")}{tile(c, "4/5")}</div>
        <div className="flex flex-col gap-4">{tile(b, "4/5")}{tile(d, "5/4")}</div>
      </div>
      <div className="hidden gap-6 lg:grid lg:grid-cols-4">
        {[a, b, c, d].map((g, i) => (
          <div key={g.label} className={i % 2 ? "mt-10" : undefined}>{tile(g, "4/5")}</div>
        ))}
      </div>
    </ModuleSection>
  );
}

/* ── 3 · Price difference ("Splurge this season") ──────────────────────────────────────────────────────────────
   Three products in the first viewport; the saving in ₹ is the primary message, then selling price, then struck MRP.
   Real catalogue prices — featured products are the highest-saving, in-stock, photographed pieces. */
function splurge(): Product[] {
  const ok = new Set(PHOTOGRAPHED_IDS);
  return products
    .filter((p) => ok.has(p.id) && !p.soldOut && p.mrp > p.price)
    .sort((a, b) => b.mrp - b.price - (a.mrp - a.price) || b.price - a.price || a.id.localeCompare(b.id))
    .slice(0, 3);
}
const SPLURGE = splurge();

export function PriceDifference() {
  return (
    <ModuleSection id="splurge" title="Splurge this season" subtitle="The pieces you love, for a little less">
      <ul className="grid grid-cols-3 gap-2 md:max-w-[720px] md:gap-4 lg:max-w-none lg:gap-6">
        {SPLURGE.map((p, i) => {
          const save = p.mrp - p.price;
          return (
            <li key={p.id} className="group/card relative">
              {/* Image link is a pointer convenience (aria-hidden); the text link below is the one announced. Save / quick view sit beside it, not inside it. */}
              <div className="relative aspect-[2/3] overflow-hidden bg-nf-warm lg:aspect-[4/5]">
                <Link href={`/p/${p.slug}`} aria-hidden tabIndex={-1} draggable={false} className="absolute inset-0 block">
                  <Img imgKey={heroImage(p)} alt="" sizes="(min-width:1024px) 280px, (min-width:768px) 220px, 32vw" position="50% 22%" load={i === 0 ? "eager" : undefined} fillParent />
                  {p.variants[0].images[1] && (
                    <span className="absolute inset-0 block opacity-0 transition-opacity duration-500 ease-editorial [@media(hover:hover)]:group-hover/card:opacity-100">
                      <Img imgKey={p.variants[0].images[1]} alt="" sizes="(min-width:1024px) 280px, 220px" position="50% 22%" fillParent />
                    </span>
                  )}
                </Link>
                <SaveButton product={p} source="splurge" className="absolute right-1.5 top-1.5 hidden md:inline-flex" />
                <button type="button" aria-label={`Quick view ${p.name}`} onClick={() => setUI({ quickView: { productId: p.id, variant: 0 } })} className="absolute inset-x-2 bottom-2 hidden h-10 translate-y-2 items-center justify-center gap-2 bg-white/95 text-nf-ink opacity-0 shadow-sm backdrop-blur transition-[opacity,transform,background-color] duration-300 ease-editorial hover:bg-white focus-visible:translate-y-0 focus-visible:opacity-100 group-hover/card:translate-y-0 group-hover/card:opacity-100 lg:flex type-label-sm">
                  <Eye size={14} aria-hidden /> Quick view
                </button>
              </div>
              <Link href={`/p/${p.slug}`} className="block outline-offset-4" aria-label={`${p.name}. Save ${inr(save)}. Now ${inr(p.price)}, was ${inr(p.mrp)}.`}>
                <p className="type-label-sm mt-2 text-nf-save">Save {inr(save)}</p>
                <p className="type-stb3 mt-1 tabular-nums text-nf-ink md:type-stb2">{inr(p.price)}</p>
                <p className="type-bs2 mt-0.5 tabular-nums text-nf-mrp line-through md:type-bs1"><span className="sr-only">Was </span>{inr(p.mrp)}</p>
                <p className="type-bs1 mt-1 hidden truncate text-nf-muted md:block">{p.name}</p>
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="type-bs2 mt-5 text-nf-muted md:type-bs1 md:mt-6">Prices shown are illustrative</p>
    </ModuleSection>
  );
}

/* ── 4 · NExpress ──────────────────────────────────────────────────────────────────────────────────────────────
   Static editorial tile: no countdown, no GIF, no manufactured urgency. Availability depends on the shopper's location. */
export function NExpress() {
  const n = NEXPRESS;
  return (
    <ModuleSection id="nexpress" tone="sage" title="NExpress — good style, sooner" hideTitle>
      <div className="relative grid min-h-[258px] grid-cols-[1fr_auto] items-end gap-4 md:min-h-[300px] lg:min-h-[420px] lg:grid-cols-[minmax(0,520px)_minmax(0,1fr)] lg:gap-16">
        <div className="flex h-full flex-col self-stretch">
          <p className="type-label-lg text-[#315946]">{n.eyebrow}</p>
          <p className="type-h2 mt-3 text-nf-exp-ink md:type-h1 lg:type-display" aria-hidden>Good style,<br />sooner.</p>
          <p className="type-bs1 mt-3 max-w-[22ch] text-nf-exp-sub md:type-bl2 lg:type-bl1">{n.body}</p>
          <Link href={n.href} className="group mt-5 inline-flex h-11 w-fit items-center gap-2 bg-nf-exp px-5 text-white transition-colors duration-300 hover:bg-[#0f2c20] active:scale-[0.98]">
            <span className="type-label-sm">{n.cta}</span>
            <ArrowUpRight aria-hidden size={12} strokeWidth={2} className="transition-transform duration-300 group-hover:-translate-y-px group-hover:translate-x-px" />
          </Link>
          <p className="type-bs2 mt-auto pt-5 text-[#566a5b] md:type-bs1">{n.note}</p>
        </div>
        <div className="relative h-[242px] w-[118px] md:h-[280px] md:w-[140px] lg:h-[420px] lg:w-[260px] lg:justify-self-start">
          <Img imgKey={n.img} alt={n.alt} sizes="260px" cover={false} fillParent imgClassName="object-contain object-bottom" />
        </div>
      </div>
    </ModuleSection>
  );
}

/* ── 5 · Paid brand spotlight ──────────────────────────────────────────────────────────────────────────────────
   Shorter, edge-to-edge creative (keeps the delivered impression); a brand-agnostic strip = wordmark + two-word descriptor + one action. */
export function BrandSpotlight() {
  const { ref, index, goTo, onScroll, handlers, dragging } = useCarousel<HTMLUListElement>();
  const items = SPOTLIGHTS.items;
  return (
    <ModuleSection id="spotlight" title={SPOTLIGHTS.title} subtitle={SPOTLIGHTS.subtitle} bleed>
      <ul ref={ref} {...handlers} onScroll={onScroll} data-drag aria-label="Brand placements" className={cn("relative scrollbar-none flex overflow-x-auto select-none", dragging ? "cursor-grabbing" : "snap-x snap-mandatory lg:cursor-grab")}>
        {items.map((s, i) => (
          <li key={s.id} className="w-full shrink-0 snap-start" aria-label={`${i + 1} of ${items.length}: ${s.name}`}>
            <Link href={s.href} draggable={false} aria-label={`${s.name}, ${s.descriptor}`} className="group block">
              <div className="nf-reveal relative aspect-[15/7] overflow-hidden md:aspect-[3/1] 2xl:aspect-[7/2]">
                <Img imgKey={s.img} alt={s.alt} sizes={SIZES.full} position={s.position} fillParent imgClassName="transition-transform duration-[1400ms] ease-editorial group-hover:scale-[1.03]" />
              </div>
              <div className="flex h-14 items-center justify-between gap-3 bg-nf-dark px-4 text-white md:h-16 md:px-6 lg:px-8">
                <span className="type-h4 uppercase tracking-[0.04em]">{s.name}</span>
                <span className="type-bs1 hidden text-white/80 sm:inline md:type-bl2">{s.descriptor}</span>
                <span className="type-label-sm inline-flex items-center gap-1">{s.cta}<ArrowUpRight aria-hidden size={12} strokeWidth={2} /></span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      <div className="container-nf mt-3 flex items-center gap-2" role="group" aria-label="Choose a placement">
        {items.map((s, i) => (
          <button key={s.id} type="button" aria-label={`Show ${s.name}`} aria-current={index === i} onClick={() => goTo(i)} className="tap relative h-0.5 w-6 rounded-full bg-nf-hair outline-offset-4">
            <span className={cn("absolute inset-0 rounded-full bg-nf-ink transition-opacity duration-300", index === i ? "opacity-100" : "opacity-0")} />
          </button>
        ))}
      </div>
    </ModuleSection>
  );
}

/* ── 6 · Luxe & Darveys ────────────────────────────────────────────────────────────────────────────────────────
   One premium visual, one clear Darveys doorway. Quieter by construction: fewer elements, one restrained surface. */
export function LuxeDarveys() {
  const { edit, darveys } = LUXE;
  return (
    <ModuleSection id="luxe" tone="linen" title={LUXE.title} subtitle={LUXE.subtitle}>
      <div className="grid gap-6 lg:grid-cols-12 lg:items-center lg:gap-12">
        <Link href={edit.href} className="group relative block overflow-hidden lg:col-span-7" aria-label={`${edit.eyebrow}: ${edit.line}`}>
          <div className="nf-reveal relative aspect-[36/25] lg:aspect-[4/3]">
            <Img imgKey={edit.img} alt={edit.alt} sizes={SIZES.half} position={edit.position} fillParent imgClassName="transition-transform duration-[1400ms] ease-editorial group-hover:scale-[1.04]" />
            <Scrim>
              <p className="type-label-sm text-white/80">{edit.eyebrow}</p>
              <p className="type-h3 mt-1 lg:type-h2">{edit.line}</p>
            </Scrim>
          </div>
        </Link>
        <div className="lg:col-span-5">
          <p className="type-h4 uppercase tracking-[0.06em] text-nf-ink lg:type-h2">{darveys.name}</p>
          <p className="type-bs1 mt-1 text-nf-muted md:type-bl2 lg:mt-2 lg:type-bl1">{darveys.descriptor}</p>
          <EditorialLink href={darveys.href} className="mt-5 lg:mt-8">{darveys.cta}</EditorialLink>
        </div>
      </div>
    </ModuleSection>
  );
}
