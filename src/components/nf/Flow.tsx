"use client";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, Check, Heart, Plus, Sparkles, X } from "lucide-react";
import { useId, useState, type CSSProperties, type ReactNode } from "react";
import { Img, SIZES } from "./NfImg";
import { BAGS, FLASH, GENZ, HIDDEN, LUXE_FLOW, NEXPRESS_FLOW, NEXPRESS_PINCODES, REVOLVE, SHAADI, SNEAKER, STYLIST_PREVIEW, SWITCHBOARD, WINTER, type FlowImg, type FlowTile, type SampleItem } from "@/data/nf-home";
import { cn } from "@/lib/cn";
import { inr } from "@/lib/format";
import { createStore, useStore } from "@/lib/store";
import { track } from "@/lib/nfTrack";
import { tick } from "./motion";
import { ModuleSection, TextCta } from "./primitives";

/**
 * Home 2027 widgets — the Figma Widgets page's ordered flow, composed as a flat, square, image-led catalogue.
 *
 * Voice: the editorial widgets (plan, Revolve, Luxe, Hidden Gems, Winter, Shaadi, Bags, stylist picks) set their titles in
 * the Widgets frames' display serif; the youth / price widgets (Flash, Nexpress, Genz, Sneakerland) stay heavy sans; Inter
 * carries UI, prices and body. Motion is kept to what means something: shoppable pins, tap-to-open chapters, the inline
 * pincode check, and the nav block that follows you. No parallax, tickers, count-ups, hover zooms or bounce.
 * PRD rules hold: light surfaces (dark only as an inset block), captions below photographs, no stickers, ₹ savings,
 * ↗ only on editorial entries, left-aligned. Every corner is square (global rule).
 */

export const arrow = <ArrowUpRight aria-hidden size={12} strokeWidth={2} className="shrink-0" />;
export const click = (module: string, what: string) => () => { tick(8); track("home_module_click", { module, what }); };

/** Small uppercase line above a title. */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("type-label-sm text-nf-accent", className)}>{children}</p>;
}

/** Flat photograph. No zoom, no reveal — the picture is the content. */
export function Photo({ f, ratio, sizes = SIZES.tile, load, className, alt }: { f: FlowImg; ratio?: string; sizes?: string; load?: "eager"; className?: string; alt?: string }) {
  return (
    <div className={cn("relative overflow-hidden bg-nf-warm", ratio && "aspect-[var(--ar)]", className)} style={ratio ? ({ "--ar": ratio } as CSSProperties) : undefined}>
      <Img imgKey={f.img} alt={alt ?? f.alt} sizes={sizes} position={f.position} load={load} fillParent />
    </div>
  );
}

/** Photograph with its caption below: a serif name, then one underlined editorial link. */
export function Tile({ t, module, ratio = "3/4", className, load, big = false, sans = false }: { t: FlowTile; module: string; ratio?: string; className?: string; load?: "eager"; big?: boolean; sans?: boolean }) {
  return (
    <Link href={t.href} onClick={click(module, t.label)} className={cn("group/l block outline-offset-4", className)}>
      <Photo f={t} ratio={ratio} load={load} />
      <p className={cn("mt-3 text-nf-ink", sans ? "type-h4 md:type-h3" : big ? "type-serif-sm md:text-[28px]" : "type-serif-sm")}>{t.label}</p>
      <span className="type-label-sm mt-1.5 inline-flex items-center gap-1 text-nf-ink underline decoration-nf-ink/35 underline-offset-[5px] transition-colors group-hover/l:decoration-nf-ink">{t.cta}{arrow}</span>
    </Link>
  );
}

