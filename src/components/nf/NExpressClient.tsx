"use client";
import { Check, Loader2, X } from "lucide-react";
import { useMemo, useState } from "react";
import { ProductListing } from "@/components/plp/ProductListing";
import { SimulatedTag } from "@/components/ui/Simulated";
import { products } from "@/data/catalog";
import { NEXPRESS_PINCODES } from "@/data/nf-home";
import { createStore, useStore } from "@/lib/store";
import { track } from "@/lib/track";
import { DestinationHero } from "./DestinationHero";

/** last checked pincode — session-persisted, hydration-safe (same store pattern as the rest of the app) */
const pinStore = createStore<string>("nf.pin", "", { persist: "session" });
const served = (pin: string) => NEXPRESS_PINCODES.served.includes(pin[0]);
type Status = "idle" | "invalid" | "checking";

/** Simulated eligibility: a stable third of the catalogue is dispatched from nearby hubs. Real eligibility = SKU × pincode lookup. */
const eligible = (id: string) => [...id].reduce((n, c) => n + c.charCodeAt(0), 0) % 3 !== 0;

export function NExpressClient() {
  const saved = useStore(pinStore);
  const [typed, setTyped] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const pool = useMemo(() => products.filter((p) => !p.soldOut && eligible(p.id)), []);
  const pin = typed ?? saved;
  const result = saved && pin === saved && status === "idle" ? { pin: saved, ok: served(saved) } : null;

  const check = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(pin)) return setStatus("invalid");
    setStatus("checking");
    window.setTimeout(() => {
      pinStore.set(pin);
      setTyped(null);
      setStatus("idle");
      track("nexpress_check", { served: served(pin) });
    }, 650);
  };

  return (
    <>
      <DestinationHero tone="bg-nf-sage" eyebrow="NExpress" title="Good style, sooner." lede="Explore styles with faster delivery. Availability depends on where you are — check your pincode to see what reaches you first." img="nf/nexpress-hero" position="50% 50%" alt="A hand passing a wrapped parcel through a terracotta doorway" crumbs={[{ name: "NExpress" }]}>
        <form onSubmit={check} noValidate className="mt-6 max-w-md" aria-label="Check delivery by pincode">
          <label htmlFor="nx-pin" className="type-stb3 text-nf-exp-ink">Delivery pincode</label>
          <div className="mt-2 flex gap-2">
            <input id="nx-pin" inputMode="numeric" autoComplete="postal-code" maxLength={6} value={pin} onChange={(e) => { setTyped(e.target.value.replace(/\D/g, "")); if (status !== "checking") setStatus("idle"); }} aria-invalid={status === "invalid"} aria-describedby="nx-msg" placeholder="e.g. 110001" className="h-12 min-w-0 flex-1 border border-nf-exp/30 bg-white px-4 type-bl2 text-nf-ink outline-offset-2 placeholder:text-nf-muted focus:border-nf-exp" />
            <button type="submit" disabled={status === "checking"} className="inline-flex h-12 min-w-24 items-center justify-center bg-nf-exp px-5 text-white transition-colors hover:bg-[#0f2c20] disabled:opacity-70 active:scale-[0.98]">
              {status === "checking" ? <Loader2 size={16} className="animate-spin" aria-label="Checking" /> : <span className="type-label-sm">Check</span>}
            </button>
          </div>
          <div id="nx-msg" role="status" aria-live="polite" className="mt-3 min-h-6">
            {status === "invalid" && <p className="type-bs1 text-danger">Enter a 6-digit pincode.</p>}
            {result?.ok && <p className="type-stm3 flex items-center gap-1.5 text-nf-exp"><Check size={14} aria-hidden /> NExpress reaches {result.pin}. Eligible styles are below.</p>}
            {result && !result.ok && <p className="type-stm3 flex items-center gap-1.5 text-nf-offer-ink"><X size={14} aria-hidden /> NExpress isn’t available at {result.pin} yet — standard delivery applies.</p>}
            {status === "idle" && !result && <p className="type-bs1 text-nf-exp-sub">Try {NEXPRESS_PINCODES.sample.slice(0, 3).join(", ")}, or 795001 for a pincode we don’t reach yet.</p>}
          </div>
          <SimulatedTag note="Eligibility, delivery speed and the pincode list are simulated. Real availability is a SKU × pincode lookup." className="mt-1" />
        </form>
      </DestinationHero>
      <div className="pt-8 lg:pt-12">
        <ProductListing pool={pool} scopeKey="nexpress" source="nexpress" />
      </div>
    </>
  );
}
