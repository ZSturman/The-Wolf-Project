"use client";

import { cn } from "@/lib/cn";
import { useSiteConfig } from "@/lib/sandbox/mode-context";

/** Marks demonstration data. Renders nothing outside demonstration mode. */
export function SampleBadge({ className, label = "Sample" }: { className?: string; label?: string }) {
  const { site } = useSiteConfig();
  if (site !== "demo") return null;
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-dashed border-[#6a4b00]/50 bg-[#fdf6dc] px-2 py-0.5 text-[0.7rem] font-bold uppercase tracking-wider text-[#4d3a00]",
        className,
      )}
    >
      {label}
    </span>
  );
}

/** Notice shown above lists of sample data in demonstration mode. */
export function SampleNotice({ children }: { children: React.ReactNode }) {
  const { site } = useSiteConfig();
  if (site !== "demo") return null;
  return (
    <p role="note" className="rounded-2xl border border-notice bg-[#fdf6dc] px-4 py-3 text-sm text-[#4d3a00]">
      {children}
    </p>
  );
}
