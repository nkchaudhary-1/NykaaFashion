import Link from "next/link";
import { cn } from "@/lib/cn";

export function Logo({ className, onDark }: { className?: string; onDark?: boolean }) {
  return (
    <Link href="/" aria-label="Nykaa Fashion — home" className={cn("tap inline-flex items-baseline gap-2 whitespace-nowrap", onDark ? "text-bone" : "text-ink", className)}>
      <span className="font-display text-[26px] font-medium leading-none tracking-[-0.03em] xl:text-[31px]">
        Nykaa<span className="text-pink" aria-hidden>.</span>
      </span>
      <span className="text-[9.5px] font-medium uppercase leading-none tracking-[0.28em] max-[379px]:hidden xl:tracking-[0.36em]">Fashion</span>
    </Link>
  );
}
