import nfMeta from "@/data/generated/nf-meta.json";
import { imgAvg, imgBlur, imgSize } from "@/lib/img";

// Image metadata for the Home 2027 experience (public/img/nf/**). Keys that are not `nf/…` fall through to the legacy
// catalogue's metadata, so products without new photography still render with their original image.
interface Meta { w: number; h: number; avg: string; blur?: string }
const meta = nfMeta as Record<string, Meta>;
const own = (k: string) => k.startsWith("nf/");
export const nfSrc = (k: string) => `/img/${k}.webp`;
export const nfAvg = (k: string) => (own(k) ? (meta[k]?.avg ?? "#e9e1d6") : imgAvg(k));
export const nfBlur = (k: string) => (own(k) ? meta[k]?.blur : imgBlur(k));
export const nfSize = (k: string): [number, number] => (own(k) && meta[k] ? [meta[k].w, meta[k].h] : imgSize(k));
