import Image from "next/image";
import { cn } from "@/lib/cn";

export const BRAND = {
  name: "The Wolf Project",
  tagline: "Your Dog Can Stay",
  initiative: "An Access to Care Lifeline initiative under SGT Canines",
  officialSite: "https://yourdogcanstay.com",
  instagram: "https://www.instagram.com/_wolf_project/",
  parentOrg: { name: "SGT Canines", href: "https://www.sgtcanines.com/" },
  video: "https://www.youtube.com/watch?v=NMf8mlxO4sk",
} as const;

/** The Wolf Project logo (organisation asset — see public/ASSETS-NOTICE.md). */
export function BrandMark({ className, size = 44 }: { className?: string; size?: number }) {
  return (
    <Image
      src="/brand/wolf-project-logo.png"
      alt=""
      width={size}
      height={size}
      priority
      className={cn("shrink-0 rounded-full border border-line bg-white", className)}
    />
  );
}

export function BrandLockup({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-3", className)}>
      <BrandMark />
      <span className="leading-tight">
        <span className="block text-[0.7rem] font-bold uppercase tracking-[0.2em] text-ink-soft">{BRAND.name}</span>
        <span className="block text-lg font-extrabold tracking-tight text-ink">{BRAND.tagline}</span>
      </span>
    </span>
  );
}
