"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGroup, motion } from "framer-motion";
import { Heart, Home, Search, Store } from "lucide-react";
import { CountBadge } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { useStore } from "@/lib/store";
import { wishlistStore } from "@/stores/commerce";
import { setUI, useUI } from "@/stores/ui";

export function NfBottomNav() {
  const pathname = usePathname();
  const { searchOpen } = useUI();
  const saved = useStore(wishlistStore).length;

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
