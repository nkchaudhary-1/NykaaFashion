import { PHOTOGRAPHED_IDS } from "@/data/nf-home";
import type { Product } from "@/data/types";

const photographed = new Set(PHOTOGRAPHED_IDS);
/** Image key for a product on the new home: real photography where it exists (first colourway), otherwise the catalogue image. */
export function nfImage(p: Product, shot: "front" | "alt" = "front", variant = 0): string {
  if (variant === 0 && photographed.has(p.id)) return `nf/p/${p.id}-${shot}`;
  const v = p.variants[Math.min(variant, p.variants.length - 1)];
  return v.images[shot === "alt" ? Math.min(1, v.images.length - 1) : 0];
}
export const hasPhoto = (id: string) => photographed.has(id);
