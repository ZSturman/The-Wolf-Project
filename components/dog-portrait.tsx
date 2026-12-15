import type { DogArt } from "@/types/site";
import { cn } from "@/lib/cn";

/**
 * Original, generated illustration used instead of photographs.
 * Used for sample cases in the demonstration (no real animal is depicted) and
 * as a fallback when a production case has no photograph.
 */
export function DogPortrait({
  art,
  name,
  className,
  decorative = false,
}: {
  art: DogArt;
  name: string;
  className?: string;
  decorative?: boolean;
}) {
  const { coat, accent, backdrop, ears } = art;
  const earPaths = {
    pointed: (
      <>
        <path d="M118 112 L134 52 L166 104 Z" fill={coat} />
        <path d="M282 112 L266 52 L234 104 Z" fill={coat} />
        <path d="M128 104 L137 70 L156 101 Z" fill={accent} opacity="0.55" />
        <path d="M272 104 L263 70 L244 101 Z" fill={accent} opacity="0.55" />
      </>
    ),
    floppy: (
      <>
        <path d="M130 100 C 92 104 86 170 104 206 C 118 214 132 196 140 150 Z" fill={coat} />
        <path d="M270 100 C 308 104 314 170 296 206 C 282 214 268 196 260 150 Z" fill={coat} />
      </>
    ),
    rose: (
      <>
        <path d="M128 106 C 110 82 128 62 156 86 C 150 96 140 104 128 106 Z" fill={coat} />
        <path d="M272 106 C 290 82 272 62 244 86 C 250 96 260 104 272 106 Z" fill={coat} />
      </>
    ),
  } as const;

  return (
    <svg
      viewBox="0 0 400 300"
      role={decorative ? undefined : "img"}
      aria-hidden={decorative ? true : undefined}
      aria-label={decorative ? undefined : `Illustration of ${name}`}
      className={cn("block h-full w-full", className)}
      preserveAspectRatio="xMidYMid slice"
    >
      <rect width="400" height="300" fill={backdrop} />
      <circle cx="320" cy="64" r="30" fill="#ffffff" opacity="0.45" />
      <path d="M0 236 C 90 206 170 250 260 226 C 320 210 360 222 400 214 L400 300 L0 300 Z" fill="#ffffff" opacity="0.35" />
      {/* grass */}
      <g stroke="#1f5a43" strokeWidth="3" strokeLinecap="round" opacity="0.35" fill="none">
        <path d="M30 300 C 34 270 30 252 24 236" />
        <path d="M46 300 C 48 276 52 262 60 248" />
        <path d="M352 300 C 350 272 356 256 366 240" />
        <path d="M372 300 C 372 280 368 266 360 254" />
      </g>
      {/* body */}
      <path d="M120 300 C 120 232 158 206 200 206 C 242 206 280 232 280 300 Z" fill={coat} />
      <path d="M170 300 C 172 254 184 232 200 232 C 216 232 228 254 230 300 Z" fill={accent} opacity="0.9" />
      {earPaths[ears]}
      {/* head */}
      <ellipse cx="200" cy="146" rx="78" ry="72" fill={coat} />
      <path d="M200 96 C 176 120 172 150 166 178 C 180 206 220 206 234 178 C 228 150 224 120 200 96 Z" fill={accent} opacity="0.9" />
      {/* eyes */}
      <circle cx="170" cy="140" r="7" fill="#1b2420" />
      <circle cx="230" cy="140" r="7" fill="#1b2420" />
      <circle cx="172" cy="137" r="2" fill="#ffffff" />
      <circle cx="232" cy="137" r="2" fill="#ffffff" />
      {/* nose & mouth */}
      <ellipse cx="200" cy="178" rx="13" ry="9" fill="#1b2420" />
      <path d="M200 187 C 200 196 190 200 184 196 M200 187 C 200 196 210 200 216 196" stroke="#1b2420" strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  );
}
