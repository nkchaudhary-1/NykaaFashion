"use client";
import { useMemo, useState } from "react";
import type { Product } from "@/data/types";
import { NfProductTile } from "./NfProductTile";

const SORTS = [
  { id: "curated", label: "Curated" },
  { id: "low", label: "Price: low to high" },
  { id: "high", label: "Price: high to low" },
  { id: "save", label: "Biggest saving" },
] as const;
type SortId = (typeof SORTS)[number]["id"];

/** Destination listing for the new pages: count, sort, grid of streamlined tiles, empty state. (Sits under the page's h1, so tiles use h2.) */
export function NfListing({ pool, source }: { pool: Product[]; source: string }) {
  const [sort, setSort] = useState<SortId>("curated");
  const items = useMemo(() => {
    const a = [...pool];
    if (sort === "low") a.sort((x, y) => x.price - y.price);
    else if (sort === "high") a.sort((x, y) => y.price - x.price);
    else if (sort === "save") a.sort((x, y) => y.mrp - y.price - (x.mrp - x.price));
    return a;
  }, [pool, sort]);
  return (
    <section aria-label="Products" className="bg-white py-8 md:py-12 lg:py-16">
      <div className="container-nf">
        <div className="flex items-center justify-between gap-4 border-b border-nf-hair pb-4">
          <p className="type-stb2 text-nf-ink" role="status" aria-live="polite">{items.length} {items.length === 1 ? "piece" : "pieces"}</p>
          <label className="flex items-center gap-2 type-bs1 text-nf-muted">
            Sort by
            <select value={sort} onChange={(e) => setSort(e.target.value as SortId)} className="h-11 border border-nf-ink/20 bg-white px-3 type-stm3 text-nf-ink outline-offset-2">
              {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </label>
        </div>
        {items.length === 0 ? (
          <div className="mt-8 max-w-md bg-nf-warm p-6" role="status">
            <p className="type-h4 text-nf-ink">Nothing here yet</p>
            <p className="type-bl2 mt-1 text-nf-muted">New pieces land often — check back soon.</p>
          </div>
        ) : (
          <ul className="mt-6 grid grid-cols-2 gap-x-2 gap-y-8 md:grid-cols-3 md:gap-x-4 lg:mt-8 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-12">
            {items.map((p, i) => (
              <li key={p.id} className="min-w-0"><NfProductTile product={p} source={source} load={i < 4 ? "eager" : undefined} headingLevel={2} /></li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
