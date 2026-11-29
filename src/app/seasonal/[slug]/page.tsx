import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";
import { DestinationHero } from "@/components/nf/DestinationHero";
import { ProductListing } from "@/components/plp/ProductListing";
import { GridSkeleton } from "@/components/ui/Skeleton";
import { ListingPageSkeleton } from "@/components/ui/PageSkeletons";
import { SEASONS, SEASON_ORDER, type Season } from "@/data/nf-home";
import { productsInCategory } from "@/data/queries";
import type { Product } from "@/data/types";

const SLUGS: Record<string, Season> = { "winter-edit": SEASONS.winter, "party-store": SEASONS.party, "nykaa-wali-shaadi": SEASONS.shaadi };

export function generateStaticParams() {
  return Object.keys(SLUGS).map((slug) => ({ slug }));
}
export async function generateMetadata({ params }: PageProps<"/seasonal/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const s = SLUGS[slug];
  return s ? { title: s.chip, description: s.page.lede } : {};
}

export default function SeasonalPage(props: PageProps<"/seasonal/[slug]">) {
  return (
    <Suspense fallback={<ListingPageSkeleton />}>
      <SeasonalContent params={props.params} />
    </Suspense>
  );
}

async function SeasonalContent({ params }: Pick<PageProps<"/seasonal/[slug]">, "params">) {
  const { slug } = await params;
  const s = SLUGS[slug];
  if (!s) notFound();
  const seen = new Set<string>();
  const pool: Product[] = s.page.categories.flatMap((c) => productsInCategory(c)).filter((p) => (seen.has(p.id) ? false : (seen.add(p.id), true)));
  return (
    <>
      <DestinationHero eyebrow={s.eyebrow} title={s.title} lede={s.page.lede} img={s.img} position={s.position} alt={s.alt} crumbs={[{ name: s.chip }]}>
        <ul className="mt-6 flex flex-wrap gap-2" aria-label="Browse by category">
          {s.entries.map((e) => (
            <li key={e.label}><Link href={e.href} className="inline-flex h-11 items-center bg-white px-4 type-stm3 text-nf-ink transition-colors hover:bg-nf-ink hover:text-white">{e.label}</Link></li>
          ))}
        </ul>
        <nav aria-label="Other seasonal destinations" className="mt-5 flex flex-wrap gap-x-5 gap-y-1">
          {SEASON_ORDER.filter((id) => id !== s.id).map((id) => (
            <Link key={id} href={`/seasonal/${id === "winter" ? "winter-edit" : id === "party" ? "party-store" : "nykaa-wali-shaadi"}`} className="tap link-u type-stb3 text-nf-ink">{SEASONS[id].chip}</Link>
          ))}
        </nav>
      </DestinationHero>
      <div className="pt-8 lg:pt-12">
        <Suspense fallback={<div className="container-x"><GridSkeleton count={8} /></div>}>
          <ProductListing pool={pool} scopeKey={`season:${s.id}`} source={`season:${s.id}`} />
        </Suspense>
      </div>
    </>
  );
}