/** Square outlined chips (the existing chip pattern, no pill). */
export function Chips({ items, module, className }: { items: Array<{ label: string; href: string }>; module: string; className?: string }) {
  return (
    <ul className={cn("flex flex-wrap gap-2", className)}>
      {items.map((c) => (
        <li key={c.label}>
          <Link href={c.href} onClick={click(module, c.label)} className="inline-flex h-11 items-center gap-1.5 border border-nf-ink/25 px-4 type-stm3 text-nf-ink transition-colors hover:border-nf-ink hover:bg-nf-ink hover:text-white active:bg-nf-ink active:text-white">
            {c.label}{arrow}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Primary action: a flat square bar. `outline` is the quiet variant. */
export function BarCta({ href, module, children, className, outline = false }: { href: string; module: string; children: ReactNode; className?: string; outline?: boolean }) {
  return (
    <Link href={href} onClick={click(module, String(children))} className={cn("flex h-12 w-full items-center justify-between px-5 type-stb2 transition-colors duration-200 lg:max-w-[420px]", outline ? "border border-nf-ink text-nf-ink hover:bg-nf-ink hover:text-white active:bg-nf-ink active:text-white" : "bg-nf-ink text-white hover:bg-black active:bg-black", className)}>
      <span>{children}</span>
      <ArrowUpRight aria-hidden size={16} strokeWidth={1.75} />
    </Link>
  );
}

/** Flat solid block attached to a photograph — the PRD's "caption below" for campaign heroes. */
export function Caption({ tone, eyebrow, title, body, cta, className }: { tone: string; eyebrow: string; title: string; body?: string; cta?: { label: string; href: string }; className?: string }) {
  return (
    <div className={cn("flex flex-col justify-end p-5 text-white md:p-7", tone, className)}>
      <p className="type-label-sm text-white/75">{eyebrow}</p>
      <p className="type-serif mt-3">{title}</p>
      {body && <p className="type-bl2 mt-3 max-w-[40ch] text-white/85 lg:type-bl1">{body}</p>}
      {cta && (
        <Link href={cta.href} onClick={click("caption", cta.label)} className="mt-6 inline-flex h-12 w-fit items-center gap-4 bg-white px-5 type-stb2 text-nf-ink transition-colors hover:bg-nf-warm active:bg-nf-warm">
          {cta.label}<ArrowUpRight aria-hidden size={16} strokeWidth={1.75} />
        </Link>
      )}
    </div>
  );
}

/* ── sample products (not in the catalogue): a local, persisted heart ────────────────────────────────────────── */
const savedStore = createStore<string[]>("nf.sample.saved", [], { persist: "local" });

export function SampleHeart({ id, name }: { id: string; name: string }) {
  const saved = useStore(savedStore);
  const on = saved.includes(id);
  return (
    <button type="button" aria-pressed={on} aria-label={`Save ${name}`} onClick={() => { tick(on ? 6 : 14); savedStore.set((s) => (on ? s.filter((x) => x !== id) : [...s, id])); track("sample_save", { id, saved: !on }); }} className="absolute right-0 top-0 inline-flex size-11 items-center justify-center bg-white text-nf-ink transition-colors hover:bg-nf-ink hover:text-white active:bg-nf-ink active:text-white">
      <Heart size={18} strokeWidth={1.5} fill={on ? "currentColor" : "none"} aria-hidden />
    </button>
  );
}

/** Product tile: the photograph carries the card. Brand line, name, price with the ₹ saving — nothing else. */
export function SampleCard({ it, prefix, tint, ratio = "4/5", big = false, load, tag }: { it: SampleItem; prefix: string; tint: string; ratio?: string; big?: boolean; load?: "eager"; /** inline label above the brand line (never floats on the photograph) */ tag?: string }) {
  const save = it.mrp ? it.mrp - it.price : 0;
  return (
    <article className="relative flex h-full flex-col">
      <div className={cn("relative overflow-hidden", tint)} style={{ aspectRatio: ratio }}>
        <Link href={it.href} aria-hidden tabIndex={-1} draggable={false} className="absolute inset-0 block">
          <Img imgKey={it.img} alt="" sizes={big ? SIZES.half : SIZES.rail} position={it.position} load={load} fillParent />
        </Link>
        <SampleHeart id={`${prefix}-${it.id}`} name={it.name} />
      </div>
      <Link href={it.href} onClick={click(prefix, it.name)} draggable={false} className="mt-3 flex flex-1 flex-col outline-offset-4">
        {tag && <p className="type-label-sm mb-1 text-nf-accent">{tag}</p>}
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

/** The one signature move: shoppable pins on an editorial photograph. Tap a pin, see the piece and its price under the image. */
type Pin = { id: string; x: number; y: number; name: string; price: number; meta: string; href: string };
function ShopTheFrame({ hero, pins, ratio = "4/3", module, className, sizes = SIZES.half }: { hero: FlowImg; pins: Pin[]; ratio?: string; module: string; className?: string; sizes?: string }) {
  const [on, setOn] = useState<string | null>(null);
  const spot = pins.find((h) => h.id === on);
  return (
    <div className={className}>
      <div className="relative">
        <Photo f={hero} ratio={ratio} sizes={sizes} load="eager" />
        {pins.map((h) => {
          const active = on === h.id;
          return (
            <button key={h.id} type="button" aria-pressed={active} aria-label={`${h.name}, ${inr(h.price)}`} onClick={() => { tick(10); setOn(active ? null : h.id); track("home_module_click", { module, what: `pin:${h.id}` }); }} className={cn("absolute z-10 inline-flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center transition-colors duration-200", active ? "bg-nf-ink text-white" : "bg-white text-nf-ink")} style={{ left: `${h.x}%`, top: `${h.y}%` }}>
              {!active && <span aria-hidden className="nf-ping pointer-events-none absolute inset-0 border border-white" />}
              <Plus size={18} aria-hidden className={cn("transition-transform duration-200", active && "rotate-45")} />
            </button>
          );
        })}
      </div>
      <div className="min-h-[76px] bg-nf-warm p-4" aria-live="polite">
        {spot ? (
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="type-label-sm text-nf-muted">{spot.meta}</p>
              <p className="type-h4 mt-1 text-nf-ink">{spot.name}</p>
              <p className="type-stb2 mt-1 tabular-nums text-nf-ink">{inr(spot.price)} <span className="type-bs1 font-normal text-nf-muted">Illustrative</span></p>
            </div>
            <Link href={spot.href} onClick={click(module, spot.name)} className="type-label-sm inline-flex h-11 shrink-0 items-center gap-1 border border-nf-ink px-4 text-nf-ink transition-colors hover:bg-nf-ink hover:text-white">View{arrow}</Link>
          </div>
        ) : (
          <p className="type-bl2 flex items-center gap-2 text-nf-muted"><Plus size={14} aria-hidden /> Tap a pin to see the piece</p>
        )}
      </div>
    </div>
  );
}

/* ── 01 · Lead ins — What's the plan? ──────────────────────────────────────────────────────────────────────── */
export function Switchboard() {
  const S = SWITCHBOARD;
  const [a, b, c] = S.cards;
  const card = (x: (typeof S.cards)[number], o: { className?: string; row?: boolean; big?: boolean }) => (
    <Link key={x.id} href={x.href} onClick={click("plan", x.title)} className={cn("flex flex-col outline-offset-4", o.row && "lg:flex-row", o.className)}>
      <Photo f={x} ratio="4/5" sizes={o.big ? SIZES.half : "(min-width:1024px) 20vw, 100vw"} load={o.big ? "eager" : undefined} className={cn(o.row && "lg:w-[44%] lg:shrink-0 lg:!aspect-auto")} />
      <div className={cn("flex flex-1 flex-col justify-end p-4 md:p-5", x.tone)}>
        <p className="type-label-sm text-nf-accent">{x.eyebrow}</p>
        <h3 className={cn("mt-1 text-nf-ink", o.big ? "type-serif" : "type-serif-sm md:text-[32px]")}>{x.title}</h3>
        <p className="type-bl2 mt-1 text-nf-muted">{x.body}</p>
        <span className="type-label-sm mt-4 inline-flex items-center gap-1 text-nf-ink underline decoration-nf-ink/35 underline-offset-[5px]">{x.cta}{arrow}</span>
      </div>
    </Link>
  );
  return (
    <ModuleSection id="plan" serif eyebrow={S.eyebrow} title={S.title} subtitle={S.subtitle}>
      <div className="grid gap-4 md:gap-6 lg:grid-cols-12 lg:gap-x-6 lg:gap-y-6">
        {card(a, { className: "lg:col-span-6 lg:row-span-2", big: true })}
        {card(b, { className: "lg:col-span-6", row: true })}
        {card(c, { className: "lg:col-span-6", row: true })}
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
        <Eyebrow><span aria-hidden>{F.eyebrow}</span></Eyebrow>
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
          <p className="type-bl2 mt-2 max-w-[34ch] text-nf-ink/85">{F.banner.body}</p>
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

/* ── 03 · Nexpress discovery · with an inline pincode check ────────────────────────────────────────────────── */
const served = (pin: string) => NEXPRESS_PINCODES.served.includes(pin[0]);

function InlinePincode() {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [pin, setPin] = useState("");
  const [state, setState] = useState<"idle" | "invalid" | "checking" | "yes" | "no">("idle");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(pin)) return setState("invalid");
    setState("checking");
    window.setTimeout(() => { setState(served(pin) ? "yes" : "no"); track("nexpress_check", { served: served(pin), where: "home" }); }, 600);
  };
  return (
    <div className="mt-4 border-t border-nf-navy/20 pt-4">
      <button type="button" aria-expanded={open} aria-controls={`${id}-p`} onClick={() => setOpen((o) => !o)} className="flex min-h-11 w-full items-center justify-between type-stb2 text-nf-navy">
        Check delivery to my pincode
        <span aria-hidden className={cn("inline-flex size-8 items-center justify-center border border-nf-navy/40 transition-transform duration-200", open && "rotate-45")}><Plus size={16} /></span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.form id={`${id}-p`} onSubmit={submit} noValidate initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden" aria-label="Check Nexpress delivery">
            <div className="flex gap-2 pt-2">
              <label htmlFor={`${id}-i`} className="sr-only">Delivery pincode</label>
              <input id={`${id}-i`} inputMode="numeric" autoComplete="postal-code" maxLength={6} value={pin} onChange={(e) => { setPin(e.target.value.replace(/\D/g, "")); setState("idle"); }} placeholder="e.g. 110001" aria-invalid={state === "invalid"} className="h-12 min-w-0 flex-1 border border-nf-navy/30 bg-white px-4 type-bl2 text-nf-ink outline-offset-2 placeholder:text-nf-muted focus:border-nf-navy" />
              <button type="submit" disabled={state === "checking"} className="h-12 min-w-24 bg-nf-navy px-5 type-label-sm text-white transition-colors hover:bg-black disabled:opacity-70">{state === "checking" ? "Checking" : "Check"}</button>
            </div>
            <p role="status" aria-live="polite" className="min-h-6 pb-1 pt-3 type-stm3">
              {state === "invalid" && <span className="text-danger">Enter a 6-digit pincode.</span>}
              {state === "yes" && <span className="inline-flex items-center gap-1.5 text-nf-exp"><Check size={14} aria-hidden /> Nexpress reaches {pin}.</span>}
              {state === "no" && <span className="inline-flex items-center gap-1.5 text-nf-offer-ink"><X size={14} aria-hidden /> Not at {pin} yet. Standard delivery applies.</span>}
              {state === "idle" && <span className="text-nf-navy/75">Try 110001, or 795001 for a pincode we don’t reach yet.</span>}
            </p>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}

export function NexpressDiscovery() {
  const N = NEXPRESS_FLOW;
  const actions = (
    <>
      <Chips items={N.chips} module="nexpress" />
      <BarCta href={N.cta.href} module="nexpress" className="mt-4">{N.cta.label}</BarCta>
      <InlinePincode />
      <p className="type-bs1 mt-3 text-nf-navy/75">{N.note}</p>
    </>
  );
  return (
    <ModuleSection id="nexpress" tone="sky" title="Nexpress" hideTitle bleed>
      <div className="lg:grid lg:grid-cols-12">
        <div className="edge-l edge-r flex flex-col justify-between lg:col-span-5 lg:pr-10">
          <div>
            <Eyebrow><span aria-hidden>{N.eyebrow}</span></Eyebrow>
            <p aria-hidden className="type-hero mt-4 text-nf-navy">{N.title}</p>
            <p className="type-bl2 mt-4 max-w-[32ch] text-nf-navy/85 lg:type-bl1">{N.subtitle}</p>
          </div>
          <div className="mt-6 hidden lg:block">{actions}</div>
        </div>
        <div className="mt-6 grid grid-cols-2 lg:col-span-7 lg:mt-0">
          <div className="relative row-span-2 min-h-[280px] bg-nf-warm md:min-h-[420px] lg:min-h-[560px]"><Img imgKey={N.hero.img} alt={N.hero.alt} sizes={SIZES.half} position={N.hero.position} fillParent /></div>
          <div className="relative aspect-square bg-nf-warm"><Img imgKey={N.bag.img} alt={N.bag.alt} sizes="(min-width:1024px) 29vw, 50vw" fillParent /></div>
          <div className="flex flex-col justify-end bg-nf-navy p-4 text-white md:p-6">
            <p className="type-label-sm text-white/75">{N.mood.eyebrow}</p>
            <p className="type-h3 mt-2 md:type-h2">{N.mood.title}</p>
          </div>
        </div>
        <div className="edge-l edge-r mt-6 lg:hidden">{actions}</div>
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
      <Eyebrow><span aria-hidden>{G.eyebrow}</span></Eyebrow>
      <div className="mt-4 flex items-baseline gap-4">
        <p aria-hidden className="text-[clamp(72px,19vw,260px)] font-bold leading-[0.85] tracking-[-0.06em] text-nf-ink">{G.wordmark}</p>
        <span className="type-label-sm text-nf-ink">{G.tag}</span>
      </div>
      <div className="mt-6 grid grid-cols-12 gap-3 md:gap-6">
        <div className="col-span-12 lg:col-span-4 lg:self-end">
          <h3 className="type-title text-nf-ink">{G.title}</h3>
          <p className="type-bl2 mt-3 text-nf-muted lg:type-bl1">{G.body}</p>
        </div>
        <Tile t={a} module="genz" ratio="3/4" className="col-span-7 lg:col-span-5" big sans />
        <Tile t={b} module="genz" ratio="4/5" className="col-span-5 mt-14 lg:col-span-3 lg:mt-24" sans />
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
          <div className="min-w-0">
            <Eyebrow><span aria-hidden>{R.eyebrow}</span></Eyebrow>
            <p aria-hidden className="mt-4 text-[clamp(34px,9vw,120px)] font-light uppercase leading-none tracking-[0.22em] text-nf-ink">{R.wordmark}</p>
          </div>
          <Link href={R.link.href} onClick={click("revolve", R.link.label)} className="type-label-sm inline-flex shrink-0 items-center gap-1 pb-1 text-nf-ink underline decoration-nf-ink/35 underline-offset-[5px]">{R.link.label}{arrow}</Link>
        </div>
      </div>
      <Link href={R.link.href} onClick={click("revolve", R.hero.title)} className="mt-6 block outline-offset-4 lg:mt-10">
        <Photo f={R.hero} ratio="5/4" sizes={SIZES.full} load="eager" className="lg:!aspect-[21/9]" />
      </Link>
      <div className="container-nf mt-6 grid grid-cols-12 gap-3 md:gap-6 lg:mt-10">
        <h3 className="type-serif col-span-12 text-nf-ink lg:col-span-6">{R.hero.title}</h3>
        <p className="type-bl2 col-span-12 text-nf-muted lg:col-span-4 lg:col-start-9 lg:type-bl1">{R.hero.body}</p>
        <Tile t={a} module="revolve" ratio="3/4" className="col-span-7 mt-6 lg:col-span-5 lg:col-start-2 lg:mt-12" big />
        <Tile t={b} module="revolve" ratio="1/1" className="col-span-5 mt-6 self-end lg:col-span-4 lg:col-start-8 lg:mt-12" />
        <BarCta href={R.cta.href} module="revolve" outline className="col-span-12 mt-4 lg:mt-8">{R.cta.label}</BarCta>
      </div>
    </ModuleSection>
  );
}

/* ── 06 · Luxe collection · the second place the signature move appears ───────────────────────────────────── */
export function LuxeCollection() {
  const L = LUXE_FLOW;
  const [a, b] = L.tiles;
  return (
    <ModuleSection id="luxe" tone="linen" title="Luxe" hideTitle>
      <div className="lg:grid lg:grid-cols-12 lg:gap-x-10">
        <div className="lg:col-span-5 lg:self-start lg:sticky lg:top-24">
          <Eyebrow className="text-nf-muted"><span aria-hidden>{L.eyebrow}</span></Eyebrow>
          <p aria-hidden className="type-serif-wide mt-4 uppercase text-nf-ink">{L.wordmark}</p>
          <h3 className="type-serif mt-5 text-nf-ink">{L.tagline}</h3>
          <p className="type-bl2 mt-4 max-w-[36ch] text-nf-muted lg:type-bl1">{L.body}</p>
          <BarCta href={L.cta.href} module="luxe" outline className="mt-6 hidden lg:flex">{L.cta.label}</BarCta>
        </div>
        <div className="mt-8 lg:col-span-7 lg:mt-0">
          <ShopTheFrame hero={L.hero} pins={L.hotspots} ratio="4/5" module="luxe" />
          <div className="mt-6 grid grid-cols-12 gap-3 md:gap-6">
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
        <Eyebrow><span className="inline-flex items-center gap-2 text-nf-forest"><Sparkles size={14} strokeWidth={1.5} />{H.label}</span></Eyebrow>
        <p className="type-label-sm text-nf-muted">{H.side}</p>
      </div>
      <h3 className="type-serif mt-5 text-[clamp(38px,9vw,88px)] text-nf-forest lg:max-w-[16ch]">{H.title}</h3>
      <div className="mt-8 grid grid-cols-12 gap-3 md:gap-6">
        <p className="type-bl2 col-span-12 text-nf-muted lg:col-span-4 lg:type-bl1">{H.body}</p>
        <Tile t={a} module="hidden" ratio="3/4" className="col-span-7 lg:col-span-5 lg:col-start-5" big />
        <Tile t={b} module="hidden" ratio="1/1" className="col-span-5 self-end lg:col-span-3" />
      </div>
      <div className="mt-8 grid gap-3 lg:grid-cols-12 lg:gap-6">
        <div className="bg-nf-forest p-5 text-white lg:col-span-8 lg:p-7">
          <p className="type-label-sm text-nf-lime">{H.note.eyebrow}</p>
          <p className="type-serif-sm mt-2 max-w-[44ch] text-white md:text-[28px]">{H.note.body}</p>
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
    <ModuleSection id="winter" title={W.caption.title} hideTitle>
      <Eyebrow className="mb-4"><span aria-hidden>{W.eyebrow}</span></Eyebrow>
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

/* ── 09 · Nykaa Wali Shaadi · tap a chapter to open it ─────────────────────────────────────────────────────── */
function Chapters({ cards }: { cards: typeof SHAADI.cards }) {
  const [open, setOpen] = useState<string>(cards[0].id);
  return (
    <ol className="mt-5 border-t border-nf-plum/25">
      {cards.map((c) => {
        const on = open === c.id;
        return (
          <li key={c.id} className="border-b border-nf-plum/25">
            <h4>
              <button type="button" aria-expanded={on} aria-controls={`ch-${c.id}`} onClick={() => { tick(10); setOpen(on ? "" : c.id); track("home_module_click", { module: "shaadi", what: c.title }); }} className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-4 text-left md:py-6">
                <span>
                  <span className="type-label-sm block text-nf-accent">{c.eyebrow}</span>
                  <span className={cn("mt-1 block text-nf-ink", on ? "type-serif" : "type-serif-sm md:text-[32px]")}>{c.title}</span>
                </span>
                <span aria-hidden className={cn("inline-flex size-9 items-center justify-center border border-nf-plum/40 text-nf-plum transition-transform duration-200", on && "rotate-45")}><Plus size={16} /></span>
              </button>
            </h4>
            <AnimatePresence initial={false}>
              {on && (
                <motion.div id={`ch-${c.id}`} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
                  <Link href={c.href} onClick={click("shaadi", c.cta)} className="block pb-6 outline-offset-4">
                    <div className="relative aspect-[4/5] overflow-hidden bg-nf-warm md:aspect-[16/10]">
                      <Img imgKey={c.img} alt={c.alt} sizes={SIZES.half} position={c.position} fillParent />
                    </div>
                    <p className="type-bl2 mt-3 text-nf-muted">{c.body}</p>
                    <span className="type-label-sm mt-3 inline-flex items-center gap-1 text-nf-plum underline decoration-nf-plum/40 underline-offset-[5px]">{c.cta}{arrow}</span>
                  </Link>
                </motion.div>
              )}
            </AnimatePresence>
          </li>
        );
      })}
    </ol>
  );
}

export function WaliShaadi() {
  const S = SHAADI;
  return (
    <ModuleSection id="shaadi" tone="blush" title={S.caption.title} hideTitle>
      <Eyebrow className="mb-4 text-nf-plum"><span aria-hidden>{S.eyebrow}</span></Eyebrow>
      <div className="lg:grid lg:grid-cols-12">
        <Photo f={S.hero} ratio="4/3" sizes={SIZES.half} load="eager" className="lg:col-span-7 lg:!aspect-auto lg:min-h-[520px]" />
        <Caption tone="bg-nf-plum" eyebrow={S.caption.eyebrow} title={S.caption.title} body={S.caption.body} cta={S.caption.cta} className="lg:col-span-5" />
      </div>
      <h3 className="type-serif mt-10 text-nf-plum lg:mt-14">{S.heading}</h3>
      <Chapters cards={S.cards} />
    </ModuleSection>
  );
}

/* ── 10 · Category takeover — Bags · shoppable pins on the hero ───────────────────────────────────────────── */
export function BagsTakeover() {
  const B = BAGS;
  const [x, y] = B.items;
  return (
    <ModuleSection id="bags" serif eyebrow={B.eyebrow} title={B.title} subtitle={B.body}>
      <div className="grid grid-cols-3 gap-px bg-nf-hair lg:grid-cols-12">
        <div className="col-span-3 bg-white lg:col-span-8"><ShopTheFrame hero={B.hero} pins={B.hotspots} ratio="4/3" module="bags" /></div>
        {B.tiles.map((t) => (
          <Link key={t.label} href={t.href} onClick={click("bags", t.label)} className="block bg-white outline-offset-4 lg:col-span-4 lg:grid lg:grid-cols-[44%_1fr] lg:items-center lg:gap-4">
            <Photo f={t} ratio="1/1" sizes="(min-width:1024px) 14vw, 33vw" />
            <p className="type-stm3 flex items-start justify-between gap-1 py-2 pr-1 text-nf-ink md:type-stm2 lg:type-h4">{t.label}{arrow}</p>
          </Link>
        ))}
      </div>
      <h3 className="type-serif mt-12 text-nf-ink lg:mt-16">{B.heading}</h3>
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
          <Eyebrow className="text-nf-ink">{S.label}</Eyebrow>
          <p className="type-label-sm inline-flex items-center gap-1 text-nf-accent">{S.side}<ArrowDownRight size={12} strokeWidth={2} /></p>
        </div>
        <p aria-hidden className="mt-5 text-[clamp(56px,15vw,220px)] font-bold uppercase leading-[0.86] tracking-[-0.045em] text-nf-ink">Sneaker<br />Land.</p>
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
          <ArrowUpRight aria-hidden size={24} strokeWidth={1.5} className="shrink-0" />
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
    <ModuleSection id="notebook" serif eyebrow={S.eyebrow} title={S.title}>
      <div className="lg:grid lg:grid-cols-12 lg:items-end lg:gap-10">
        <Link href={S.cta.href} onClick={click("notebook", "image")} className="block outline-offset-4 lg:col-span-8">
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
