"use client";
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, Heart, Sparkles } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { Img, SIZES } from "./NfImg";
import { BAGS, FLASH, GENZ, HIDDEN, LUXE_FLOW, NEXPRESS_FLOW, REVOLVE, SHAADI, SNEAKER, STYLIST_PREVIEW, SWITCHBOARD, WINTER, type FlowImg, type FlowTile, type SampleItem } from "@/data/nf-home";
import { cn } from "@/lib/cn";
import { inr } from "@/lib/format";
import { createStore, useStore } from "@/lib/store";
import { track } from "@/lib/nfTrack";
import { ModuleSection, TextCta } from "./primitives";

/**
 * Home 2027 widgets — the Figma Widgets page's ordered flow, composed as a flat, square, image-led catalogue.
 * Visual direction: every corner is square (global rule), surfaces are flat, each widget has its own composition
 * (asymmetric grids, split campaign blocks, mosaics, hairline lists) instead of one repeated card.
 * PRD rules still hold: light uniform surfaces (dark only as an inset block), captions below photographs, no sticker tags,
 * ₹ savings, ↗ only on editorial entries, Inter only, left-aligned.
 */

const arrow = <ArrowUpRight aria-hidden size={12} strokeWidth={2} className="shrink-0 transition-transform duration-300 ease-editorial group-hover/l:-translate-y-px group-hover/l:translate-x-px" />;
const click = (module: string, what: string) => () => track("home_module_click", { module, what });

/** "01 · The style switchboard": the number is the widget's place in the Widgets-page flow. */
function Kicker({ n, children, className }: { n: string; children: ReactNode; className?: string }) {
  return (
    <p className={cn("type-label-sm flex items-baseline gap-3", className)}>
      <span className="tabular-nums text-nf-ink">{n}</span>
      <span className="text-nf-accent">{children}</span>
    </p>
  );
}

/** Flat photograph, optional zoom on hover of the surrounding `group/l`. */
function Photo({ f, ratio, sizes = SIZES.tile, load, className, alt }: { f: FlowImg; ratio?: string; sizes?: string; load?: "eager"; className?: string; alt?: string }) {
  return (
    <div className={cn("relative overflow-hidden bg-nf-warm", ratio && "aspect-[var(--ar)]", className)} style={ratio ? ({ "--ar": ratio } as CSSProperties) : undefined}>
      <Img imgKey={f.img} alt={alt ?? f.alt} sizes={sizes} position={f.position} load={load} fillParent imgClassName="transition-transform duration-[1200ms] ease-editorial group-hover/l:scale-[1.03]" />
    </div>
  );
}

/** Photograph with its caption below: name, then an underlined editorial link. */
function Tile({ t, module, ratio = "3/4", className, load, big = false }: { t: FlowTile; module: string; ratio?: string; className?: string; load?: "eager"; big?: boolean }) {
  return (
    <Link href={t.href} onClick={click(module, t.label)} className={cn("group/l block outline-offset-4", className)}>
      <Photo f={t} ratio={ratio} load={load} />
      <p className={cn("mt-3 text-nf-ink", big ? "type-h3 md:type-h2" : "type-h4 md:type-h3")}>{t.label}</p>
      <span className="type-label-sm mt-1.5 inline-flex items-center gap-1 text-nf-ink underline decoration-nf-ink/40 underline-offset-[5px] transition-colors group-hover/l:decoration-nf-ink">{t.cta}{arrow}</span>
    </Link>
  );
}

