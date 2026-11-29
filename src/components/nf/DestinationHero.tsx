import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Img, SIZES } from "@/components/ui/Img";
import type { ReactNode } from "react";

/** Shared hero for destination pages (seasonal, global, NExpress): image beside the title on desktop, stacked on phones.
 *  Same rules as the home modules — left-aligned, caption never over the model. */
export function DestinationHero({ eyebrow, title, lede, img, position, alt, crumbs, tone = "bg-nf-blush", children }: { tone?: string; eyebrow: string; title: string; lede: string; img: string; position: string; alt: string; crumbs: Array<{ name: string; href?: string }>; children?: ReactNode }) {
  return (
    <header className={tone}>
      <div className="container-nf pb-8 pt-4 md:pb-12 lg:pb-16">
        <Breadcrumbs items={[{ name: "Home", href: "/" }, ...crumbs]} className="mb-5 lg:mb-8" />
        <div className="lg:grid lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="relative aspect-[4/3] overflow-hidden md:aspect-[16/9] lg:col-span-7 lg:order-2">
            <Img imgKey={img} alt={alt} sizes={SIZES.half} position={position} load="preload" fillParent />
          </div>
          <div className="mt-5 lg:order-1 lg:col-span-5 lg:mt-0">
            <p className="type-label-sm text-nf-muted">{eyebrow}</p>
            <h1 className="type-h1 mt-2 text-nf-ink lg:type-display">{title}</h1>
            <p className="type-bl2 mt-3 max-w-[52ch] text-nf-muted lg:type-bl1">{lede}</p>
            {children}
          </div>
        </div>
      </div>
    </header>
  );
}
