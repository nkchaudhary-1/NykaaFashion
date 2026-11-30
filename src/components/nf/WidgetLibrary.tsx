"use client";
import Link from "next/link";
import { NF_FRAMES } from "@/data/nf-frames";
import { NF_MODULES, type NfModuleId } from "@/lib/home2027";
import { REGISTRY } from "./Home2027";
import { LooksForYou } from "./Flow2";

/**
 * Widget library: every frame on the Figma Widgets page (page 0:1) mapped to the component built from it, then each component once,
 * in the order the home uses. It exists so the "use all of them" rule is checkable on one page; the home itself shows the same
 * modules in intent order.
 */
const SECTIONS: Record<string, string> = { "01": "01 · Redesigned widgets", "02": "02 · Original explorations", "03": "03 · Homepage concepts", "04": "04 · Ordered flow" };
const HOW: Record<string, string> = { built: "Built", variant: "State of", same: "Same widget as" };
const name = (id: string) => NF_MODULES.find((m) => m.id === id)?.name ?? (id === "looks-stack" ? "Looks for you · Full-image concept" : id);

export function WidgetLibrary() {
  const ids = NF_MODULES.map((m) => m.id);
  return (
    <div>
      <section className="bg-white py-10 md:py-14">
        <div className="container-nf">
          <p className="type-label-sm mb-2 text-nf-accent">Figma NFHP26 · Widgets page</p>
          <h1 className="type-title text-nf-ink">Widget library</h1>
          <p className="type-bl2 mt-2 max-w-[60ch] text-nf-muted">{NF_FRAMES.length} frames on the page, {ids.length} components. The first table says what each frame became; below it every component is shown once.</p>
          {(["04", "01", "03", "02"] as const).map((s) => (
            <div key={s} className="mt-8">
              <h2 className="type-stb2 text-nf-ink">{SECTIONS[s]}</h2>
              <ul className="mt-2 border-t border-nf-ink/15">
                {NF_FRAMES.filter((f) => f.section === s).map((f) => (
                  <li key={f.node} className="border-b border-nf-ink/15">
                    <Link href={`#m-${f.module}`} className="flex items-start justify-between gap-4 py-3 outline-offset-4">
                      <span className="min-w-0">
                        <span className="type-stm2 block text-nf-ink">{f.name}</span>
                        <span className="type-bs1 block text-nf-muted">{HOW[f.how]} {name(f.module)}{f.note ? ` · ${f.note}` : ""}</span>
                      </span>
                      <span className="type-bs1 shrink-0 tabular-nums text-nf-muted">{f.node}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
      {ids.map((id: NfModuleId) => {
        const Module = REGISTRY[id];
        return (
          <div key={id} id={`m-${id}`} data-library-module={id} className="scroll-mt-24">
            <div className="bg-nf-ink px-4 py-2 type-label-sm text-white md:px-6 lg:px-8">{name(id)} · {NF_MODULES.find((m) => m.id === id)?.frames}</div>
            <Module />
          </div>
        );
      })}
      <div id="m-looks-stack" data-library-module="looks-stack" className="scroll-mt-24">
        <div className="bg-nf-ink px-4 py-2 type-label-sm text-white md:px-6 lg:px-8">Looks for you · Full-image concept · 1:653</div>
        <LooksForYou variant="stack" />
      </div>
    </div>
  );
}
