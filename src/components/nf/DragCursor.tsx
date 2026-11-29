"use client";
import { useEffect, useRef } from "react";

/**
 * Desktop-only "Drag" affordance: a small pill that trails the pointer over any `[data-drag]` carousel (hero, brand
 * placements, notebook, plan rail). Mouse-only (fine pointer + hover), hidden over buttons/`[data-no-drag]`, one fixed
 * element updated from a single listener — no per-carousel cost and nothing on touch devices.
 */
export function DragCursor() {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const node = el.current;
    if (!node) return;
    let raf = 0, x = 0, y = 0, show = false, down = false;
    const paint = () => {
      raf = 0;
      node.style.transform = `translate3d(${x + 18}px, ${y + 18}px, 0) scale(${down ? 0.86 : 1})`;
      node.style.opacity = show ? "1" : "0";
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(paint); };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const t = e.target as Element | null;
      show = !!t?.closest?.("[data-drag]") && !t.closest("button, [data-no-drag]");
      x = e.clientX; y = e.clientY; down = (e.buttons & 1) === 1;
      queue();
    };
    const leave = () => { show = false; queue(); };
    document.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    window.addEventListener("blur", leave);
    return () => { document.removeEventListener("pointermove", move); document.removeEventListener("pointerleave", leave); window.removeEventListener("blur", leave); cancelAnimationFrame(raf); };
  }, []);
  return (
    <div ref={el} aria-hidden data-drag-cursor className="pointer-events-none fixed left-0 top-0 z-[60] flex h-8 items-center gap-1 rounded-full bg-white/95 px-3 text-nf-ink opacity-0 shadow-md transition-[opacity] duration-200 type-label-sm">
      <span aria-hidden>←</span> Drag <span aria-hidden>→</span>
    </div>
  );
}
