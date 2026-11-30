"use client";
import { LayoutGroup, MotionConfig, motion } from "framer-motion";
import { useMemo, type ComponentType } from "react";
import { composeNfHome, type NfModuleId } from "@/lib/home2027";
import { useIntent } from "@/stores/intent";
import { useNfPrefs } from "@/stores/nfPrefs";
import { DragCursor } from "./DragCursor";
import { FirstScroll } from "./FirstScroll";
import { BagsTakeover, FlashSales, GenzCollection, HiddenGems, LuxeCollection, NexpressDiscovery, RevolveCollection, Sneakerland, StylistPreview, Switchboard, WaliShaadi, WinterStore } from "./Flow";
import { Activewear, BrandSpotlight, BrandWall, CollectionSpotlight, DiscoverStores, GlobalStores, InFocus, LabelsToLove, LooksForYou, MehendiLooks, NewArrivals, OccasionCards, OccasionRail, PickedAroundYou, ShopByBrands, SneakerGuide, Splurge, StylishBrands, TopCategories, TrendingStyles, WeddingLook } from "./Flow2";
import { RecentlyViewedModule, YourCollections } from "./Modules2";

export const REGISTRY: Record<NfModuleId, ComponentType> = {
  trend: TrendingStyles,
  arrivals: NewArrivals,
  categories: TopCategories,
  stylish: StylishBrands,
  spotlight: BrandSpotlight,
  brands: ShopByBrands,
  wall: BrandWall,
  splurge: Splurge,
  active: Activewear,
  lux2: CollectionSpotlight,
  stores: GlobalStores,
  discover: DiscoverStores,
  guide: SneakerGuide,
  infocus: InFocus,
  picked: PickedAroundYou,
  labels: LabelsToLove,
  looks: LooksForYou,
  occasion: OccasionRail,
  occasions: OccasionCards,
  mehendi: MehendiLooks,
  wedding: WeddingLook,
  plan: Switchboard,
  flash: FlashSales,
  nexpress: NexpressDiscovery,
  genz: GenzCollection,
  revolve: RevolveCollection,
  luxe: LuxeCollection,
  hidden: HiddenGems,
  winter: WinterStore,
  shaadi: WaliShaadi,
  bags: BagsTakeover,
  sneaker: Sneakerland,
  notebook: StylistPreview,
  recent: RecentlyViewedModule,
  collections: YourCollections,
};

/**
 * Home 2027. The first scroll is fixed; everything after it is an ordered list of independent modules — the order comes
 * from the intent engine and can be reshuffled from the Prototype panel. Reordering animates (layout) unless the user
 * prefers reduced motion.
 */
export function Home2027() {
  const { mode } = useIntent();
  const { homeShuffle } = useNfPrefs();
  const order = useMemo(() => composeNfHome(mode, homeShuffle ?? 0), [mode, homeShuffle]);
  return (
    <MotionConfig reducedMotion="user">
      <h1 className="sr-only">Nykaa Fashion — discover what to wear now</h1>
      <DragCursor />
      <FirstScroll />
      <LayoutGroup>
        {order.map((id) => {
          const Module = REGISTRY[id];
          return (
            <motion.div key={id} layout="position" transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
              <Module />
            </motion.div>
          );
        })}
      </LayoutGroup>
    </MotionConfig>
  );
}
