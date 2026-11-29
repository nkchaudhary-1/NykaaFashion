import { createStore, useStoreSelector } from "@/lib/store";
import { toast } from "@/stores/ui";

/** Saved Stylist's Picks looks. Persisted locally (simulated — no account sync). */
export const savedLooksStore = createStore<string[]>("nf.looks", []);

export function toggleLook(id: string, title: string): boolean {
  const had = savedLooksStore.get().includes(id);
  savedLooksStore.set((p) => (had ? p.filter((x) => x !== id) : [...p, id]));
  toast(had ? { title: "Removed from saved looks", description: title } : { title: "Look saved", description: title, action: { label: "View", href: "/stylists-picks?saved=1" } });
  return !had;
}
export const useIsLookSaved = (id: string) => useStoreSelector(savedLooksStore, (s) => s.includes(id));
export const useSavedLooks = () => useStoreSelector(savedLooksStore, (s) => s);
