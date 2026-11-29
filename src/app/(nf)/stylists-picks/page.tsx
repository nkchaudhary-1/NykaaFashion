import type { Metadata } from "next";
import { Suspense } from "react";
import { FeedClient } from "@/components/nf/FeedClient";
import { ListingPageSkeleton } from "@/components/ui/PageSkeletons";

export const metadata: Metadata = { title: "The Stylist’s Notebook", description: "Looks worth saving — fresh ideas from our fashion editors. Shop the look, or save it for later." };

export default function StylistsPicksPage() {
  return (
    <Suspense fallback={<ListingPageSkeleton />}>
      <FeedClient />
    </Suspense>
  );
}
