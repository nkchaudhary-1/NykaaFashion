"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGroup, motion } from "framer-motion";
import { tick } from "./motion";
import { Heart, House, Search, Store, Tag } from "lucide-react";
import { CountBadge } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { useStore } from "@/lib/store";
import { wishlistStore } from "@/stores/commerce";
import { setUI, useUI } from "@/stores/ui";

/**
 * Bottom navigation, after the Figma "Play Normal" screen: a frosted dark bar holding Home · Search · NF Edits · Wishlist
 * (the active one is a solid white block) and a separate Stores block at the end. Square geometry — no pills, no rounded
 * container. Phones only; desktop uses the header links.
 */
export function NfBottomNav() {
  const pathname = usePathname();
  const { searchOpen } = useUI();
  const saved = useStore(wishlistStore).length;

  const is = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));
  const current = searchOpen ? "search" : is("/") ? "home" : is("/edits") ? "edits" : is("/wishlist") ? "wishlist" : is("/brands") ? "stores" : null;

  const items = [
    { id: "home", label: "Home", Icon: House, href: "/" },
    { id: "search", label: "Search", Icon: Search, onClick: () => setUI({ searchOpen: true }) },
    { id: "edits", label: "NF Edits", Icon: Tag, href: "/edits" },
    { id: "wishlist", label: "Wishlist", Icon: Heart, href: "/wishlist", badge: saved },
    { id: "stores", label: "Stores", Icon: Store, href: "/brands" },
  ] as const;

  return (
    <nav aria-label="Primary mobile" className="fixed inset-x-2 bottom-[max(8px,env(safe-area-inset-bottom))] z-50 lg:hidden">
      <LayoutGroup id="nf-bottom-nav">
      <ul className="grid h-14 grid-cols-[repeat(4,1fr)_72px]">
        {items.map((it, i) => {
          const on = current === it.id;
          const inner = (
            <>
              {on && <motion.span layoutId="nf-bn-active" aria-hidden className="absolute inset-0 bg-white" transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }} />}
              <span className="relative">
                <it.Icon size={20} strokeWidth={on ? 2 : 1.5} fill={on && it.id === "home" ? "currentColor" : "none"} aria-hidden />
                {"badge" in it && it.badge > 0 && <CountBadge n={it.badge} className="-right-2.5 -top-1.5" />}
              </span>
              <span className="relative type-bs2 font-medium">{it.label}</span>
              {"badge" in it && it.badge > 0 && <span className="sr-only">, {it.badge} saved</span>}
            </>
          );
          const cell = cn("relative flex h-full w-full flex-col items-center justify-center gap-1 transition-colors duration-300 active:scale-[0.97]", on ? "text-nf-navy" : "text-white");
          return (
            <li key={it.id} className={cn("bg-nf-dark/85 p-1 backdrop-blur-xl border-white/25", i === 4 ? "ml-2 border" : cn("border-y", i === 0 && "border-l", i === 3 && "border-r"))}>
              {"href" in it ? (
                <Link href={it.href} aria-current={on ? "page" : undefined} onClick={() => tick(8)} className={cell}>{inner}</Link>
              ) : (
                <button type="button" aria-haspopup="dialog" onClick={() => { tick(8); it.onClick(); }} className={cell}>{inner}</button>
              )}
            </li>
          );
        })}
      </ul>
      </LayoutGroup>
    </nav>
  );
}
