import type { Metadata } from "next";
import { Suspense } from "react";
import { NExpressClient } from "@/components/nf/NExpressClient";
import { ListingPageSkeleton } from "@/components/ui/PageSkeletons";

export const metadata: Metadata = { title: "NExpress", description: "Styles with faster delivery. Availability depends on your location." };

export default function NExpressPage() {
  return (
    <Suspense fallback={<ListingPageSkeleton />}>
      <NExpressClient />
    </Suspense>
  );
}
