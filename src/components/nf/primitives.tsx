import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { cn } from "@/lib/cn";

/**
 * PRD guardrails live here so no widget can break them:
 *  - every module is a self-contained <ModuleSection>: identical top/bottom padding, one of eight LIGHT surfaces,
 *    so any order after the first scroll keeps its rhythm (no dark full-bleed cards sandwiched between white ones);
 *  - headings and slugs are always left-aligned;
 *  - ↗ (EditorialLink) is for editorial entries; utility widgets use a text CTA (TextCta, "View all").
 */
export const TONES = { white: "bg-white", warm: "bg-nf-warm", linen: "bg-nf-linen", sage: "bg-nf-sage", blush: "bg-nf-blush", pink: "bg-nf-pink", lilac: "bg-nf-lilac", sky: "bg-nf-sky" } as const;
export type Tone = keyof typeof TONES;

export function ModuleSection({ id, tone = "white", eyebrow, title, subtitle, action, children, bleed = false, hideTitle = false, className }: { id: string; tone?: Tone; /** small uppercase line above the title */ eyebrow?: string; title: string; subtitle?: string; action?: ReactNode; children: ReactNode; /** creative runs edge to edge; the header stays in the gutter */ bleed?: boolean; /** the creative carries its own visible headline — keep the h2 for screen readers */ hideTitle?: boolean; className?: string }) {
  const hid = `nf-${id}-title`;
  return (
    <section aria-labelledby={hid} data-module={id} className={cn(TONES[tone], "border-t border-black/[0.04] py-8 md:py-12 lg:py-16", className)}>
      <Reveal>
        <div className="container-nf">
          <header className={cn("flex items-end justify-between gap-4", hideTitle ? "sr-only" : "mb-5 md:mb-6 lg:mb-8")}>
            <div className="min-w-0">
              {eyebrow && <p className="type-label-sm mb-2 text-nf-accent">{eyebrow}</p>}
              <h2 id={hid} className="type-h2 text-nf-ink lg:type-h1">{title}</h2>
              {subtitle && <p className="type-bl2 mt-1 text-nf-muted lg:type-bl1">{subtitle}</p>}
            </div>
            {action && <div className="shrink-0 pb-0.5">{action}</div>}
          </header>
          {!bleed && children}
        </div>
        {bleed && children}
      </Reveal>
    </section>
  );
}

/** Editorial entry: label + ↗. 44px hit area on touch via `tap`. */
export function EditorialLink({ href, children, className, onDark = false, ariaLabel }: { href: string; children: ReactNode; className?: string; onDark?: boolean; ariaLabel?: string }) {
  return (
    <Link href={href} aria-label={ariaLabel} className={cn("tap group/link inline-flex items-center gap-1 type-label-sm transition-opacity hover:opacity-75", onDark ? "text-white" : "text-nf-ink", className)}>
      <span>{children}</span>
      <ArrowUpRight aria-hidden size={12} strokeWidth={2} className="transition-transform duration-300 ease-editorial group-hover/link:-translate-y-px group-hover/link:translate-x-px" />
    </Link>
  );
}

/** Utility widgets (Recently viewed, Your collections): a plain text CTA — never the editorial arrow. */
export function TextCta({ href, children = "View all", className }: { href: string; children?: ReactNode; className?: string }) {
  return (
    <Link href={href} className={cn("tap link-u type-stb2 text-nf-ink", className)}>
      {children}
    </Link>
  );
}

/** Solid caption bar that sits BELOW a creative — replaces floating white sticker tags. */
export function CaptionBar({ eyebrow, title, className }: { eyebrow?: string; title: string; className?: string }) {
  return (
    <div className={cn("bg-nf-dark px-4 py-4 text-white", className)}>
      {eyebrow && <p className="type-label-sm text-white/75">{eyebrow}</p>}
      <p className="type-h3 mt-1">{title}</p>
    </div>
  );
}

/** Gradient scrim pinned to the bottom of an image, sized to its text — for labels that must sit on the photograph. */
export function Scrim({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/40 to-transparent px-3 pb-3 pt-12 text-white", className)}>{children}</div>;
}

/** Standard crop ratios (docs/HOME_2027.md). One place, so every widget crops the same way. */
export const RATIO = { portrait: "3/4", tile: "4/5", cutout: "3/4", banner: "15/7", heroM: "4/3", heroD: "21/9", square: "1/1", wide: "16/9" } as const;
