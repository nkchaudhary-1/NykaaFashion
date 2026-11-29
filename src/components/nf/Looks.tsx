"use client";
import Link from "next/link";
import { ArrowUpRight, Check, Heart } from "lucide-react";
import { useState } from "react";
import { Overlay } from "@/components/ui/Overlay";
import { Img, SIZES } from "./NfImg";
import { productById } from "@/data/catalog";
import { nfImage } from "@/lib/nfProduct";
import { labelById } from "@/data/labels";
import type { Look } from "@/data/nf-home";
import type { Product } from "@/data/types";
import { cn } from "@/lib/cn";
import { addToBagWithFeedback } from "@/lib/actions";
import { inr } from "@/lib/format";
import { track } from "@/lib/nfTrack";
import { stockFor } from "@/stores/commerce";
import { toggleLook, useIsLookSaved } from "@/stores/looks";

export const lookProducts = (l: Look): Product[] => l.productIds.map((id) => productById[id]).filter(Boolean);

/* ── Save ──────────────────────────────────────────────────────────────────────────────────────────────────────── */
export function SaveLookButton({ look, className }: { look: Look; className?: string }) {
  const saved = useIsLookSaved(look.id);
  const [pop, setPop] = useState(0);
  return (
    <button type="button" aria-pressed={saved} aria-label={saved ? `Remove “${look.title}” from saved looks` : `Save “${look.title}”`} onClick={() => { toggleLook(look.id, look.title); setPop((n) => n + 1); track("look_save", { look: look.id }); }} className={cn("tap inline-flex items-center gap-1.5 type-stm2 text-nf-ink transition-opacity hover:opacity-75", className)}>
      <Heart key={pop} size={16} strokeWidth={1.7} className={cn("transition-colors duration-200", saved ? "fill-pink stroke-pink" : "fill-transparent", pop > 0 && saved && "animate-pop")} aria-hidden />
      {saved ? "Saved" : "Save"}
    </button>
  );
}

/* ── Look card: cutout on a quiet panel, dark caption bar BELOW (never over the model), actions underneath ─────────── */
export function LookCard({ look, index, onShop, load, headingLevel = 3 }: { look: Look; index: number; onShop: (l: Look) => void; load?: "eager"; /** 3 under a module's h2 (home), 2 directly under the page h1 (feed) */ headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <article className="flex h-full flex-col">
      <div className="relative aspect-[4/5] overflow-hidden bg-nf-warm">
        <Img imgKey={look.img} alt={`${look.title}: ${lookProducts(look).map((p) => p.name).join(", ")}`} sizes={SIZES.tile} cover={false} load={load} fillParent imgClassName="object-contain object-bottom px-[10%] pt-[5%]" />
      </div>
      <div className="bg-nf-dark px-4 py-4 text-white">
        <p className="type-label-sm text-white/75">{String(index + 1).padStart(2, "0")} / {look.kicker}</p>
        <H className="type-h3 mt-1">{look.title}</H>
      </div>
      <p className="type-bs1 mt-3 text-nf-muted md:type-bl2">{look.body}</p>
      <div className="mt-3 flex items-center justify-between gap-3">
        <button type="button" onClick={() => onShop(look)} className="tap group/shop inline-flex items-center gap-1 type-label-sm text-nf-ink">
          Shop the look
          <ArrowUpRight aria-hidden size={12} strokeWidth={2} className="transition-transform duration-300 group-hover/shop:-translate-y-px group-hover/shop:translate-x-px" />
        </button>
        <SaveLookButton look={look} />
      </div>
    </article>
  );
}

/* ── Shop the look: the pieces, a size per piece, add to bag ───────────────────────────────────────────────────────── */
export function LookSheet({ look, onClose }: { look: Look | null; onClose: () => void }) {
  return (
    <Overlay open={!!look} onClose={onClose} label={look ? `Shop the look: ${look.title}` : "Shop the look"} side="right" panelClassName="sm:w-[min(100vw,440px)]">
      {look && <SheetBody look={look} onClose={onClose} />}
    </Overlay>
  );
}

