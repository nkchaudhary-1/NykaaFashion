import { createStore, useStore } from "@/lib/store";

/** Home 2027 prototype preference: 0 = intent order, n = seeded shuffle of the home modules. */
export const nfPrefsStore = createStore<{ homeShuffle: number }>("nf.home", { homeShuffle: 0 });
export const useNfPrefs = () => useStore(nfPrefsStore);
export const setNfShuffle = (n: number) => nfPrefsStore.set({ homeShuffle: n });
