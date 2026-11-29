"use client";
import Link from "next/link";
import { Eye } from "lucide-react";
import { SaveButton } from "@/components/product/SaveButton";
import { labelById } from "@/data/labels";
import type { Product } from "@/data/types";
import { cn } from "@/lib/cn";
import { inr } from "@/lib/format";
import { nfImage } from "@/lib/nfProduct";
import { setUI } from "@/stores/ui";
import { Img, SIZES, type LoadHint } from "./NfImg";
import { useCarousel } from "./useCarousel";

/**
 * Home 2027 product tile (PRD: "streamlined product info card", "text below the image", "no floating tags").
 * Image → one quiet line (brand · status) → name → price with the saving in ₹. No swatches, no badges over the photograph.
 * Hover swaps to the second photograph; save is one tap; desktop gets Quick view. Controls sit beside the link, not inside it.
 */
export function NfProductTile({ product: p, load, source = "nf", headingLevel = 3 }: { product: Product; load?: LoadHint; source?: string; headingLevel?: 2 | 3 }) {
  const label = labelById[p.labelId];
  const save = !p.soldOut && p.mrp > p.price ? p.mrp - p.price : 0; // a sold-out piece never advertises a saving
  const status = p.soldOut ? "Sold out" : p.isNew ? "New" : null;
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <article className="group/card relative flex h-full flex-col">
      <div className="relative aspect-[4/5] overflow-hidden bg-nf-warm">
        <Link href={`/p/${p.slug}`} aria-hidden tabIndex={-1} draggable={false} className="absolute inset-0 block">
          <Img imgKey={nfImage(p, "front")} alt="" sizes={SIZES.rail} load={load} fillParent imgClassName={cn("transition-transform duration-700 ease-editorial group-hover/card:scale-[1.03]", p.soldOut && "opacity-70 saturate-50")} />
          <span className="absolute inset-0 block opacity-0 transition-opacity duration-500 ease-editorial [@media(hover:hover)]:group-hover/card:opacity-100">
            <Img imgKey={nfImage(p, "alt")} alt="" sizes={SIZES.rail} fillParent />
          </span>
        </Link>
        <SaveButton product={p} source={source} className="absolute right-1.5 top-1.5" />
        {!p.soldOut && (
          <button type="button" aria-label={`Quick view ${p.name}`} onClick={() => setUI({ quickView: { productId: p.id, variant: 0 } })} className="absolute inset-x-2 bottom-2 hidden h-10 translate-y-2 items-center justify-center gap-2 bg-white/95 text-nf-ink opacity-0 shadow-sm backdrop-blur transition-[opacity,transform,background-color] duration-300 ease-editorial hover:bg-white focus-visible:translate-y-0 focus-visible:opacity-100 group-hover/card:translate-y-0 group-hover/card:opacity-100 lg:flex type-label-sm">
            <Eye size={14} aria-hidden /> Quick view
          </button>
        )}
      </div>
      <Link href={`/p/${p.slug}`} draggable={false} className="mt-3 flex flex-1 flex-col outline-offset-4">
        <p className="type-bs1 flex items-baseline justify-between gap-2 text-nf-muted">
          <span className="truncate">{label.name}</span>
          {status && <span className="type-label-sm shrink-0 text-nf-ink">{status}</span>}
        </p>
        <H className="type-stm2 mt-1 line-clamp-2 text-nf-ink">{p.name}</H>
        <p className="mt-auto flex flex-wrap items-baseline gap-x-2 gap-y-0.5 pt-2 tabular-nums">
          <span className={cn("type-stb2", p.soldOut ? "text-nf-muted" : "text-nf-ink")}>{inr(p.price)}</span>
          {save > 0 && (
            <>
              <s className="type-bs1 text-nf-mrp"><span className="sr-only">Was </span>{inr(p.mrp)}</s>
              <span className="type-label-sm text-nf-save">Save {inr(save)}</span>
            </>
          )}
        </p>
      </Link>
    </article>
  );
}

/** Edge-padded, snap-aligned, draggable rail of tiles (same carousel behaviour as the home's other rails). */
export function ProductRail({ products, label, source }: { products: Product[]; label: string; source: string }) {
  const { ref, onScroll, handlers, dragging } = useCarousel<HTMLUListElement>();
  return (
    <ul ref={ref} {...handlers} onScroll={onScroll} data-drag aria-label={label} tabIndex={0} className={cn("relative scrollbar-none -mx-4 flex gap-3 overflow-x-auto px-4 pb-1 scroll-px-4 outline-offset-[-2px] select-none md:-mx-6 md:gap-4 md:px-6 md:scroll-px-6 lg:-mx-8 lg:gap-6 lg:px-8 lg:scroll-px-8", dragging ? "cursor-grabbing" : "snap-x snap-mandatory lg:cursor-grab")}>
      {products.map((p, i) => (
        <li key={p.id} className="w-[46%] shrink-0 snap-start sm:w-[30%] md:w-[24%] lg:w-[calc((100%-4.5rem)/4)] xl:w-[calc((100%-6rem)/5)]">
          <NfProductTile product={p} source={source} load={i < 2 ? "eager" : undefined} />
        </li>
      ))}
    </ul>
  );
}
