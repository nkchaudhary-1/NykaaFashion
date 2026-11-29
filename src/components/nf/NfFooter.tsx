"use client";
import Link from "next/link";
import { nfPrefsStore, setNfShuffle, useNfPrefs } from "@/stores/nfPrefs";

const COLS = [
  { title: "Shop", links: [["/c/women", "Women"], ["/c/men", "Men"], ["/c/kids", "Kids"], ["/c/home", "Home"], ["/edits/new-in", "New in"], ["/offers", "Offers"]] },
  { title: "Discover", links: [["/stylists-picks", "The Stylist’s Notebook"], ["/seasonal/winter-edit", "Winter edit"], ["/seasonal/party-store", "Party Store"], ["/seasonal/nykaa-wali-shaadi", "Nykaa Wali Shaadi"], ["/nexpress", "NExpress"], ["/brands", "All brands"]] },
  { title: "Help", links: [["/help", "Help centre"], ["/info/shipping", "Shipping & delivery"], ["/info/returns", "Returns & refunds"], ["/account/orders", "Track an order"], ["/account", "Account"]] },
] as const;

export function NfFooter() {
  const { homeShuffle } = useNfPrefs();
  return (
    <footer className="bg-nf-dark text-white">
      <div className="container-nf py-12 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_3fr] lg:gap-16">
          <div>
            <p className="inline-flex items-baseline gap-2">
              <span className="text-[19px] font-semibold uppercase leading-none tracking-[0.02em]">Nykaa</span>
              <span className="type-label-sm tracking-[0.28em] text-white/70">Fashion</span>
            </p>
            <p className="type-bl2 mt-4 max-w-[34ch] text-white/70">Fashion for every occasion — trending styles, brands worth knowing and delivery that gets there sooner.</p>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3">
            {COLS.map((c) => (
              <div key={c.title}>
                <h2 className="type-label-sm text-white/60">{c.title}</h2>
                <ul className="mt-3 space-y-1">
                  {c.links.map(([href, label]) => (
                    <li key={href}><Link href={href} className="tap inline-block py-1 type-bl2 text-white/90 transition-colors hover:text-white">{label}</Link></li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="mt-12 flex flex-col gap-4 border-t border-white/15 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="type-bs1 max-w-[62ch] text-white/60">Design prototype — products, labels and prices are fictional; checkout, payments, delivery eligibility and personalisation are simulated.</p>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => setNfShuffle((nfPrefsStore.get().homeShuffle ?? 0) + 1)} className="tap inline-flex h-11 items-center border border-white/30 px-4 type-label-sm text-white transition-colors hover:border-white">Shuffle home modules</button>
            {!!homeShuffle && <button type="button" onClick={() => setNfShuffle(0)} className="tap link-u type-stb3 text-white">Back to intent order</button>}
          </div>
        </div>
      </div>
    </footer>
  );
}
