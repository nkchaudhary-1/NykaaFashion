"use client";
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, Heart, Sparkles } from "lucide-react";
import type { ReactNode } from "react";
import { Img, SIZES } from "./NfImg";
import { BAGS, FLASH, GENZ, HIDDEN, LUXE_FLOW, NEXPRESS_FLOW, REVOLVE, SHAADI, SNEAKER, STYLIST_PREVIEW, SWITCHBOARD, WINTER, type FlowTile, type SampleItem } from "@/data/nf-home";
import { cn } from "@/lib/cn";
import { inr } from "@/lib/format";
import { createStore, useStore } from "@/lib/store";
import { track } from "@/lib/nfTrack";
import { EditorialLink, ModuleSection, TextCta } from "./primitives";
import { useCarousel } from "./useCarousel";

/**
 * The Home 2027 widgets, in the order of the Figma Widgets page ("04 · Homepage continuation — Ordered flow").
 * Each one keeps its Figma structure and copy; the PRD rules are applied on top:
 *   light uniform surfaces (dark only as an inset caption/button) · captions BELOW photographs · no floating stickers ·
 *   the saving in ₹ · ↗ on editorial entries, plain text for utility links · Inter only · left-aligned.
 */

const arrow = <ArrowUpRight aria-hidden size={12} strokeWidth={2} className="shrink-0 transition-transform duration-300 ease-editorial group-hover/l:-translate-y-px group-hover/l:translate-x-px" />;
const click = (module: string, what: string) => () => track("home_module_click", { module, what });

/** Photograph with its caption below (PRD: text never sits on the model). */
function Tile({ t, module, ratio = "3/4", load, mini = false }: { t: FlowTile; module: string; ratio?: string; load?: "eager"; mini?: boolean }) {
  return (
    <Link href={t.href} onClick={click(module, t.label)} className="group/l block outline-offset-4">
      <div className="relative overflow-hidden bg-nf-warm" style={{ aspectRatio: ratio }}>
        <Img imgKey={t.img} alt={t.alt} sizes={SIZES.tile} position={t.position} load={load} fillParent imgClassName="transition-transform duration-700 ease-editorial group-hover/l:scale-[1.04]" />
      </div>
      {mini ? (
        <p className="type-stm3 mt-2 flex items-start justify-between gap-1 text-nf-ink md:type-stm2"><span>{t.label}</span>{arrow}</p>
      ) : (
        <>
          <p className="type-h4 mt-3 text-nf-ink md:type-h3">{t.label}</p>
          <span className="type-label-sm mt-1 inline-flex items-center gap-1 text-nf-accent">{t.cta}{arrow}</span>
        </>
      )}
    </Link>
  );
}

