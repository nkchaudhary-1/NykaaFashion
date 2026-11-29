"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Heart, Search, ShoppingBag, User } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { CountBadge } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { useStore } from "@/lib/store";
import { bagStore, wishlistStore } from "@/stores/commerce";
import { setUI } from "@/stores/ui";

/** Desktop primary links (≥1024px). */
const NAV = [
  { href: "/edits/new-in", label: "New in" },
  { href: "/c/women", label: "Women" },
  { href: "/c/men", label: "Men" },
  { href: "/c/kids", label: "Kids" },
  { href: "/c/home", label: "Home" },
  { href: "/edits", label: "Edits" },
  { href: "/offers", label: "Offers" },
] as const;

/** Audience tabs under the logo on phones (Figma "Play Normal": WOMENS · MENS · FOR YOU · KIDS). */
const TABS = [
  { id: "women", label: "Womens", href: "/", match: (p: string) => p === "/" || p.startsWith("/c/women") },
  { id: "men", label: "Mens", href: "/c/men", match: (p: string) => p.startsWith("/c/men") },
  { id: "foryou", label: "For you", href: "/discover", match: (p: string) => p.startsWith("/discover") },
  { id: "kids", label: "Kids", href: "/c/kids", match: (p: string) => p.startsWith("/c/kids") },
] as const;

function Ib({ label, onClick, badge, children, className }: { label: string; onClick: () => void; badge?: number; children: ReactNode; className?: string }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className={cn("relative inline-flex size-11 shrink-0 items-center justify-center transition-opacity hover:opacity-70 lg:hover:bg-nf-warm lg:hover:opacity-100", className)}>
      {children}
      {!!badge && <CountBadge n={badge} className="right-0.5 top-0.5" />}
    </button>
  );
}

/** Four square dots — the Figma "apps" glyph that opens the menu on phones. */
function DotsGlyph() {
  return (
    <svg aria-hidden width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
      <rect x="2" y="2" width="6" height="6" /><rect x="12" y="2" width="6" height="6" /><rect x="2" y="12" width="6" height="6" /><rect x="12" y="12" width="6" height="6" />
    </svg>
  );
}

/**
 * Top navigation, after the Figma "Play Normal" screen:
 *  phones — transparent over the hero (logo, search, bag, apps glyph, audience tabs); turns solid white once the page scrolls,
 *           hides on scroll down and returns on scroll up;
 *  desktop — solid white bar with the primary links, search field, wishlist, account and bag.
 * Square geometry throughout (no pills): the active tab is a hairline-framed block.
 */
export function NfHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const wish = useStore(wishlistStore).length;
  const bag = useStore(bagStore).lines.reduce((n, l) => n + l.qty, 0);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const home = pathname === "/";
  const overlay = home && !scrolled; // transparent only on the home hero, only at the top, only on phones (lg: always solid)

  useEffect(() => {
    let last = window.scrollY, raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        setScrolled(y > 48);
        if (Math.abs(y - last) > 6) { setHidden(y > last && y > 200); last = y; }
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
  }, []);

  const active = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  // Literal class strings so Tailwind can see them. `clear` = transparent over the hero on phones, solid from lg up.
  const solid = "bg-white text-nf-ink shadow-[0_1px_0_0_var(--color-nf-hair)]";
  const clear = "text-white max-lg:bg-gradient-to-b max-lg:from-black/45 max-lg:via-black/15 max-lg:to-transparent lg:bg-white lg:text-nf-ink lg:shadow-[0_1px_0_0_var(--color-nf-hair)]";

  return (
    <>
      {/* The bar is fixed, so pages without a hero under it reserve its height. */}
      <div aria-hidden className={cn(home ? "hidden lg:block" : "block", "h-[100px] lg:h-16")} />
      <header data-nf-header data-overlay={overlay} className={cn("fixed inset-x-0 top-0 z-40 transition-[transform,background-color,color] duration-500 ease-editorial", overlay ? clear : solid, hidden && "-translate-y-full")}>
        <div className="container-nf flex h-14 items-center gap-1 lg:h-16 lg:gap-6">
          <Link href="/" aria-label="Nykaa Fashion home" className="tap inline-flex items-center outline-offset-4">
            <span aria-hidden className="block h-[18px] w-[120px] bg-current [mask-image:url(/img/nf/logo-nykaa-fashion.svg)] [mask-position:left_center] [mask-repeat:no-repeat] [mask-size:contain] lg:h-5 lg:w-[134px]" />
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
            <Ib label="Search" onClick={() => setUI({ searchOpen: true })} className="xl:hidden"><Search size={22} strokeWidth={1.5} /></Ib>
            <Ib label={`Bag${bag ? `, ${bag} items` : ""}`} badge={bag} onClick={() => (window.matchMedia("(min-width: 1024px)").matches ? setUI({ bagOpen: true }) : router.push("/bag"))}><ShoppingBag size={22} strokeWidth={1.5} /></Ib>
            <Ib label={`Wishlist${wish ? `, ${wish} saved` : ""}`} onClick={() => router.push("/wishlist")} badge={wish} className="max-lg:hidden"><Heart size={22} strokeWidth={1.5} /></Ib>
            <Ib label="Account" onClick={() => router.push("/account")} className="max-lg:hidden"><User size={22} strokeWidth={1.5} /></Ib>
            <Ib label="Open menu" onClick={() => setUI({ menuOpen: true })} className="-mr-3 lg:hidden"><DotsGlyph /></Ib>
          </div>
        </div>

        <nav aria-label="Audience" className="lg:hidden">
          <ul className="container-nf scrollbar-none flex h-12 items-center gap-1 overflow-x-auto">
            {TABS.map((t) => {
              const on = t.match(pathname);
              return (
                <li key={t.id} className="shrink-0">
                  <Link href={t.href} aria-current={on ? "page" : undefined} className={cn("inline-flex h-10 items-center border px-4 type-label-lg tracking-[0.1em] transition-colors duration-300", on ? (overlay ? "border-white/60 bg-white/15 backdrop-blur-md" : "border-nf-ink bg-nf-ink text-white") : cn("border-transparent", overlay ? "text-white/85" : "text-nf-muted hover:text-nf-ink"))}>
                    {t.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </header>
    </>
  );
}
