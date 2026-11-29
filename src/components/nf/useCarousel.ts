"use client";
import { useCallback, useEffect, useRef, useState, type PointerEvent as RPointerEvent } from "react";
import { prefersReducedMotion } from "@/lib/a11y";

/**
 * Scroll-snap carousel logic shared by the hero, brand spotlight and the stylist's notebook.
 * - native scrolling + snap (touch swipe, trackpad, keyboard via focusable scroller) — no JS needed to move
 * - mouse drag-to-scroll on desktop (pointer events; touch is left to the browser)
 * - `index` = the slide whose left edge is nearest the viewport edge; `goTo/next/prev` scroll programmatically
 * - a drag longer than 6px swallows the click that follows it, so a drag never opens a link
 */
export function useCarousel<T extends HTMLElement = HTMLUListElement>() {
  const ref = useRef<T>(null);
  const [index, setIndex] = useState(0);
  const [count, setCount] = useState(0);
  const [atEnd, setAtEnd] = useState(false);
  const [dragging, setDragging] = useState(false);
  const drag = useRef({ down: false, moved: 0, x: 0, left: 0 });
  const raf = useRef(0);

  const measure = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const kids = Array.from(el.children) as HTMLElement[];
    setCount(kids.length);
    const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2;
    setAtEnd(end);
    if (end && el.scrollLeft > 0) return setIndex(kids.length - 1);
    const sp = parseFloat(getComputedStyle(el).scrollPaddingLeft) || 0; // snap edge = scroll-padding, not the raw scrollport edge
    let best = 0, bestD = Infinity;
    kids.forEach((k, i) => {
      const d = Math.abs(k.offsetLeft - sp - el.scrollLeft);
      if (d < bestD) { bestD = d; best = i; }
    });
    setIndex(best);
  }, []);

  const onScroll = useCallback(() => {
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(measure);
  }, [measure]);

  useEffect(() => {
    measure();
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => { ro.disconnect(); cancelAnimationFrame(raf.current); };
  }, [measure]);

  const goTo = useCallback((i: number) => {
    const el = ref.current;
    if (!el) return;
    const kids = Array.from(el.children) as HTMLElement[];
    const k = kids[Math.max(0, Math.min(kids.length - 1, i))];
    if (k) el.scrollTo({ left: k.offsetLeft - (parseFloat(getComputedStyle(el).scrollPaddingLeft) || 0), behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }, []);
  const next = useCallback(() => goTo(index + 1 >= count ? 0 : index + 1), [goTo, index, count]);
  const prev = useCallback(() => goTo(index - 1 < 0 ? count - 1 : index - 1), [goTo, index, count]);

  const handlers = {
    onPointerDown: (e: RPointerEvent<T>) => {
      if (e.pointerType !== "mouse" || e.button !== 0 || !ref.current) return;
      drag.current = { down: true, moved: 0, x: e.clientX, left: ref.current.scrollLeft };
    },
    onPointerMove: (e: RPointerEvent<T>) => {
      const d = drag.current;
      if (!d.down || !ref.current) return;
      const dx = e.clientX - d.x;
      d.moved = Math.max(d.moved, Math.abs(dx));
      if (d.moved > 6) {
        if (!dragging) setDragging(true);
        ref.current.scrollLeft = d.left - dx;
      }
    },
    onPointerUp: () => {
      const wasDrag = drag.current.moved > 6;
      drag.current.down = false;
      if (wasDrag) {
        setDragging(false);
        // let scroll-snap settle on the nearest slide
        requestAnimationFrame(() => goTo(index));
        requestAnimationFrame(measure);
      }
    },
    onPointerLeave: () => { if (drag.current.down) handlers.onPointerUp(); },
    onClickCapture: (e: React.MouseEvent) => {
      if (drag.current.moved > 6) { e.preventDefault(); e.stopPropagation(); drag.current.moved = 0; }
    },
  };

  return { ref, index, count, atEnd, dragging, goTo, next, prev, onScroll, handlers };
}
