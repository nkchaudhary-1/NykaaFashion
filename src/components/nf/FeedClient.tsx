"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { LOOKS, LOOK_TAGS, type Look, type LookTag } from "@/data/nf-home";
import { cn } from "@/lib/cn";
import { useSavedLooks } from "@/stores/looks";
import { LookCard, LookSheet } from "./Looks";

const PAGE = 4;
type Filter = LookTag | "all" | "saved";

/**
 * The Stylist's Notebook — a feed of repeatable look cards. Content is the LOOKS array (src/data/nf-home.ts): add an entry
 * (image, copy, product ids) and a new card exists, no layout work. Scrolling loads more (simulated latency + skeleton).
 */
export function FeedClient() {
  const params = useSearchParams();
  const saved = useSavedLooks();
  const [filter, setFilter] = useState<Filter>(params.get("saved") ? "saved" : "all");
  const [shown, setShown] = useState(PAGE);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState<Look | null>(null);
  const sentinel = useRef<HTMLDivElement>(null);

  const list = useMemo(() => LOOKS.filter((l) => (filter === "all" ? true : filter === "saved" ? saved.includes(l.id) : l.tag === filter)), [filter, saved]);
  const visible = list.slice(0, shown);
  const more = shown < list.length;

  const pick = (f: Filter) => { setFilter(f); setShown(PAGE); };
  useEffect(() => {
    const el = sentinel.current;
    if (!el || !more || loading) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      setLoading(true);
      window.setTimeout(() => { setShown((n) => n + PAGE); setLoading(false); }, 450);
    }, { rootMargin: "0px 0px 240px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [more, loading, shown, filter]);

  const chips: Array<{ id: Filter; label: string }> = [...LOOK_TAGS, { id: "saved", label: `Saved${saved.length ? ` (${saved.length})` : ""}` }];

  return (
    <div className="bg-white">
      <div className="container-nf pb-12 pt-4 md:pb-16 lg:pb-24">
        <Link href="/" className="tap inline-flex items-center gap-1 type-stm2 text-nf-ink"><ChevronLeft size={16} aria-hidden /> Home</Link>
        <header className="mt-4 lg:mt-6">
          <p className="type-label-sm text-nf-muted">The stylist’s notebook</p>
          <h1 className="type-h1 mt-2 text-nf-ink lg:type-display">Looks worth saving</h1>
          <p className="type-bl2 mt-2 text-nf-muted lg:type-bl1">Fresh ideas from our fashion editors</p>
        </header>

        <div role="group" aria-label="Filter looks" className="scrollbar-none -mx-4 mt-6 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0 lg:mt-8">
          {chips.map((c) => (
            <button key={c.id} type="button" aria-pressed={filter === c.id} onClick={() => pick(c.id)} className={cn("h-11 shrink-0 border px-4 type-stm3 transition-colors duration-200", filter === c.id ? "border-nf-ink bg-nf-ink text-white" : "border-nf-ink/20 text-nf-ink hover:border-nf-ink")}>
              {c.label}
            </button>
          ))}
        </div>

        {visible.length === 0 ? (
          <div className="mt-10 max-w-md bg-nf-warm p-6" role="status">
            <p className="type-h4 text-nf-ink">{filter === "saved" ? "No saved looks yet" : "No looks here yet"}</p>
            <p className="type-bl2 mt-1 text-nf-muted">{filter === "saved" ? "Tap Save on any look and it will wait for you here." : "Check back soon — new looks land often."}</p>
            <button type="button" onClick={() => pick("all")} className="tap link-u type-stb2 mt-4 text-nf-ink">See all looks</button>
          </div>
        ) : (
          <ul className="mt-8 grid grid-cols-1 gap-x-6 gap-y-12 md:grid-cols-2 lg:mt-12 lg:grid-cols-3 lg:gap-x-8">
            {visible.map((l, i) => (
              <li key={l.id}><LookCard look={l} index={LOOKS.indexOf(l)} onShop={setOpen} load={i < 2 ? "eager" : undefined} headingLevel={2} /></li>
            ))}
            {loading && [0, 1].map((k) => (
              <li key={`sk${k}`} aria-hidden className="hidden md:block">
                <div className="skeleton aspect-[4/5]" /><div className="skeleton mt-0 h-20" /><div className="skeleton mt-3 h-4 w-3/4" />
              </li>
            ))}
          </ul>
        )}

        <div ref={sentinel} className="h-px" aria-hidden />
        <div className="mt-8 min-h-6" role="status" aria-live="polite">
          {loading && <p className="type-bs1 text-nf-muted">Loading more looks…</p>}
          {!more && visible.length > 0 && filter !== "saved" && <p className="type-bs1 text-nf-muted">You’ve seen every look for now.</p>}
        </div>
      </div>
      <LookSheet look={open} onClose={() => setOpen(null)} />
    </div>
  );
}
