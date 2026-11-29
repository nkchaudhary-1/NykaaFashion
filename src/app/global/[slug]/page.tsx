import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DestinationHero } from "@/components/nf/DestinationHero";
import { ProductListing } from "@/components/plp/ProductListing";
import { GridSkeleton } from "@/components/ui/Skeleton";
import { ListingPageSkeleton } from "@/components/ui/PageSkeletons";
import { COLLECTIONS } from "@/data/nf-home";
import { labelById } from "@/data/labels";
import { products } from "@/data/catalog";

export function generateStaticParams() {
  return Object.keys(COLLECTIONS).map((slug) => ({ slug }));
}
export async function generateMetadata({ params }: PageProps<"/global/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const c = COLLECTIONS[slug];
  return c ? { title: c.eyebrow, description: c.lede } : {};
}

export default function GlobalPage(props: PageProps<"/global/[slug]">) {
  return (
    <Suspense fallback={<ListingPageSkeleton />}>
      <GlobalContent params={props.params} />
    </Suspense>
  );
}

async function GlobalContent({ params }: Pick<PageProps<"/global/[slug]">, "params">) {
  const { slug } = await params;
  const c = COLLECTIONS[slug];
  if (!c) notFound();
  const pool = products.filter((p) => {
    const f = labelById[p.labelId].flags;
    const flagOk = !c.flags || c.flags.some((x) => f[x]);
    const catOk = !c.categories || c.categories.some((cat) => p.categoryPath.join("/").startsWith(cat));
    return flagOk && catOk;
  });
  return (
    <>
      <DestinationHero eyebrow={c.eyebrow} title={c.title} lede={c.lede} img={c.img} position={c.position} alt={c.alt} crumbs={[{ name: c.eyebrow }]} />
      <div className="pt-8 lg:pt-12">
        <Suspense fallback={<div className="container-x"><GridSkeleton count={8} /></div>}>
          <ProductListing pool={pool} scopeKey={`global:${c.slug}`} source={`global:${c.slug}`} />
        </Suspense>
      </div>
    </>
  );
}
