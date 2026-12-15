"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { BrandLockup } from "@/components/brand";
import { buttonClass } from "@/components/ui";
import { cn } from "@/lib/cn";
import { useSiteConfig } from "@/lib/sandbox/mode-context";

export const NAV = [
  { label: "Cases", href: "/cases" },
  { label: "How it works", href: "/how-it-works" },
  { label: "Transparency", href: "/transparency" },
  { label: "Stories", href: "/blog" },
  { label: "About", href: "/about" },
] as const;

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const { site } = useSiteConfig();
  const giveLabel = site === "demo" ? "Give (simulated)" : "Donate";

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur">
      <div className="shell flex h-16 items-center justify-between gap-4">
        <Link href="/" onClick={() => setOpen(false)}>
          <BrandLockup />
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(pathname, item.href) ? "page" : undefined}
                  className={cn(
                    "rounded-full px-3.5 py-2 text-sm font-semibold transition-colors",
                    isActive(pathname, item.href) ? "bg-brand-soft text-brand-deep" : "text-ink-soft hover:text-ink",
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <Link href="/apply" className={buttonClass("secondary", "min-h-10 py-2")}>
            Get help
          </Link>
          <Link href="/donate" className={buttonClass("primary", "min-h-10 py-2")}>
            {site === "demo" ? (
              <>
                Give <span className="font-normal opacity-80">(simulated)</span>
              </>
            ) : (
              "Donate"
            )}
          </Link>
        </div>

        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface lg:hidden"
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpen((v) => !v)}
        >
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
          <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
            {open ? (
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            )}
          </svg>
        </button>
      </div>

      <div id={menuId} hidden={!open} className="border-t border-line bg-paper lg:hidden">
        <nav aria-label="Mobile" className="shell py-3">
          <ul className="grid gap-1">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(pathname, item.href) ? "page" : undefined}
                  className={cn(
                    "block rounded-xl px-3 py-3 text-base font-semibold",
                    isActive(pathname, item.href) ? "bg-brand-soft text-brand-deep" : "text-ink",
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-3 grid grid-cols-2 gap-2 pb-2">
            <Link href="/apply" onClick={() => setOpen(false)} className={buttonClass("secondary")}>
              Get help
            </Link>
            <Link href="/donate" onClick={() => setOpen(false)} className={buttonClass("primary")}>
              {giveLabel}
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