function Chips({ items, module, className }: { items: Array<{ label: string; href: string }>; module: string; className?: string }) {
  return (
    <ul className={cn("flex flex-wrap gap-2", className)}>
      {items.map((c) => (
        <li key={c.label}>
          <Link href={c.href} onClick={click(module, c.label)} className="group/l inline-flex h-11 items-center gap-1.5 rounded-full border border-nf-ink/20 bg-white px-4 type-stm3 text-nf-ink transition-colors duration-200 hover:border-nf-ink active:scale-[0.98]">
            {c.label}{arrow}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Full-width action bar (the Figma's dark primary button). Editorial entry → ↗. */
function BarCta({ href, module, children, className, tone = "bg-nf-ink text-white hover:bg-black" }: { href: string; module: string; children: ReactNode; className?: string; tone?: string }) {
  return (
    <Link href={href} onClick={click(module, String(children))} className={cn("group/l flex h-12 w-full items-center justify-between px-5 type-stb2 transition-colors duration-300 active:scale-[0.995] lg:max-w-[420px]", tone, className)}>
      <span>{children}</span>
      <ArrowUpRight aria-hidden size={16} strokeWidth={1.75} className="transition-transform duration-300 ease-editorial group-hover/l:-translate-y-px group-hover/l:translate-x-px" />
    </Link>
  );
}

/** Dark inset caption that sits BELOW a creative (PRD: replaces text on the photograph). */
function Caption({ tone, eyebrow, title, body, children }: { tone: string; eyebrow: string; title: string; body?: string; children?: ReactNode }) {
  return (
    <div className={cn("px-5 py-5 text-white md:px-6 md:py-6", tone)}>
      <p className="type-label-sm text-white/75">{eyebrow}</p>
      <p className="type-h2 mt-2 lg:type-h1">{title}</p>
      {body && <p className="type-bl2 mt-2 max-w-[44ch] text-white/80 lg:type-bl1">{body}</p>}
      {children}
    </div>
  );
}

/* ── sample products (not in the catalogue): a local, persisted heart ────────────────────────────────────────── */
const savedStore = createStore<string[]>("nf.sample.saved", [], { persist: "local" });

function SampleHeart({ id, name }: { id: string; name: string }) {
  const saved = useStore(savedStore);
  const on = saved.includes(id);
  return (
    <button type="button" aria-pressed={on} aria-label={`Save ${name}`} onClick={() => { savedStore.set((s) => (on ? s.filter((x) => x !== id) : [...s, id])); track("sample_save", { id, saved: !on }); }} className="absolute right-1.5 top-1.5 inline-flex size-10 items-center justify-center rounded-full bg-white/95 text-nf-ink shadow-sm transition-[transform,background-color] hover:bg-white active:scale-90">
      <Heart size={18} strokeWidth={1.5} fill={on ? "currentColor" : "none"} aria-hidden />
    </button>
  );
}

function SampleCard({ it, prefix, tint, load }: { it: SampleItem; prefix: string; tint: string; load?: "eager" }) {
  const save = it.mrp ? it.mrp - it.price : 0;
  return (
    <article className="group/card relative flex h-full flex-col">
      <div className={cn("relative aspect-[4/5] overflow-hidden", tint)}>
        <Link href={it.href} aria-hidden tabIndex={-1} draggable={false} className="absolute inset-0 block">
          <Img imgKey={it.img} alt="" sizes={SIZES.rail} position={it.position} load={load} fillParent imgClassName="transition-transform duration-700 ease-editorial group-hover/card:scale-[1.03]" />
        </Link>
        <SampleHeart id={`${prefix}-${it.id}`} name={it.name} />
      </div>
      <Link href={it.href} onClick={click(prefix, it.name)} draggable={false} className="mt-3 flex flex-1 flex-col outline-offset-4">
        <p className="type-label-sm text-nf-ink">{it.edit}</p>
        <h3 className="type-stm2 mt-1 text-nf-muted">{it.name}</h3>
        <p className="mt-auto flex flex-wrap items-baseline gap-x-2 gap-y-0.5 pt-3 tabular-nums">
          <span className="type-stb2 text-nf-ink">{inr(it.price)}</span>
          {save > 0 && (
            <>
              <s className="type-bs1 text-nf-mrp"><span className="sr-only">Was </span>{inr(it.mrp!)}</s>
              <span className="type-label-sm text-nf-save">Save {inr(save)}</span>
            </>
          )}
        </p>
        <p className="type-bs1 mt-1 text-nf-muted">{it.meta}</p>
      </Link>
    </article>
  );
}

/** Swipeable on phones (snap, drag on desktop), a plain 3-up grid on desktop. Progress bars on phones only. */
function SampleRail({ items, prefix, tint, label, trailing }: { items: SampleItem[]; prefix: string; tint: string; label: string; trailing?: ReactNode }) {
  const { ref, index, goTo, onScroll, handlers, dragging } = useCarousel<HTMLUListElement>();
  return (
    <>
      <ul ref={ref} {...handlers} onScroll={onScroll} data-drag tabIndex={0} aria-label={label} className={cn("relative scrollbar-none -mx-4 flex gap-3 overflow-x-auto px-4 pb-1 scroll-px-4 outline-offset-[-2px] select-none md:-mx-6 md:gap-4 md:px-6 md:scroll-px-6 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-6 lg:overflow-visible lg:px-0", dragging ? "cursor-grabbing" : "snap-x snap-mandatory")}>
        {items.map((it, i) => (
          <li key={it.id} className="w-[62%] shrink-0 snap-start sm:w-[42%] md:w-[32%] lg:w-auto">
            <SampleCard it={it} prefix={prefix} tint={tint} load={i === 0 ? "eager" : undefined} />
          </li>
        ))}
      </ul>
      <div className="mt-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 lg:invisible" role="group" aria-label="Choose a card">
          {items.map((it, i) => (
            <button key={it.id} type="button" aria-label={`Show ${it.name}`} aria-current={index === i} onClick={() => goTo(i)} className="tap relative h-0.5 w-8 rounded-full bg-nf-ink/15 outline-offset-4">
              <span className={cn("absolute inset-0 rounded-full bg-nf-accent transition-opacity duration-300", index === i ? "opacity-100" : "opacity-0")} />
            </button>
          ))}
        </div>
        {trailing}
      </div>
    </>
  );
}

/* ── 01 · Lead ins — What's the plan? ──────────────────────────────────────────────────────────────────────── */
export function Switchboard() {
  const S = SWITCHBOARD;
  return (
    <ModuleSection id="plan" eyebrow={S.eyebrow} title={S.title} subtitle={S.subtitle}>
      <ul className="grid gap-3 md:gap-4 lg:grid-cols-3 lg:gap-6">
        {S.cards.map((c) => (
          <li key={c.id}>
            <Link href={c.href} onClick={click("plan", c.title)} className={cn("group/l grid h-full grid-cols-[104px_minmax(0,1fr)] items-center gap-4 p-3 outline-offset-4 md:grid-cols-[148px_minmax(0,1fr)] md:gap-6 md:p-4 lg:grid-cols-1 lg:items-stretch lg:gap-0 lg:p-0", c.tone)}>
              <div className="relative aspect-[3/4] overflow-hidden lg:aspect-[4/5]">
                <Img imgKey={c.img} alt={c.alt} sizes="(min-width:1024px) 33vw, 148px" position={c.position} fillParent imgClassName="transition-transform duration-700 ease-editorial group-hover/l:scale-[1.04]" />
              </div>
              <div className="lg:px-5 lg:pb-6 lg:pt-5">
                <p className="type-label-sm text-nf-accent">{c.eyebrow}</p>
                <h3 className="type-h3 mt-1 text-nf-ink md:type-h2">{c.title}</h3>
                <p className="type-bl2 mt-1 text-nf-muted">{c.body}</p>
                <span className="type-label-sm mt-3 inline-flex items-center gap-1 text-nf-accent">{c.cta}{arrow}</span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      <Chips items={S.chips} module="plan" className="mt-5 lg:mt-8" />
    </ModuleSection>
  );
}

/* ── 02 · Flash sales — Price crash ────────────────────────────────────────────────────────────────────────── */
export function FlashSales() {
  const F = FLASH;
  const [a, b] = F.banner.title.split(". ");
  return (
    <ModuleSection id="flash" tone="pink" title="Flash finds" hideTitle>
      <div className="flex items-baseline justify-between gap-4">
        <p aria-hidden className="type-label-lg text-nf-accent">{F.eyebrow}</p>
        <p className="type-bs1 text-nf-muted">{F.note}</p>
      </div>
      <div className="mt-4 bg-nf-lime px-5 py-6 md:px-8 md:py-8 lg:flex lg:items-end lg:justify-between lg:gap-10">
        <div>
          <p className="type-label-sm text-nf-ink/80">{F.banner.eyebrow}</p>
          <h3 className="type-h1 mt-2 text-nf-ink lg:type-display">{a}.<br />{b}</h3>
          <p className="type-bl2 mt-3 max-w-[42ch] text-nf-ink/80 lg:type-bl1">{F.banner.body}</p>
        </div>
        <BarCta href={F.banner.href} module="flash" className="mt-5 lg:mt-0 lg:w-auto lg:min-w-[280px]">{F.banner.cta}</BarCta>
      </div>
      <div className="mt-5 lg:mt-8">
        <SampleRail items={F.items} prefix="flash" tint="bg-white" label="Price crash pieces" trailing={<TextCta href={F.all.href}>{F.all.label}</TextCta>} />
      </div>
    </ModuleSection>
  );
}

/* ── 03 · Nexpress discovery ───────────────────────────────────────────────────────────────────────────────── */
export function NexpressDiscovery() {
  const N = NEXPRESS_FLOW;
  return (
    <ModuleSection id="nexpress" tone="sky" title="Nexpress" hideTitle>
      <div className="lg:grid lg:grid-cols-12 lg:items-center lg:gap-12">
        <div className="lg:col-span-5 lg:col-start-1 lg:row-start-1 lg:self-end">
          <p aria-hidden className="type-h1 text-nf-navy lg:type-display">{N.title}</p>
          <p className="type-bl2 mt-2 text-nf-navy/80 lg:type-bl1">{N.subtitle}</p>
          <div className="mt-3 flex items-center justify-between gap-4 lg:mt-5">
            <p className="type-label-sm text-nf-navy/70">{N.eyebrow}</p>
            <EditorialLink href={N.explore.href} className="text-nf-accent">{N.explore.label}</EditorialLink>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-[1.15fr_1fr] gap-2 md:gap-3 lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:gap-4">
          <div className="relative row-span-2 min-h-[270px] overflow-hidden bg-nf-linen md:min-h-[380px] lg:min-h-[500px]">
            <Img imgKey={N.hero.img} alt={N.hero.alt} sizes={SIZES.half} position={N.hero.position} fillParent />
          </div>
          <div className="relative aspect-square overflow-hidden bg-nf-linen">
            <Img imgKey={N.bag.img} alt={N.bag.alt} sizes="(min-width:1024px) 25vw, 40vw" fillParent />
          </div>
          <div className="flex flex-col justify-end bg-nf-navy p-4 text-white md:p-5">
            <p className="type-label-sm text-white/70">{N.mood.eyebrow}</p>
            <p className="type-h3 mt-1 md:type-h2">{N.mood.title}</p>
          </div>
        </div>
        <div className="mt-4 lg:col-span-5 lg:col-start-1 lg:row-start-2 lg:mt-6 lg:self-start">
          <Chips items={N.chips} module="nexpress" />
          <BarCta href={N.cta.href} module="nexpress" className="mt-4">{N.cta.label}</BarCta>
          <p className="type-bs1 mt-3 text-nf-navy/70">{N.note}</p>
        </div>
      </div>
    </ModuleSection>
  );
}

/* ── 04 · Genz collection ──────────────────────────────────────────────────────────────────────────────────── */
export function GenzCollection() {
  const G = GENZ;
  return (
    <ModuleSection id="genz" tone="lilac" title="Genz" hideTitle>
      <div className="lg:grid lg:grid-cols-12 lg:items-center lg:gap-12">
        <div className="lg:col-span-5">
          <div className="flex items-baseline gap-3">
            <p aria-hidden className="text-[44px] font-bold leading-none tracking-[-0.03em] text-nf-ink lg:text-[80px]">{G.wordmark}</p>
            <span className="type-label-sm text-nf-ink">{G.tag}</span>
          </div>
          <p className="type-label-sm mt-4 text-nf-accent">{G.eyebrow}</p>
          <h3 className="type-h1 mt-1 text-nf-ink lg:type-display">{G.title}</h3>
          <p className="type-bl2 mt-2 text-nf-muted lg:type-bl1">{G.body}</p>
        </div>
        <div className="mt-5 lg:col-span-7 lg:mt-0">
          <ul className="grid grid-cols-2 gap-3 lg:gap-6">
            {G.tiles.map((t) => (<li key={t.label}><Tile t={t} module="genz" /></li>))}
          </ul>
          <p className="type-label-sm mt-5 bg-nf-lime px-4 py-3 text-nf-ink">{G.strip.replace("·", "+")}</p>
          <BarCta href={G.cta.href} module="genz" className="mt-3">{G.cta.label}</BarCta>
        </div>
      </div>
    </ModuleSection>
  );
}

/* ── 05 · Revolve collection ───────────────────────────────────────────────────────────────────────────────── */
export function RevolveCollection() {
  const R = REVOLVE;
  return (
    <ModuleSection id="revolve" title="Revolve" hideTitle>
      <div className="flex items-end justify-between gap-4">
        <div>
          <p aria-hidden className="text-[26px] font-semibold uppercase leading-none tracking-[0.3em] text-nf-ink lg:text-[40px]">{R.wordmark}</p>
          <p className="type-label-sm mt-2 text-nf-muted">{R.eyebrow}</p>
        </div>
        <EditorialLink href={R.link.href} className="text-nf-accent">{R.link.label}</EditorialLink>
      </div>
      <div className="mt-5 lg:mt-8 lg:grid lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <Link href={R.link.href} onClick={click("revolve", R.hero.title)} className="group/l block outline-offset-4">
            <div className="relative aspect-[5/4] overflow-hidden bg-nf-linen lg:aspect-[4/3]">
              <Img imgKey={R.hero.img} alt={R.hero.alt} sizes={SIZES.half} position={R.hero.position} fillParent imgClassName="transition-transform duration-[1400ms] ease-editorial group-hover/l:scale-[1.03]" />
            </div>
            <h3 className="type-h2 mt-4 text-nf-ink lg:type-h1">{R.hero.title}</h3>
          </Link>
          <p className="type-bl2 mt-1 text-nf-muted lg:type-bl1">{R.hero.body}</p>
        </div>
        <div className="lg:col-span-5">
          <ul className="mt-5 grid grid-cols-2 gap-3 lg:mt-0 lg:gap-6">
            {R.tiles.map((t) => (<li key={t.label}><Tile t={t} module="revolve" /></li>))}
          </ul>
          <BarCta href={R.cta.href} module="revolve" className="mt-5 lg:mt-8">{R.cta.label}</BarCta>
        </div>
      </div>
    </ModuleSection>
  );
}

/* ── 06 · Luxe collection ──────────────────────────────────────────────────────────────────────────────────── */
export function LuxeCollection() {
  const L = LUXE_FLOW;
  return (
    <ModuleSection id="luxe" tone="linen" title="Luxe" hideTitle>
      <div className="lg:grid lg:grid-cols-12 lg:gap-x-12">
        <div className="lg:col-span-5 lg:col-start-1 lg:row-start-1">
          <p className="type-label-sm text-nf-muted">{L.eyebrow}</p>
          <p aria-hidden className="mt-3 text-[56px] font-light uppercase leading-none tracking-[0.18em] text-nf-ink lg:text-[88px]">{L.wordmark}</p>
          <h3 className="type-h3 mt-4 text-nf-ink md:type-h2 lg:type-h1">{L.tagline}</h3>
        </div>
        <Link href={L.cta.href} onClick={click("luxe", "hero")} className="group/l mt-5 block outline-offset-4 lg:col-span-7 lg:col-start-6 lg:row-span-3 lg:row-start-1 lg:mt-0">
          <div className="relative aspect-[4/5] overflow-hidden bg-nf-warm md:aspect-[5/4] lg:aspect-auto lg:h-full lg:min-h-[560px]">
            <Img imgKey={L.hero.img} alt={L.hero.alt} sizes={SIZES.half} position={L.hero.position} fillParent imgClassName="transition-transform duration-[1400ms] ease-editorial group-hover/l:scale-[1.03]" />
          </div>
        </Link>
        <p className="type-bl2 mt-4 text-nf-muted lg:col-span-5 lg:col-start-1 lg:row-start-2 lg:mt-6 lg:self-start lg:type-bl1">{L.body}</p>
        <ul className="mt-5 grid grid-cols-2 gap-3 lg:col-span-5 lg:col-start-1 lg:row-start-3 lg:mt-6 lg:gap-6">
          {L.tiles.map((t) => (<li key={t.label}><Tile t={t} module="luxe" /></li>))}
        </ul>
        <BarCta href={L.cta.href} module="luxe" className="mt-5 lg:col-span-5 lg:col-start-1 lg:row-start-4 lg:mt-6">{L.cta.label}</BarCta>
      </div>
    </ModuleSection>
  );
}

/* ── 07 · Hidden Gems collection ───────────────────────────────────────────────────────────────────────────── */
export function HiddenGems() {
  const H = HIDDEN;
  return (
    <ModuleSection id="hidden" tone="sage" title="Hidden Gems" hideTitle>
      <div className="flex items-center justify-between gap-4" aria-hidden>
        <p className="type-label-sm inline-flex items-center gap-2 text-nf-forest"><Sparkles size={16} strokeWidth={1.5} />{H.label}</p>
        <p className="type-label-sm text-nf-muted">{H.side}</p>
      </div>
      <div className="mt-4 lg:grid lg:grid-cols-12 lg:items-center lg:gap-12">
        <div className="lg:col-span-5">
          <h3 className="type-h1 text-nf-forest lg:type-display">{H.title}</h3>
          <p className="type-bl2 mt-3 text-nf-muted lg:type-bl1">{H.body}</p>
          <div className="mt-5 hidden bg-nf-forest p-4 text-white lg:block">
            <p className="type-label-sm text-nf-lime">{H.note.eyebrow}</p>
            <p className="type-bl2 mt-1 text-white/90">{H.note.body}</p>
          </div>
          <BarCta href={H.cta.href} module="hidden" className="mt-5 hidden lg:flex">{H.cta.label}</BarCta>
        </div>
        <ul className="mt-5 grid grid-cols-2 gap-3 lg:col-span-7 lg:mt-0 lg:gap-6">
          {H.tiles.map((t) => (<li key={t.label}><Tile t={t} module="hidden" /></li>))}
        </ul>
        <div className="mt-5 lg:hidden">
          <div className="bg-nf-forest p-4 text-white">
            <p className="type-label-sm text-nf-lime">{H.note.eyebrow}</p>
            <p className="type-bl2 mt-1 text-white/90">{H.note.body}</p>
          </div>
          <BarCta href={H.cta.href} module="hidden" className="mt-3">{H.cta.label}</BarCta>
        </div>
      </div>
    </ModuleSection>
  );
}

/* ── 08 · Winter Store ─────────────────────────────────────────────────────────────────────────────────────── */
export function WinterStore() {
  const W = WINTER;
  return (
    <ModuleSection id="winter" tone="linen" title={W.caption.title} hideTitle>
      <p className="type-label-sm mb-4 text-nf-accent" aria-hidden>{W.eyebrow}</p>
      <div className="lg:grid lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <div className="relative aspect-[4/3] overflow-hidden bg-nf-warm md:aspect-[16/9]">
            <Img imgKey={W.hero.img} alt={W.hero.alt} sizes={SIZES.half} position={W.hero.position} fillParent />
          </div>
          <Caption tone="bg-nf-slate" eyebrow={W.caption.eyebrow} title={W.caption.title} body={W.caption.body}>
            <Link href={W.caption.cta.href} onClick={click("winter", W.caption.cta.label)} className="group/l mt-4 inline-flex h-12 items-center gap-3 bg-white px-5 type-stb2 text-nf-ink transition-colors hover:bg-nf-warm">
              {W.caption.cta.label}<ArrowUpRight aria-hidden size={16} strokeWidth={1.75} />
            </Link>
          </Caption>
        </div>
        <div className="mt-5 lg:col-span-5 lg:mt-0">
          <Chips items={W.chips} module="winter" />
          <ul className="mt-5 grid grid-cols-2 gap-3 lg:gap-6">
            {W.tiles.map((t) => (<li key={t.label}><Tile t={t} module="winter" /></li>))}
          </ul>
          <p className="type-bs1 mt-4 text-nf-muted md:type-bl2">{W.note}</p>
        </div>
      </div>
    </ModuleSection>
  );
}

/* ── 09 · Nykaa Wali Shaadi ────────────────────────────────────────────────────────────────────────────────── */
export function WaliShaadi() {
  const S = SHAADI;
  return (
    <ModuleSection id="shaadi" tone="blush" title={S.caption.title} hideTitle>
      <p className="type-label-sm mb-4 text-nf-plum" aria-hidden>{S.eyebrow}</p>
      <div className="lg:grid lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <div className="relative aspect-[4/3] overflow-hidden bg-nf-warm md:aspect-[16/9]">
            <Img imgKey={S.hero.img} alt={S.hero.alt} sizes={SIZES.half} position={S.hero.position} fillParent />
          </div>
          <Caption tone="bg-nf-plum" eyebrow={S.caption.eyebrow} title={S.caption.title} body={S.caption.body}>
            <Link href={S.caption.cta.href} onClick={click("shaadi", S.caption.cta.label)} className="group/l mt-4 inline-flex h-12 items-center gap-3 bg-white px-5 type-stb2 text-nf-ink transition-colors hover:bg-nf-warm">
              {S.caption.cta.label}<ArrowUpRight aria-hidden size={16} strokeWidth={1.75} />
            </Link>
          </Caption>
        </div>
        <div className="mt-6 lg:col-span-5 lg:mt-0">
          <h3 className="type-h3 text-nf-plum md:type-h2">{S.heading}</h3>
          <ul className="mt-4 grid gap-3 md:gap-4">
            {S.cards.map((c) => (
              <li key={c.id}>
                <Link href={c.href} onClick={click("shaadi", c.title)} className="group/l grid grid-cols-[96px_minmax(0,1fr)] items-center gap-4 bg-white/70 p-3 outline-offset-4 transition-colors hover:bg-white md:grid-cols-[120px_minmax(0,1fr)] md:p-4">
                  <div className="relative aspect-[3/4] overflow-hidden bg-nf-warm">
                    <Img imgKey={c.img} alt={c.alt} sizes="120px" position={c.position} fillParent imgClassName="transition-transform duration-700 ease-editorial group-hover/l:scale-[1.05]" />
                  </div>
                  <div>
                    <p className="type-label-sm text-nf-accent">{c.eyebrow}</p>
                    <h4 className="type-h3 mt-1 text-nf-ink">{c.title}</h4>
                    <p className="type-bs1 mt-1 text-nf-muted md:type-bl2">{c.body}</p>
                    <span className="type-label-sm mt-2 inline-flex items-center gap-1 text-nf-plum">{c.cta}{arrow}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </ModuleSection>
  );
}

/* ── 10 · Category takeover — Bags ─────────────────────────────────────────────────────────────────────────── */
export function BagsTakeover() {
  const B = BAGS;
  return (
    <ModuleSection id="bags" eyebrow={B.eyebrow} title={B.title} subtitle={B.body}>
      <div className="lg:grid lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <Link href={B.cta.href} onClick={click("bags", "hero")} className="group/l block outline-offset-4">
            <div className="relative aspect-[4/3] overflow-hidden bg-nf-warm">
              <Img imgKey={B.hero.img} alt={B.hero.alt} sizes={SIZES.half} position={B.hero.position} fillParent imgClassName="transition-transform duration-[1400ms] ease-editorial group-hover/l:scale-[1.03]" />
            </div>
          </Link>
          <ul className="mt-3 grid grid-cols-3 gap-2 md:gap-4 lg:mt-6 lg:gap-6">
            {B.tiles.map((t) => (<li key={t.label}><Tile t={t} module="bags" ratio="1/1" mini /></li>))}
          </ul>
        </div>
        <div className="mt-8 lg:col-span-5 lg:mt-0">
          <h3 className="type-h3 text-nf-ink md:type-h2">{B.heading}</h3>
          <ul className="mt-4 grid grid-cols-2 gap-3 md:gap-4 lg:gap-6">
            {B.items.map((it) => (<li key={it.id}><SampleCard it={it} prefix="bags" tint="bg-nf-warm" /></li>))}
          </ul>
          <BarCta href={B.cta.href} module="bags" className="mt-6">{B.cta.label}</BarCta>
          <p className="type-bs1 mt-3 text-nf-muted">Illustrative prices</p>
        </div>
      </div>
    </ModuleSection>
  );
}

/* ── 11 · Sneakerland ──────────────────────────────────────────────────────────────────────────────────────── */
export function Sneakerland() {
  const S = SNEAKER;
  return (
    <ModuleSection id="sneaker" title="Sneakerland" hideTitle>
      <div className="flex items-center justify-between gap-4" aria-hidden>
        <p className="type-label-sm text-nf-ink">{S.label}</p>
        <p className="type-label-sm inline-flex items-center gap-1 text-nf-accent">{S.side}<ArrowDownRight size={12} strokeWidth={2} /></p>
      </div>
      <div className="mt-3 lg:grid lg:grid-cols-12 lg:items-end lg:gap-12">
        <div className="lg:col-span-5">
          <p aria-hidden className="type-display text-[44px] font-bold uppercase leading-[0.95] tracking-[-0.02em] text-nf-ink lg:text-[72px]">Sneaker<br />Land.</p>
          <p className="type-bl2 mt-3 text-nf-muted lg:type-bl1">{S.body}</p>
        </div>
        <div className="mt-5 lg:col-span-7 lg:mt-0">
          <Link href={S.caption.href} onClick={click("sneaker", "hero")} className="group/l block outline-offset-4">
            <div className="relative aspect-[4/3] overflow-hidden bg-nf-warm">
              <Img imgKey={S.hero.img} alt={S.hero.alt} sizes={SIZES.half} position={S.hero.position} fillParent imgClassName="transition-transform duration-[1400ms] ease-editorial group-hover/l:scale-[1.03]" />
            </div>
            <div className="flex items-center justify-between gap-4 bg-nf-orange px-5 py-4 text-nf-ink">
              <div className="min-w-0">
                <p className="type-label-sm">{S.caption.eyebrow}</p>
                <p className="type-h3 mt-1">{S.caption.title}</p>
                <p className="type-bs1 mt-1 tabular-nums">{S.caption.meta}</p>
              </div>
              <ArrowUpRight aria-hidden size={22} strokeWidth={1.5} className="shrink-0 transition-transform duration-300 ease-editorial group-hover/l:-translate-y-0.5 group-hover/l:translate-x-0.5" />
            </div>
          </Link>
        </div>
      </div>
      <Chips items={S.chips} module="sneaker" className="mt-5 lg:mt-8" />
      <div className="mt-5 lg:mt-8">
        <SampleRail items={S.items} prefix="sneaker" tint="bg-nf-warm" label="Sneaker picks" trailing={<TextCta href={S.more.href}>{S.more.label}</TextCta>} />
      </div>
      <BarCta href={S.cta.href} module="sneaker" className="mt-6">{S.cta.label}</BarCta>
      <p className="type-bs1 mt-3 text-nf-muted">Illustrative prices</p>
    </ModuleSection>
  );
}

/* ── Stylist picks preview (Widgets page · concepts) — a teaser for the /stylists-picks feed ───────────────── */
export function StylistPreview() {
  const S = STYLIST_PREVIEW;
  return (
    <ModuleSection id="notebook" tone="warm" eyebrow={S.eyebrow} title={S.title}>
      <div className="lg:grid lg:grid-cols-12 lg:items-center lg:gap-12">
        <Link href={S.cta.href} onClick={click("notebook", "image")} className="group/l block outline-offset-4 lg:col-span-7">
          <div className="relative aspect-square overflow-hidden bg-nf-linen md:aspect-[16/10]">
            <Img imgKey={S.img} alt={S.alt} sizes={SIZES.half} position={S.position} fillParent imgClassName="transition-transform duration-[1400ms] ease-editorial group-hover/l:scale-[1.03]" />
          </div>
        </Link>
        <div className="mt-4 lg:col-span-5 lg:mt-0">
          <p className="type-bl2 text-nf-muted lg:type-bl1">{S.body}</p>
          <BarCta href={S.cta.href} module="notebook" className="mt-5 lg:w-auto lg:min-w-[300px]">{S.cta.label}</BarCta>
        </div>
      </div>
    </ModuleSection>
  );
}
