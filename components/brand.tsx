import { cn } from "@/lib/cn";

export const BRAND = {
  name: "Tallgrass Lifeline",
  tagline: "Emergency vet care, within reach",
  region: "Bramble Valley",
} as const;

/** Original logo mark: tall grass blades under a rising sun. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={cn("h-10 w-10 shrink-0", className)}>
      <rect width="64" height="64" rx="14" fill="#1f5a43" />
      <path
        d="M14 50c4-10 6-20 6-32M24 50c2-8 3-16 2-26M34 50c0-9 2-18 7-27M44 50c1-7 4-13 8-18"
        stroke="#e2ece5"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="46" cy="18" r="6" fill="#f6c945" />
    </svg>
  );
}

export function BrandLockup({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-3", className)}>
      <BrandMark />
      <span className="leading-tight">
        <span className="block font-display text-lg font-semibold text-ink">{BRAND.name}</span>
        <span className="block text-[0.7rem] font-bold uppercase tracking-[0.14em] text-clay-deep">
          Fictional demo
        </span>
      </span>
    </span>
  );
}
