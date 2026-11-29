"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGroup, motion } from "framer-motion";
import { Heart, Home, Search, Store } from "lucide-react";
import { useEffect } from "react";
import { CountBadge } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { useStore } from "@/lib/store";
import { wishlistStore } from "@/stores/commerce";
import { setUI, useUI } from "@/stores/ui";

// On product pages the sticky add-to-bag bar owns the bottom edge; checkout is focused and distraction-free.
const HIDE_ON = [/^\/p\//, /^\/checkout/];

/**
 * Mobile bottom navigation — Figma "Homepage first scroll": Home · Search · Wishlist · Stores.
 * Search opens the search overlay; Stores is the brand directory. The bag stays in the header; categories live in the header menu.
 * 56px bar + safe-area inset, 44px+ targets, a sliding indicator, and a count on the wishlist.
 */
export function BottomNav() {
  const pathname = usePathname();
  const { searchOpen } = useUI();
  const saved = useStore(wishlistStore).length;
  const hidden = HIDE_ON.some((r) => r.test(pathname));
  useEffect(() => {
    document.documentElement.dataset.nonav = hidden ? "true" : "";
    return () => {
      document.documentElement.dataset.nonav = "";
    };
  }, [hidden]);
  if (hidden) return null;

  const is = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));
  const current = searchOpen ? "search" : is("/") ? "home" : is("/wishlist") ? "wishlist" : is("/brands") ? "stores" : null;
  const cell = "relative flex h-full w-full flex-col items-center justify-center gap-1 type-bs2 font-medium transition-colors duration-200 active:scale-[0.96]";

  const items = [
    { id: "home", label: "Home", Icon: Home, href: "/" },
    { id: "search", label: "Search", Icon: Search, onClick: () => setUI({ searchOpen: true }) },
    { id: "wishlist", label: "Wishlist", Icon: Heart, href: "/wishlist", badge: saved },
    { id: "stores", label: "Stores", Icon: Store, href: "/brands" },
  ] as const;

  return (
    <nav aria-label="Primary mobile" className="fixed inset-x-0 bottom-0 z-50 border-t border-nf-hair bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden">
      <LayoutGroup id="nf-bottom-nav">
        <ul className="grid h-[var(--bottom-nav-h)] grid-cols-4">
          {items.map((it) => {
            const on = current === it.id;
            const inner = (
              <>
                {on && <motion.span layoutId="nf-bn-bar" aria-hidden className="absolute top-0 h-0.5 w-8 bg-nf-ink" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
                <span className="relative">
                  <it.Icon size={22} strokeWidth={on ? 1.9 : 1.5} aria-hidden />
                  {"badge" in it && it.badge > 0 && <CountBadge n={it.badge} className="-right-2.5 -top-1.5" />}
                </span>
                {it.label}
                {"badge" in it && it.badge > 0 && <span className="sr-only">, {it.badge} saved</span>}
              </>
            );
            return (
              <li key={it.id}>
                {"href" in it ? (
                  <Link href={it.href} aria-current={on ? "page" : undefined} className={cn(cell, on ? "text-nf-ink" : "text-nf-muted")}>{inner}</Link>
                ) : (
                  <button type="button" aria-haspopup="dialog" onClick={it.onClick} className={cn(cell, on ? "text-nf-ink" : "text-nf-muted")}>{inner}</button>
                )}
              </li>
            );
          })}
        </ul>
      </LayoutGroup>
    </nav>
  );
}