function SheetBody({ look, onClose }: { look: Look; onClose: () => void }) {
  const items = lookProducts(look);
  const [sizes, setSizes] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const [added, setAdded] = useState<Record<string, boolean>>({});
  const total = items.reduce((n, p) => n + p.price, 0);

  const add = (p: Product) => {
    const only = p.sizes.length === 1 ? p.sizes[0] : null;
    const size = sizes[p.id] ?? only;
    if (!size) return setErrors((e) => ({ ...e, [p.id]: true }));
    const r = addToBagWithFeedback(p, 0, size, "look");
    if (r.ok) { setAdded((a) => ({ ...a, [p.id]: true })); window.setTimeout(() => setAdded((a) => ({ ...a, [p.id]: false })), 1800); track("look_add", { look: look.id, product: p.id }); }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="border-b border-nf-hair px-4 pb-4 pt-5 pr-14">
        <p className="type-label-sm text-nf-muted">{look.kicker}</p>
        <h2 className="type-h3 mt-1 text-nf-ink">{look.title}</h2>
        <p className="type-bs1 mt-1 text-nf-muted">{items.length} pieces · {inr(total)} together</p>
      </div>
      <ul className="min-h-0 flex-1 divide-y divide-nf-hair overflow-y-auto px-4">
        {items.map((p) => {
          const one = p.sizes.length === 1;
          return (
            <li key={p.id} className="py-4">
              <div className="flex gap-3">
                <Link href={`/p/${p.slug}`} onClick={onClose} className="relative block aspect-[4/5] w-20 shrink-0 overflow-hidden bg-nf-warm">
                  <Img imgKey={nfImage(p)} alt="" sizes="80px" fillParent />
                </Link>
                <div className="min-w-0 flex-1">
                  <p className="type-bs1 text-nf-muted">{labelById[p.labelId].name}</p>
                  <Link href={`/p/${p.slug}`} onClick={onClose} className="type-stb2 mt-0.5 block text-nf-ink hover:underline">{p.name}</Link>
                  <p className="type-stm2 mt-1 tabular-nums text-nf-ink">
                    {inr(p.price)}{p.mrp > p.price && <s className="type-bs1 ml-2 font-normal text-nf-mrp">{inr(p.mrp)}</s>}
                  </p>
                </div>
              </div>
              {!one && (
                <div role="radiogroup" aria-label={`Size for ${p.name}`} className="mt-3 flex flex-wrap gap-2">
                  {p.sizes.map((s) => {
                    const out = stockFor(p, 0, s) === 0;
                    const on = sizes[p.id] === s;
                    return (
                      <button key={s} type="button" role="radio" aria-checked={on} disabled={out} onClick={() => { setSizes((z) => ({ ...z, [p.id]: s })); setErrors((e) => ({ ...e, [p.id]: false })); }} className={cn("h-9 min-w-10 border px-2 type-stm3 transition-colors", on ? "border-nf-ink bg-nf-ink text-white" : "border-line-strong text-nf-ink hover:border-nf-ink", out && "cursor-not-allowed text-nf-mrp line-through opacity-50 hover:border-line-strong")}>
                        {s}
                      </button>
                    );
                  })}
                </div>
              )}
              {errors[p.id] && <p role="alert" className="type-bs1 mt-2 text-danger">Choose a size to add this piece.</p>}
              <button type="button" onClick={() => add(p)} className={cn("mt-3 inline-flex h-11 w-full items-center justify-center gap-2 type-label-sm transition-colors duration-200 active:scale-[0.99]", added[p.id] ? "bg-nf-exp text-white" : "border border-nf-ink text-nf-ink hover:bg-nf-ink hover:text-white")}>
                {added[p.id] ? <><Check size={14} aria-hidden /> Added</> : "Add to bag"}
              </button>
            </li>
          );
        })}
      </ul>
      <div className="flex items-center justify-between gap-3 border-t border-nf-hair px-4 py-3">
        <SaveLookButton look={look} />
        <Link href="/bag" onClick={onClose} className="tap link-u type-stb2 text-nf-ink">Go to bag</Link>
      </div>
    </div>
  );
}
