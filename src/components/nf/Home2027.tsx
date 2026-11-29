"use client";
import { LayoutGroup, MotionConfig, motion } from "framer-motion";
import { useMemo, type ComponentType } from "react";
import { composeNfHome, type NfModuleId } from "@/lib/home2027";
import { useIntent } from "@/stores/intent";
import { usePrefs } from "@/stores/ui";
import { DragCursor } from "./DragCursor";
import { FirstScroll } from "./FirstScroll";
import { StylistsNotebook } from "./Looks";
import { PlanSwitchboard } from "./Plan";
import { BrandSpotlight, LuxeDarveys, NExpress, PriceDifference, StyleGuides, TrendingStyles } from "./Modules";
import { GlobalDiscovery, NewBuyerBrands, RecentlyViewedModule, SeasonalDestination, YourCollections } from "./Modules2";

const REGISTRY: Record<NfModuleId, ComponentType> = {
  trending: TrendingStyles,
  plan: PlanSwitchboard,
  splurge: PriceDifference,
  nexpress: NExpress,
  guides: StyleGuides,
  spotlight: BrandSpotlight,
  luxe: LuxeDarveys,
  notebook: StylistsNotebook,
  seasonal: SeasonalDestination,
  global: GlobalDiscovery,
  brands: NewBuyerBrands,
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
  const { failModule, homeShuffle } = usePrefs();
  const order = useMemo(() => composeNfHome(mode, homeShuffle ?? 0).filter((id) => id !== failModule), [mode, homeShuffle, failModule]);
  return (
    <MotionConfig reducedMotion="user">
      <span data-nf-home hidden />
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
