"use client";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, RefreshCw, WifiOff } from "lucide-react";
import { useId, useRef, useState } from "react";
import { ProductCard } from "@/components/product/ProductCard";
import { SIZES } from "@/components/ui/Img";
import { productById } from "@/data/catalog";
import { PLAN } from "@/data/nf-home";
import { cn } from "@/lib/cn";
import { useMockQuery } from "@/lib/mockApi";
import { track } from "@/lib/track";
import { EditorialLink, ModuleSection } from "./primitives";
import { useCarousel } from "./useCarousel";

/**
 * "What's the plan?" — an occasion switchboard. Pick a plan, get a rail of pieces for it (Figma Widgets · Personalisation / Tabbed rail).
 * Loading and failure are real states: with the Prototype panel's slow network the rail dims while it updates;
 * with "Fail the next request" it shows an inline, left-aligned error with a working retry.
 */
export function PlanSwitchboard() {
  const [id, setId] = useState(PLAN.tabs[0].id);
  const base = useId();
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const tab = PLAN.tabs.find((t) => t.id === id) ?? PLAN.tabs[0];
  const q = useMockQuery(`plan:${id}`, () => tab.productIds.map((p) => productById[p]).filter(Boolean), 140);
  const { ref, onScroll, handlers, dragging, next, prev, index, count } = useCarousel<HTMLUListElement>();

  const pick = (nextId: string, focus = false) => {
    setId(nextId);
    track("home_module_click", { module: "plan", tab: nextId });
    if (focus) tabs.current[PLAN.tabs.findIndex((t) => t.id === nextId)]?.focus();
  };
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : e.key === "Home" ? -99 : e.key === "End" ? 99 : 0;
    if (!d) return;
    e.preventDefault();
    const n = PLAN.tabs.length;
    pick(PLAN.tabs[Math.abs(d) === 99 ? (d < 0 ? 0 : n - 1) : (i + d + n) % n].id, true);
  };

  const items = q.data ?? [];
  const busy = q.status === "loading" || q.reloading;
  const itemClass = "w-[46%] shrink-0 snap-start sm:w-[30%] md:w-[24%] lg:w-[calc((100%-4.5rem)/4)] xl:w-[calc((100%-6rem)/5)]";

  return (
    <ModuleSection
      id="plan"
      title={PLAN.title}
      subtitle={PLAN.subtitle}
      action={
        <div className="flex items-center gap-4">
          <div className="hidden items-center gap-2 lg:flex">
            <button type="button" aria-label="Previous pieces" onClick={prev} disabled={index === 0} className="inline-flex size-10 items-center justify-center rounded-full border border-nf-ink/20 text-nf-ink transition-colors hover:border-nf-ink disabled:opacity-30"><ArrowLeft size={16} /></button>
            <button type="button" aria-label="Next pieces" onClick={next} disabled={index >= count - 1} className="inline-flex size-10 items-center justify-center rounded-full border border-nf-ink/20 text-nf-ink transition-colors hover:border-nf-ink disabled:opacity-30"><ArrowRight size={16} /></button>
          </div>
          <EditorialLink href={tab.shop.href}>{tab.shop.label}</EditorialLink>
        </div>
      }
    >
      <LayoutGroup id="nf-plan">
        <div role="tablist" aria-label="Choose your plan" className="scrollbar-none -mx-4 flex gap-6 overflow-x-auto border-b border-nf-hair px-4 md:mx-0 md:gap-8 md:px-0">
          {PLAN.tabs.map((t, i) => {
            const on = t.id === id;
            return (
              <button key={t.id} ref={(el) => { tabs.current[i] = el; }} id={`${base}-t-${t.id}`} role="tab" aria-selected={on} aria-controls={`${base}-p`} tabIndex={on ? 0 : -1} onClick={() => pick(t.id)} onKeyDown={(e) => onKey(e, i)} className={cn("relative h-12 shrink-0 type-h4 transition-colors duration-200", on ? "text-nf-ink" : "text-nf-muted hover:text-nf-ink")}>
                {t.label}
                {on && <motion.span layoutId="nf-plan-underline" aria-hidden className="absolute inset-x-0 -bottom-px h-0.5 bg-nf-ink" transition={{ type: "spring", stiffness: 520, damping: 42 }} />}
              </button>
            );
          })}
        </div>
      </LayoutGroup>

      <div id={`${base}-p`} role="tabpanel" aria-labelledby={`${base}-t-${id}`} aria-busy={busy} className="pt-4 md:pt-6">
        <p className="type-stm2 text-nf-muted">{tab.blurb}</p>

        {q.status === "error" ? (
          <div role="alert" className="mt-5 flex flex-col items-start gap-3 bg-nf-warm p-5 md:p-6">
            <WifiOff aria-hidden size={20} strokeWidth={1.5} className="text-nf-muted" />
            <div>
              <p className="type-h4 text-nf-ink">We couldn’t load these pieces</p>
              <p className="type-bl2 mt-1 max-w-[52ch] text-nf-muted">The connection dropped before the plan arrived. Your tab is still selected — try again.</p>
            </div>
            <button type="button" onClick={q.retry} className="tap inline-flex h-11 items-center gap-2 border border-nf-ink px-5 type-label-sm text-nf-ink transition-colors hover:bg-nf-ink hover:text-white"><RefreshCw size={14} aria-hidden /> Try again</button>
          </div>
        ) : q.status === "loading" && !items.length ? (
          <ul aria-hidden className="-mx-4 mt-5 flex gap-3 overflow-hidden px-4 md:mx-0 md:gap-4 md:px-0">
            {[0, 1, 2, 3, 4].map((k) => (
              <li key={k} className={cn(itemClass, "!snap-none")}>
                <div className="skeleton aspect-[4/5]" /><div className="skeleton mt-3 h-3 w-1/2" /><div className="skeleton mt-2 h-4 w-4/5" /><div className="skeleton mt-2 h-4 w-1/3" />
              </li>
            ))}
          </ul>
        ) : (
          <AnimatePresence mode="wait" initial={false}>
            <motion.ul
              key={id}
              ref={ref}
              {...handlers}
              onScroll={onScroll}
              data-drag
              aria-label={`${tab.label}: pieces`}
              tabIndex={0}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: busy ? 0.55 : 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className={cn("relative scrollbar-none -mx-4 mt-5 flex gap-3 overflow-x-auto px-4 scroll-px-4 md:scroll-px-6 lg:scroll-px-8 pb-1 outline-offset-[-2px] select-none md:-mx-6 md:gap-4 md:px-6 lg:-mx-8 lg:gap-6 lg:px-8", dragging ? "cursor-grabbing" : "snap-x snap-mandatory lg:cursor-grab")}
            >
              {items.map((p, i) => (
                <li key={p.id} className={itemClass}>
                  <ProductCard product={p} source={`plan:${id}`} sizes={SIZES.rail} load={i < 2 ? "eager" : undefined} />
                </li>
              ))}
            </motion.ul>
          </AnimatePresence>
        )}
        <p className="sr-only" role="status" aria-live="polite">{busy ? "Updating pieces" : `${items.length} pieces for ${tab.label}`}</p>
      </div>
    </ModuleSection>
  );
}