/** Square outlined filter chips (existing chip pattern, no pill). */
function Chips({ items, module, className }: { items: Array<{ label: string; href: string }>; module: string; className?: string }) {
  return (
    <ul className={cn("flex flex-wrap gap-2", className)}>
      {items.map((c) => (
        <li key={c.label}>
          <Link href={c.href} onClick={click(module, c.label)} className="group/l inline-flex h-11 items-center gap-1.5 border border-nf-ink/25 px-4 type-stm3 text-nf-ink transition-colors duration-200 hover:border-nf-ink hover:bg-nf-ink hover:text-white">
            {c.label}{arrow}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Primary action: a flat square bar. `outline` is the quiet variant. */
function BarCta({ href, module, children, className, outline = false }: { href: string; module: string; children: ReactNode; className?: string; outline?: boolean }) {
  return (
    <Link href={href} onClick={click(module, String(children))} className={cn("group/l flex h-12 w-full items-center justify-between px-5 type-stb2 transition-colors duration-300 active:scale-[0.995] lg:max-w-[420px]", outline ? "border border-nf-ink text-nf-ink hover:bg-nf-ink hover:text-white" : "bg-nf-ink text-white hover:bg-black", className)}>
      <span>{children}</span>
      <ArrowUpRight aria-hidden size={16} strokeWidth={1.75} className="transition-transform duration-300 ease-editorial group-hover/l:-translate-y-px group-hover/l:translate-x-px" />
    </Link>
  );
}

/** Flat solid block attached to a photograph — the PRD's "caption below" for campaign heroes. */
function Caption({ tone, eyebrow, title, body, cta, className }: { tone: string; eyebrow: string; title: string; body?: string; cta?: { label: string; href: string }; className?: string }) {
  return (
    <div className={cn("flex flex-col justify-end p-5 text-white md:p-7", tone, className)}>
      <p className="type-label-sm text-white/70">{eyebrow}</p>
      <p className="type-title mt-3">{title}</p>
      {body && <p className="type-bl2 mt-3 max-w-[40ch] text-white/80 lg:type-bl1">{body}</p>}
      {cta && (
        <Link href={cta.href} onClick={click("caption", cta.label)} className="group/l mt-6 inline-flex h-12 w-fit items-center gap-4 bg-white px-5 type-stb2 text-nf-ink transition-colors hover:bg-nf-warm">
          {cta.label}<ArrowUpRight aria-hidden size={16} strokeWidth={1.75} />
        </Link>
      )}
    </div>
  );
}

/* ── sample products (not in the catalogue): a local, persisted heart ────────────────────────────────────────── */
const savedStore = createStore<string[]>("nf.sample.saved", [], { persist: "local" });

function SampleHeart({ id, name }: { id: string; name: string }) {
  const saved = useStore(savedStore);
  const on = saved.includes(id);
  return (
    <button type="button" aria-pressed={on} aria-label={`Save ${name}`} onClick={() => { savedStore.set((s) => (on ? s.filter((x) => x !== id) : [...s, id])); track("sample_save", { id, saved: !on }); }} className="absolute right-0 top-0 inline-flex size-11 items-center justify-center bg-white text-nf-ink transition-colors hover:bg-nf-ink hover:text-white">
      <Heart size={18} strokeWidth={1.5} fill={on ? "currentColor" : "none"} aria-hidden />
    </button>
  );
}

/** Product tile: the photograph carries the card. Brand line, name, price with the ₹ saving — nothing else. */
function SampleCard({ it, prefix, tint, ratio = "4/5", big = false, load }: { it: SampleItem; prefix: string; tint: string; ratio?: string; big?: boolean; load?: "eager" }) {
  const save = it.mrp ? it.mrp - it.price : 0;
  return (
    <article className="group/card relative flex h-full flex-col">
      <div className={cn("relative overflow-hidden", tint)} style={{ aspectRatio: ratio }}>
        <Link href={it.href} aria-hidden tabIndex={-1} draggable={false} className="group/l absolute inset-0 block">
          <Img imgKey={it.img} alt="" sizes={big ? SIZES.half : SIZES.rail} position={it.position} load={load} fillParent imgClassName="transition-transform duration-[1200ms] ease-editorial group-hover/card:scale-[1.03]" />
        </Link>
        <SampleHeart id={`${prefix}-${it.id}`} name={it.name} />
      </div>
      <Link href={it.href} onClick={click(prefix, it.name)} draggable={false} className="mt-3 flex flex-1 flex-col outline-offset-4">
        <p className="type-label-sm text-nf-ink">{it.edit}</p>
        <h3 className={cn("mt-1 text-nf-muted", big ? "type-stm1" : "type-stm2")}>{it.name}</h3>
        <p className="mt-auto flex flex-wrap items-baseline gap-x-2 gap-y-0.5 pt-3 tabular-nums">
          <span className={cn("text-nf-ink", big ? "type-h3" : "type-stb2")}>{inr(it.price)}</span>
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

/* ── 01 · Lead ins — What's the plan? ──────────────────────────────────────────────────────────────────────── */
export function Switchboard() {
  const S = SWITCHBOARD;
  const [a, b, c] = S.cards;
  const card = (x: (typeof S.cards)[number], o: { ratio: string; className?: string; row?: boolean; big?: boolean }) => (
    <Link key={x.id} href={x.href} onClick={click("plan", x.title)} className={cn("group/l flex flex-col outline-offset-4", o.row && "lg:flex-row", o.className)}>
      <Photo f={x} ratio={o.ratio} sizes={o.big ? SIZES.half : "(min-width:1024px) 20vw, 50vw"} load={o.big ? "eager" : undefined} className={cn(o.row && "lg:w-[44%] lg:shrink-0 lg:!aspect-auto")} />
      <div className={cn("flex flex-1 flex-col justify-end p-4 md:p-5", x.tone)}>
        <p className="type-label-sm text-nf-accent">{x.eyebrow}</p>
        <h3 className={cn("mt-1 text-nf-ink", o.big ? "type-title" : "type-h3 md:type-h2")}>{x.title}</h3>
        <p className="type-bl2 mt-1 text-nf-muted">{x.body}</p>
        <span className="type-label-sm mt-4 inline-flex items-center gap-1 text-nf-ink underline decoration-nf-ink/40 underline-offset-[5px]">{x.cta}{arrow}</span>
      </div>
    </Link>
  );
  return (
    <ModuleSection id="plan" eyebrow={`01 · ${S.eyebrow}`} title={S.title} subtitle={S.subtitle}>
      <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-12 lg:gap-x-6 lg:gap-y-6">
        {card(a, { ratio: "4/5", className: "col-span-2 lg:col-span-6 lg:row-span-2", big: true })}
        {card(b, { ratio: "3/4", className: "lg:col-span-6", row: true })}
        {card(c, { ratio: "3/4", className: "lg:col-span-6", row: true })}
      </div>
      <Chips items={S.chips} module="plan" className="mt-6 lg:mt-8" />
    </ModuleSection>
  );
}

/* ── 02 · Flash sales — Price crash ────────────────────────────────────────────────────────────────────────── */
export function FlashSales() {
  const F = FLASH;
  const [a, b] = F.banner.title.split(". ");
  const [x, y, z] = F.items;
  return (
    <ModuleSection id="flash" tone="pink" title="Flash finds" hideTitle>
      <div className="flex items-baseline justify-between gap-4">
        <Kicker n="02"><span aria-hidden>{F.eyebrow}</span></Kicker>
        <p className="type-bs1 text-nf-muted">{F.note}</p>
      </div>
      <div className="mt-5 grid bg-nf-lime lg:grid-cols-12">
        <div className="p-5 md:p-8 lg:col-span-7 lg:p-10">
          <p className="type-label-sm text-nf-ink/80">{F.banner.eyebrow}</p>
          <h3 className="type-hero mt-3 text-nf-ink">{a}.<br />{b}</h3>
        </div>
        <div className="flex flex-col justify-end border-t border-nf-ink/15 p-5 md:p-8 lg:col-span-5 lg:border-l lg:border-t-0 lg:p-10">
          <p className="type-label-sm text-nf-ink/80">Save up to</p>
          <p className="type-title mt-1 tabular-nums text-nf-ink">₹1,000</p>
          <p className="type-bl2 mt-2 max-w-[34ch] text-nf-ink/80">{F.banner.body}</p>
          <BarCta href={F.banner.href} module="flash" className="mt-5">{F.banner.cta}</BarCta>
        </div>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 md:gap-x-4 lg:mt-10 lg:grid-cols-12 lg:items-end lg:gap-x-6">
        <div className="col-span-2 lg:col-span-6"><SampleCard it={x} prefix="flash" tint="bg-white" ratio="4/5" big load="eager" /></div>
        <div className="lg:col-span-3"><SampleCard it={y} prefix="flash" tint="bg-white" ratio="3/4" /></div>
        <div className="lg:col-span-3"><SampleCard it={z} prefix="flash" tint="bg-white" ratio="3/4" /></div>
      </div>
      <div className="mt-8 flex justify-end"><TextCta href={F.all.href}>{F.all.label}</TextCta></div>
    </ModuleSection>
  );
}

/* ── 03 · Nexpress discovery ───────────────────────────────────────────────────────────────────────────────── */
export function NexpressDiscovery() {
  const N = NEXPRESS_FLOW;
  return (
    <ModuleSection id="nexpress" tone="sky" title="Nexpress" hideTitle bleed>
      <div className="lg:grid lg:grid-cols-12">
        <div className="edge-l edge-r flex flex-col justify-between lg:col-span-5 lg:pr-10">
          <div>
            <Kicker n="03"><span aria-hidden>{N.eyebrow}</span></Kicker>
            <p aria-hidden className="type-hero mt-4 text-nf-navy">{N.title}</p>
            <p className="type-bl2 mt-4 max-w-[32ch] text-nf-navy/80 lg:type-bl1">{N.subtitle}</p>
          </div>
          <div className="mt-6 hidden lg:block">
            <Chips items={N.chips} module="nexpress" />
            <BarCta href={N.cta.href} module="nexpress" className="mt-4">{N.cta.label}</BarCta>
            <p className="type-bs1 mt-3 text-nf-navy/70">{N.note}</p>
          </div>
        </div>
        <div className="mt-6 grid grid-cols-2 lg:col-span-7 lg:mt-0">
          <div className="relative row-span-2 min-h-[280px] bg-nf-linen md:min-h-[420px] lg:min-h-[560px]">
            <Img imgKey={N.hero.img} alt={N.hero.alt} sizes={SIZES.half} position={N.hero.position} fillParent />
          </div>
          <div className="relative aspect-square bg-nf-linen"><Img imgKey={N.bag.img} alt={N.bag.alt} sizes="(min-width:1024px) 29vw, 50vw" fillParent /></div>
          <div className="flex flex-col justify-end bg-nf-navy p-4 text-white md:p-6">
            <p className="type-label-sm text-white/70">{N.mood.eyebrow}</p>
            <p className="type-h3 mt-2 md:type-h2">{N.mood.title}</p>
          </div>
        </div>
        <div className="edge-l edge-r mt-6 lg:hidden">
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
  const [a, b] = G.tiles;
  return (
    <ModuleSection id="genz" tone="lilac" title="Genz" hideTitle>
      <Kicker n="04"><span aria-hidden>{G.eyebrow}</span></Kicker>
      <div className="mt-4 flex items-baseline gap-4">
        <p aria-hidden className="text-[clamp(72px,19vw,260px)] font-bold leading-[0.85] tracking-[-0.06em] text-nf-ink">{G.wordmark}</p>
        <span className="type-label-sm text-nf-ink">{G.tag}</span>
      </div>
      <div className="mt-6 grid grid-cols-12 gap-3 md:gap-6">
        <div className="col-span-12 lg:col-span-4 lg:self-end">
          <h3 className="type-title text-nf-ink">{G.title}</h3>
          <p className="type-bl2 mt-3 text-nf-muted lg:type-bl1">{G.body}</p>
        </div>
        <Tile t={a} module="genz" ratio="3/4" className="col-span-7 lg:col-span-5" big />
        <Tile t={b} module="genz" ratio="4/5" className="col-span-5 mt-14 lg:col-span-3 lg:mt-24" />
      </div>
      <p className="type-label-sm mt-8 bg-nf-lime px-4 py-3 text-nf-ink">{G.strip.replace("·", "+")}</p>
      <BarCta href={G.cta.href} module="genz" className="mt-3">{G.cta.label}</BarCta>
    </ModuleSection>
  );
}

/* ── 05 · Revolve collection ───────────────────────────────────────────────────────────────────────────────── */
export function RevolveCollection() {
  const R = REVOLVE;
  const [a, b] = R.tiles;
  return (
    <ModuleSection id="revolve" title="Revolve" hideTitle bleed>
      <div className="container-nf">
        <div className="flex items-end justify-between gap-4">
          <div>
            <Kicker n="05"><span aria-hidden>{R.eyebrow}</span></Kicker>
            <p aria-hidden className="mt-4 text-[clamp(34px,9vw,120px)] font-light uppercase leading-none tracking-[0.22em] text-nf-ink">{R.wordmark}</p>
          </div>
          <Link href={R.link.href} onClick={click("revolve", R.link.label)} className="group/l type-label-sm inline-flex items-center gap-1 pb-1 text-nf-ink underline decoration-nf-ink/40 underline-offset-[5px]">{R.link.label}{arrow}</Link>
        </div>
      </div>
      <Link href={R.link.href} onClick={click("revolve", R.hero.title)} className="group/l mt-6 block outline-offset-4 lg:mt-10">
        <Photo f={R.hero} ratio="5/4" sizes={SIZES.full} load="eager" className="lg:!aspect-[21/9]" />
      </Link>
      <div className="container-nf mt-6 grid grid-cols-12 gap-3 md:gap-6 lg:mt-10">
        <h3 className="type-title col-span-12 text-nf-ink lg:col-span-6">{R.hero.title}</h3>
        <p className="type-bl2 col-span-12 text-nf-muted lg:col-span-4 lg:col-start-9 lg:type-bl1">{R.hero.body}</p>
        <Tile t={a} module="revolve" ratio="3/4" className="col-span-7 mt-6 lg:col-span-5 lg:col-start-2 lg:mt-12" big />
        <Tile t={b} module="revolve" ratio="1/1" className="col-span-5 mt-6 self-end lg:col-span-4 lg:col-start-8 lg:mt-12" />
        <BarCta href={R.cta.href} module="revolve" outline className="col-span-12 mt-4 lg:mt-8">{R.cta.label}</BarCta>
      </div>
    </ModuleSection>
  );
}

/* ── 06 · Luxe collection ──────────────────────────────────────────────────────────────────────────────────── */
export function LuxeCollection() {
  const L = LUXE_FLOW;
  const [a, b] = L.tiles;
  return (
    <ModuleSection id="luxe" tone="linen" title="Luxe" hideTitle>
      <div className="lg:grid lg:grid-cols-12 lg:gap-x-10">
        <div className="lg:col-span-5 lg:self-start lg:sticky lg:top-24">
          <Kicker n="06"><span aria-hidden>{L.eyebrow}</span></Kicker>
          <p aria-hidden className="mt-4 text-[clamp(64px,16vw,150px)] font-light uppercase leading-[0.9] tracking-[0.12em] text-nf-ink">{L.wordmark}</p>
          <h3 className="type-title mt-5 text-nf-ink">{L.tagline}</h3>
          <p className="type-bl2 mt-4 max-w-[36ch] text-nf-muted lg:type-bl1">{L.body}</p>
          <BarCta href={L.cta.href} module="luxe" outline className="mt-6 hidden lg:flex">{L.cta.label}</BarCta>
        </div>
        <div className="mt-8 lg:col-span-7 lg:mt-0">
          <Link href={L.cta.href} onClick={click("luxe", "hero")} className="group/l block outline-offset-4">
            <Photo f={L.hero} ratio="4/5" sizes={SIZES.half} load="eager" />
          </Link>
          <div className="mt-3 grid grid-cols-12 gap-3 md:gap-6">
            <Tile t={a} module="luxe" ratio="3/4" className="col-span-7" />
            <Tile t={b} module="luxe" ratio="1/1" className="col-span-5 mt-10 lg:mt-16" />
          </div>
        </div>
        <BarCta href={L.cta.href} module="luxe" outline className="mt-6 lg:hidden">{L.cta.label}</BarCta>
      </div>
    </ModuleSection>
  );
}

/* ── 07 · Hidden Gems collection ───────────────────────────────────────────────────────────────────────────── */
export function HiddenGems() {
  const H = HIDDEN;
  const [a, b] = H.tiles;
  return (
    <ModuleSection id="hidden" tone="sage" title="Hidden Gems" hideTitle>
      <div className="flex items-center justify-between gap-4" aria-hidden>
        <Kicker n="07"><span className="inline-flex items-center gap-2 text-nf-forest"><Sparkles size={14} strokeWidth={1.5} />{H.label}</span></Kicker>
        <p className="type-label-sm text-nf-muted">{H.side}</p>
      </div>
      <h3 className="type-hero mt-5 text-nf-forest lg:max-w-[14ch]">{H.title}</h3>
      <div className="mt-8 grid grid-cols-12 gap-3 md:gap-6">
        <p className="type-bl2 col-span-12 text-nf-muted lg:col-span-4 lg:type-bl1">{H.body}</p>
        <Tile t={a} module="hidden" ratio="3/4" className="col-span-8 lg:col-span-5 lg:col-start-5" big />
        <Tile t={b} module="hidden" ratio="1/1" className="col-span-4 self-end lg:col-span-3" />
      </div>
      <div className="mt-8 grid gap-3 lg:grid-cols-12 lg:gap-6">
        <div className="bg-nf-forest p-5 text-white lg:col-span-8 lg:p-7">
          <p className="type-label-sm text-nf-lime">{H.note.eyebrow}</p>
          <p className="type-h3 mt-2 max-w-[44ch] text-white md:type-h2">{H.note.body}</p>
        </div>
        <BarCta href={H.cta.href} module="hidden" className="lg:col-span-4 lg:h-auto lg:max-w-none">{H.cta.label}</BarCta>
      </div>
    </ModuleSection>
  );
}

/* ── 08 · Winter Store ─────────────────────────────────────────────────────────────────────────────────────── */
export function WinterStore() {
  const W = WINTER;
  const [a, b] = W.tiles;
  return (
    <ModuleSection id="winter" tone="linen" title={W.caption.title} hideTitle>
      <Kicker n="08" className="mb-4"><span aria-hidden>{W.eyebrow}</span></Kicker>
      <div className="lg:grid lg:grid-cols-12">
        <Photo f={W.hero} ratio="4/3" sizes={SIZES.half} load="eager" className="lg:col-span-8 lg:!aspect-auto lg:min-h-[560px]" />
        <Caption tone="bg-nf-slate" eyebrow={W.caption.eyebrow} title={W.caption.title} body={W.caption.body} cta={W.caption.cta} className="lg:col-span-4" />
      </div>
      <Chips items={W.chips} module="winter" className="mt-6 lg:mt-8" />
      <div className="mt-6 grid grid-cols-12 gap-3 md:gap-6">
        <Tile t={a} module="winter" ratio="1/1" className="col-span-5 self-start lg:col-span-4 lg:col-start-3" />
        <Tile t={b} module="winter" ratio="3/4" className="col-span-7 lg:col-span-5" big />
      </div>
      <p className="type-bl2 mt-6 max-w-[56ch] text-nf-muted">{W.note}</p>
    </ModuleSection>
  );
}

/* ── 09 · Nykaa Wali Shaadi ────────────────────────────────────────────────────────────────────────────────── */
export function WaliShaadi() {
  const S = SHAADI;
  return (
    <ModuleSection id="shaadi" tone="blush" title={S.caption.title} hideTitle>
      <Kicker n="09" className="mb-4"><span className="text-nf-plum" aria-hidden>{S.eyebrow}</span></Kicker>
      <div className="lg:grid lg:grid-cols-12">
        <Photo f={S.hero} ratio="4/3" sizes={SIZES.half} load="eager" className="lg:col-span-7 lg:!aspect-auto lg:min-h-[520px]" />
        <Caption tone="bg-nf-plum" eyebrow={S.caption.eyebrow} title={S.caption.title} body={S.caption.body} cta={S.caption.cta} className="lg:col-span-5" />
      </div>
      <h3 className="type-title mt-10 text-nf-plum lg:mt-14">{S.heading}</h3>
      <ol className="mt-5 border-t border-nf-plum/25">
        {S.cards.map((c, i) => (
          <li key={c.id} className="border-b border-nf-plum/25">
            <Link href={c.href} onClick={click("shaadi", c.title)} className="group/l grid grid-cols-[auto_minmax(0,1fr)_88px] items-center gap-4 py-4 outline-offset-4 md:grid-cols-[72px_minmax(0,1fr)_140px] md:gap-8 md:py-6">
              <span aria-hidden className="type-title tabular-nums text-nf-plum/50">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <p className="type-label-sm text-nf-accent">{c.eyebrow}</p>
                <h4 className="type-h3 mt-1 text-nf-ink md:type-h2">{c.title}</h4>
                <p className="type-bs1 mt-1 text-nf-muted md:type-bl2">{c.body}</p>
                <span className="type-label-sm mt-3 inline-flex items-center gap-1 text-nf-plum underline decoration-nf-plum/40 underline-offset-[5px]">{c.cta}{arrow}</span>
              </div>
              <Photo f={c} ratio="3/4" sizes="140px" />
            </Link>
          </li>
        ))}
      </ol>
    </ModuleSection>
  );
}

/* ── 10 · Category takeover — Bags ─────────────────────────────────────────────────────────────────────────── */
export function BagsTakeover() {
  const B = BAGS;
  const [x, y] = B.items;
  return (
    <ModuleSection id="bags" eyebrow={`10 · ${B.eyebrow}`} title={B.title} subtitle={B.body}>
      <div className="grid grid-cols-3 gap-px bg-nf-hair lg:grid-cols-12">
        <Link href={B.cta.href} onClick={click("bags", "hero")} className="group/l col-span-3 block bg-white outline-offset-4 lg:col-span-8">
          <Photo f={B.hero} ratio="4/3" sizes={SIZES.half} load="eager" />
        </Link>
        {B.tiles.map((t) => (
          <Link key={t.label} href={t.href} onClick={click("bags", t.label)} className="group/l block bg-white outline-offset-4 lg:col-span-4 lg:grid lg:grid-cols-[44%_1fr] lg:items-center lg:gap-4">
            <Photo f={t} ratio="1/1" sizes="(min-width:1024px) 14vw, 33vw" />
            <p className="type-stm3 flex items-start justify-between gap-1 py-2 pr-1 text-nf-ink md:type-stm2 lg:type-h4">{t.label}{arrow}</p>
          </Link>
        ))}
      </div>
      <h3 className="type-title mt-12 text-nf-ink lg:mt-16">{B.heading}</h3>
      <div className="mt-6 grid grid-cols-12 gap-3 md:gap-6">
        <div className="col-span-7 lg:col-span-5 lg:col-start-2"><SampleCard it={x} prefix="bags" tint="bg-nf-warm" ratio="4/5" big /></div>
        <div className="col-span-5 mt-16 lg:col-span-4 lg:mt-24"><SampleCard it={y} prefix="bags" tint="bg-nf-warm" ratio="3/4" /></div>
      </div>
      <BarCta href={B.cta.href} module="bags" className="mt-8">{B.cta.label}</BarCta>
      <p className="type-bs1 mt-3 text-nf-muted">Illustrative prices</p>
    </ModuleSection>
  );
}

/* ── 11 · Sneakerland ──────────────────────────────────────────────────────────────────────────────────────── */
export function Sneakerland() {
  const S = SNEAKER;
  const [x, y, z] = S.items;
  return (
    <ModuleSection id="sneaker" title="Sneakerland" hideTitle bleed>
      <div className="container-nf">
        <div className="flex items-center justify-between gap-4" aria-hidden>
          <Kicker n="11"><span className="text-nf-ink">{S.label}</span></Kicker>
          <p className="type-label-sm inline-flex items-center gap-1 text-nf-accent">{S.side}<ArrowDownRight size={12} strokeWidth={2} /></p>
        </div>
        <p aria-hidden className="type-hero mt-5 text-[clamp(56px,15vw,220px)] font-bold uppercase leading-[0.86] tracking-[-0.045em] text-nf-ink">Sneaker<br />Land.</p>
        <p className="type-bl2 mt-4 max-w-[38ch] text-nf-muted lg:type-bl1">{S.body}</p>
      </div>
      <Link href={S.caption.href} onClick={click("sneaker", "hero")} className="group/l mt-8 block outline-offset-4">
        <Photo f={S.hero} ratio="4/3" sizes={SIZES.full} load="eager" className="lg:!aspect-[21/9]" />
        <div className="flex items-center justify-between gap-4 bg-nf-orange py-4 text-nf-ink edge-l edge-r">
          <div className="min-w-0">
            <p className="type-label-sm">{S.caption.eyebrow}</p>
            <p className="type-h3 mt-1 md:type-h2">{S.caption.title}</p>
            <p className="type-bs1 mt-1 tabular-nums">{S.caption.meta}</p>
          </div>
          <ArrowUpRight aria-hidden size={24} strokeWidth={1.5} className="shrink-0 transition-transform duration-300 ease-editorial group-hover/l:-translate-y-0.5 group-hover/l:translate-x-0.5" />
        </div>
      </Link>
      <div className="container-nf">
        <Chips items={S.chips} module="sneaker" className="mt-6 lg:mt-8" />
        <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 md:gap-x-4 lg:mt-10 lg:grid-cols-12 lg:items-end lg:gap-x-6">
          <div className="col-span-2 lg:col-span-6"><SampleCard it={x} prefix="sneaker" tint="bg-nf-warm" ratio="4/5" big /></div>
          <div className="lg:col-span-3"><SampleCard it={y} prefix="sneaker" tint="bg-nf-warm" ratio="3/4" /></div>
          <div className="lg:col-span-3"><SampleCard it={z} prefix="sneaker" tint="bg-nf-warm" ratio="3/4" /></div>
        </div>
        <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <BarCta href={S.cta.href} module="sneaker">{S.cta.label}</BarCta>
          <TextCta href={S.more.href}>{S.more.label}</TextCta>
        </div>
        <p className="type-bs1 mt-3 text-nf-muted">Illustrative prices</p>
      </div>
    </ModuleSection>
  );
}

/* ── Stylist picks preview (Widgets page · concepts) — a teaser for the /stylists-picks feed ───────────────── */
export function StylistPreview() {
  const S = STYLIST_PREVIEW;
  return (
    <ModuleSection id="notebook" tone="warm" eyebrow={S.eyebrow} title={S.title}>
      <div className="lg:grid lg:grid-cols-12 lg:items-end lg:gap-10">
        <Link href={S.cta.href} onClick={click("notebook", "image")} className="group/l block outline-offset-4 lg:col-span-8">
          <Photo f={S} ratio="1/1" sizes={SIZES.half} className="md:!aspect-[16/10]" />
        </Link>
        <div className="mt-5 lg:col-span-4 lg:mt-0">
          <p className="type-bl2 text-nf-muted lg:type-bl1">{S.body}</p>
          <BarCta href={S.cta.href} module="notebook" outline className="mt-6">{S.cta.label}</BarCta>
        </div>
      </div>
    </ModuleSection>
  );
}
