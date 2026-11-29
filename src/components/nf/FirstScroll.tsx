"use client";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Img, SIZES } from "@/components/ui/Img";
import { Reveal } from "@/components/ui/Reveal";
import { HERO_SLIDES, LEAD_INS, OFFER_STRIP } from "@/data/nf-home";
import { usePrefersReducedMotion } from "@/hooks/useMediaQuery";
import { cn } from "@/lib/cn";
import { EditorialLink } from "./primitives";
import { useCarousel } from "./useCarousel";

const AUTOPLAY_MS = 6000;

/**
 * First scroll (PRD): hero + L2 lead-ins + a partly visible coupon strip, all inside one phone viewport.
 * The hero image height is viewport-aware (svh) so a short screen gives the lead-ins room; the caption sits BELOW the
 * photograph (text never lands on the model) and is left-aligned.
 */
export function FirstScroll() {
  return (
    <>
      <Hero />
      <LeadIns />
      <OfferStrip />
    </>
  );
}

function Hero() {
  const { ref, index, count, goTo, next, prev, onScroll, handlers, dragging } = useCarousel<HTMLDivElement>();
  const reduce = usePrefersReducedMotion();
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const playing = !paused && !hover && !reduce;
  // Parallax: the photograph drifts ~12% slower than the page while the hero scrolls away. Transform only; flat under reduced motion.
  const secRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: secRef, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "12%"]);
  // Headline reveal: the active slide's copy rises in, staggered; resting state is fully visible.
  const rise = (on: boolean) => cn("transition-[opacity,translate] duration-700 ease-editorial motion-reduce:transition-none", on ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0");
  const delay = (on: boolean, ms: number) => ({ transitionDelay: on ? `${ms}ms` : "0ms" });

  useEffect(() => {
    if (!playing || count < 2) return;
    const id = window.setInterval(() => { if (!document.hidden) next(); }, AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [playing, count, next, index]);

  return (
    <section ref={secRef} aria-roledescription="carousel" aria-label="Featured edits" className="relative bg-nf-dark" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} onFocus={() => setHover(true)} onBlur={() => setHover(false)}>
      <div ref={ref} {...handlers} onScroll={onScroll} data-drag aria-live={playing ? "off" : "polite"} className={cn("relative scrollbar-none flex overflow-x-auto select-none", dragging ? "cursor-grabbing" : "snap-x snap-mandatory lg:cursor-grab")}>
        {HERO_SLIDES.map((s, i) => (
          <article key={s.id} aria-roledescription="slide" aria-label={`${i + 1} of ${HERO_SLIDES.length}: ${s.title}`} className="w-full shrink-0 snap-start lg:grid lg:grid-cols-12">
            <Link href={s.href} tabIndex={-1} aria-hidden draggable={false} className="nf-s-hero-img relative block h-[clamp(152px,25svh,248px)] overflow-hidden md:h-[clamp(240px,34vw,360px)] lg:order-2 lg:col-span-8 lg:h-auto lg:min-h-[440px]">
              <motion.div style={{ y }} className="absolute inset-0 scale-[1.12]">
                <Img imgKey={s.img} alt="" sizes={SIZES.full} load={i === 0 ? "preload" : undefined} position={s.position} fillParent imgClassName={cn("transition-transform duration-[1600ms] ease-editorial motion-reduce:transition-none", index === i ? "scale-100" : "scale-[1.05]")} />
              </motion.div>
            </Link>
            <div className="nf-s-cap px-4 pb-6 pt-5 text-white md:px-6 lg:order-1 lg:col-span-4 lg:flex lg:flex-col lg:justify-end lg:px-8 lg:pb-12">
              <p className={cn("type-label-sm text-white/75", rise(index === i))} style={delay(index === i, 60)}>{s.eyebrow}</p>
              <h2 className={cn("mt-2 type-h2 md:type-h1 lg:type-display", rise(index === i))} style={delay(index === i, 140)}>{s.title}</h2>
              <p className={cn("nf-s-hide type-bs1 mt-1 text-white/80 md:type-bl2 lg:type-bl1 lg:mt-3", rise(index === i))} style={delay(index === i, 220)}>{s.body}</p>
              <div className={cn("mt-4 lg:mt-6", rise(index === i))} style={delay(index === i, 300)}>
                <EditorialLink href={s.href} onDark ariaLabel={`${s.cta}: ${s.title}`}>{s.cta}</EditorialLink>
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-3 flex items-center justify-end gap-3 px-4 md:px-6 lg:bottom-6 lg:px-8">
        <div className="pointer-events-auto flex items-center gap-2">
          {HERO_SLIDES.map((s, i) => (
            <button key={s.id} type="button" aria-label={`Go to slide ${i + 1}: ${s.title}`} aria-current={index === i} onClick={() => goTo(i)} className="tap relative h-0.5 w-6 overflow-hidden rounded-full bg-white/35 outline-offset-4">
              <span className={cn("absolute inset-y-0 left-0 bg-white", index === i ? (playing ? "animate-[nfbar_6s_linear_forwards]" : "w-full") : "w-0")} />
            </button>
          ))}
          <button type="button" aria-label={paused ? "Play slideshow" : "Pause slideshow"} onClick={() => setPaused((p) => !p)} className="tap ml-1 hidden size-6 items-center justify-center rounded-full border border-white/40 text-white md:inline-flex">
            {paused || reduce ? <Play size={10} fill="currentColor" /> : <Pause size={10} fill="currentColor" />}
          </button>
        </div>
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-[33.333%] right-0 hidden items-center justify-between px-4 lg:flex">
        <button type="button" aria-label="Previous slide" onClick={prev} className="pointer-events-auto inline-flex size-11 items-center justify-center rounded-full bg-white/90 text-nf-ink shadow-md transition-colors hover:bg-white"><ArrowLeft size={18} /></button>
        <button type="button" aria-label="Next slide" onClick={next} className="pointer-events-auto inline-flex size-11 items-center justify-center rounded-full bg-white/90 text-nf-ink shadow-md transition-colors hover:bg-white"><ArrowRight size={18} /></button>
      </div>
    </section>
  );
}

function LeadIns() {
  return (
    <section aria-labelledby="nf-leadins-title" data-module="lead-ins" className="nf-s-lead-pad bg-white pb-6 pt-6 md:pb-10 md:pt-10 lg:pb-12 lg:pt-12">
      <Reveal>
        <div className="container-nf">
          <h2 id="nf-leadins-title" className="type-h3 text-nf-ink md:type-h2 lg:type-h1">{LEAD_INS.title}</h2>
          <p className="nf-s-hide type-bs1 mt-1 text-nf-muted md:type-bl2">{LEAD_INS.subtitle}</p>
          <ul className="mt-4 grid grid-cols-3 gap-2 md:mt-6 md:gap-4 lg:mt-8 lg:gap-6">
            {LEAD_INS.items.map((c, i) => (
              <li key={c.label}>
                <Link href={c.href} className="group block outline-offset-4">
                  <div className="nf-s-tile relative aspect-[3/4] overflow-hidden md:aspect-[4/3] md:bg-nf-warm lg:aspect-[16/9]">
                    <Img imgKey={c.img} alt={c.alt} sizes="(min-width:1024px) 420px, (min-width:768px) 33vw, 32vw" cover={false} load={i < 3 ? "eager" : undefined} fillParent imgClassName="object-contain object-bottom md:pt-[6%] transition-transform duration-500 ease-editorial group-hover:scale-[1.04] group-active:scale-[0.98]" />
                  </div>
                  <p className="type-stm3 mt-2 text-nf-ink md:type-stm2">{c.label}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Reveal>
    </section>
  );
}

/** Partially visible on first scroll by construction: it is simply the next block after the lead-ins. One message, one action. */
function OfferStrip() {
  return (
    <div className="bg-white pb-6 md:pb-8">
      <div className="container-nf">
        <Link href={OFFER_STRIP.href} className="group flex items-center justify-between gap-4 bg-nf-offer px-4 py-3 text-nf-offer-ink transition-colors duration-300 hover:bg-[#efdedd] active:scale-[0.995] md:py-4">
          <span>
            <span className="type-label-sm block">{OFFER_STRIP.eyebrow}</span>
            <span className="type-stm2 mt-1 block">{OFFER_STRIP.cta}</span>
          </span>
          <span aria-hidden className="inline-flex size-8 items-center justify-center rounded-full border border-current/30 transition-transform duration-300 group-hover:translate-x-0.5">
            <ArrowRight size={14} />
          </span>
        </Link>
      </div>
    </div>
  );
}
