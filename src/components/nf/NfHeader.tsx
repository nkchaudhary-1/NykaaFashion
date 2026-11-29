"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Heart, Menu, Search, ShoppingBag, User } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { CountBadge } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { useStore } from "@/lib/store";
import { bagStore, wishlistStore } from "@/stores/commerce";
import { setUI } from "@/stores/ui";

const NAV = [
  { href: "/edits/new-in", label: "New in" },
  { href: "/c/women", label: "Women" },
  { href: "/c/men", label: "Men" },
  { href: "/c/kids", label: "Kids" },
  { href: "/c/home", label: "Home" },
  { href: "/edits", label: "Edits" },
  { href: "/offers", label: "Offers" },
] as const;

function Ib({ label, onClick, badge, children, className }: { label: string; onClick: () => void; badge?: number; children: ReactNode; className?: string }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className={cn("relative inline-flex size-11 shrink-0 items-center justify-center rounded-full text-nf-ink transition-colors hover:bg-nf-warm", className)}>
      {children}
      {!!badge && <CountBadge n={badge} className="right-0.5 top-0.5" />}
    </button>
  );
}

/**
 * Home 2027 header: wordmark, primary links (desktop), search, wishlist, account, bag. White surface, hairline on scroll,
 * hides on scroll down and returns on scroll up. Phones get a menu button (the existing Shop sheet) instead of the link row.
 * Overlays (search, bag, menu) are the app's shared ones — only the chrome is new.
 */
export function NfHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const wish = useStore(wishlistStore).length;
  const bag = useStore(bagStore).lines.reduce((n, l) => n + l.qty, 0);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let last = window.scrollY, raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        setScrolled(y > 8);
        if (Math.abs(y - last) > 6) { setHidden(y > last && y > 160); last = y; }
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
  }, []);

  const active = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  return (
    <header className={cn("sticky top-0 z-40 bg-white/95 backdrop-blur-md transition-[transform,box-shadow] duration-500 ease-editorial", scrolled && "shadow-[0_1px_0_0_var(--color-nf-hair)]", hidden && "-translate-y-full")}>
      <div className="container-nf flex h-14 items-center gap-1 md:h-16 md:gap-2 lg:gap-6">
        <Ib label="Open menu" onClick={() => setUI({ menuOpen: true })} className="-ml-3 lg:hidden"><Menu size={22} strokeWidth={1.5} /></Ib>
        <Link href="/" aria-label="Nykaa Fashion — home" className="tap inline-flex items-baseline gap-2 whitespace-nowrap text-nf-ink">
          <span className="text-[17px] font-semibold uppercase leading-none tracking-[0.02em] md:text-[19px]">Nykaa</span>{" "}
          <span className="type-label-sm tracking-[0.28em] text-nf-muted max-[379px]:hidden">Fashion</span>
        </Link>

        <nav aria-label="Primary" className="ml-2 hidden lg:block">
          <ul className="flex items-center">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} aria-current={active(n.href) ? "page" : undefined} className={cn("relative inline-flex h-11 items-center px-3 type-stm2 transition-colors after:absolute after:inset-x-3 after:bottom-2 after:h-px after:origin-left after:scale-x-0 after:bg-nf-ink after:transition-transform after:duration-300 hover:text-nf-ink hover:after:scale-x-100", active(n.href) ? "text-nf-ink after:scale-x-100" : "text-nf-muted")}>
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center">
          <button type="button" onClick={() => setUI({ searchOpen: true })} className="mr-2 hidden h-11 w-[clamp(180px,17vw,320px)] items-center gap-3 border border-nf-ink/20 px-4 text-left type-bs1 text-nf-muted transition-colors hover:border-nf-ink xl:flex">
            <Search size={16} aria-hidden className="text-nf-ink" /> <span className="truncate">Search styles, labels, edits</span>
          </button>
          <Ib label="Search" onClick={() => setUI({ searchOpen: true })} className="xl:hidden"><Search size={21} strokeWidth={1.5} /></Ib>
          <Ib label={`Wishlist${wish ? `, ${wish} saved` : ""}`} onClick={() => router.push("/wishlist")} badge={wish}><Heart size={21} strokeWidth={1.5} /></Ib>
          <Ib label="Account" onClick={() => router.push("/account")} className="hidden sm:inline-flex"><User size={21} strokeWidth={1.5} /></Ib>
          <Ib label={`Bag${bag ? `, ${bag} items` : ""}`} badge={bag} onClick={() => (window.matchMedia("(min-width: 1024px)").matches ? setUI({ bagOpen: true }) : router.push("/bag"))}><ShoppingBag size={21} strokeWidth={1.5} /></Ib>
        </div>
      </div>
    </header>
  );
}
