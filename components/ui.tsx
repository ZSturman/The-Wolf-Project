import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { ApplicationStatus, CaseStatus } from "@/types/site";
import { percent, usd } from "@/lib/domain/metrics";

/* ── Buttons ────────────────────────────────────────── */

type Variant = "primary" | "secondary" | "ghost" | "danger" | "accent";

const variants: Record<Variant, string> = {
  primary: "bg-pine text-white hover:bg-pine-deep",
  accent: "bg-clay text-white hover:bg-clay-deep",
  secondary: "border border-line bg-surface text-ink hover:border-pine/40 hover:bg-pine-soft/40",
  ghost: "text-ink hover:bg-ink/5",
  danger: "bg-red-700 text-white hover:bg-red-800",
};

const base =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60";

export function buttonClass(variant: Variant = "primary", className?: string) {
  return cn(base, variants[variant], className);
}

export function ButtonLink({
  href,
  children,
  variant = "primary",
  className,
}: {
  href: string;
  children: ReactNode;
  variant?: Variant;
  className?: string;
}) {
  return (
    <Link href={href} className={buttonClass(variant, className)}>
      {children}
    </Link>
  );
}

export function Button({
  variant = "primary",
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button className={buttonClass(variant, className)} {...props} />;
}

/* ── Badges ─────────────────────────────────────────── */

const caseStatus: Record<CaseStatus, { label: string; cls: string }> = {
  active: { label: "Needs funding", cls: "bg-clay-soft text-clay-deep" },
  funded: { label: "Funded", cls: "bg-pine-soft text-pine-deep" },
  "in-treatment": { label: "In treatment", cls: "bg-sky-soft text-[#1d4a6e]" },
  completed: { label: "Recovered", cls: "bg-pine-soft text-pine-deep" },
  memorial: { label: "In memory", cls: "bg-[#ecebea] text-ink-soft" },
};

export function caseStatusLabel(status: CaseStatus) {
  return caseStatus[status].label;
}

export function CaseStatusBadge({ status, className }: { status: CaseStatus; className?: string }) {
  const s = caseStatus[status];
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold", s.cls, className)}>
      {s.label}
    </span>
  );
}

const appStatus: Record<ApplicationStatus, string> = {
  submitted: "bg-[#fdf3d0] text-[#6a4b00]",
  reviewing: "bg-sky-soft text-[#1d4a6e]",
  approved: "bg-pine-soft text-pine-deep",
  declined: "bg-[#ecebea] text-ink-soft",
};

export function ApplicationStatusBadge({ status }: { status: ApplicationStatus }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold capitalize", appStatus[status])}>
      {status}
    </span>
  );
}

export function SyntheticTag({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-dashed border-ink/30 px-2 py-0.5 text-[0.7rem] font-semibold uppercase tracking-wider text-ink-soft",
        className,
      )}
    >
      Synthetic
    </span>
  );
}

/* ── Progress ───────────────────────────────────────── */

export function Progress({
  raised,
  goal,
  label,
  size = "md",
}: {
  raised: number;
  goal: number;
  label?: string;
  size?: "sm" | "md";
}) {
  const pct = percent(raised, goal);
  return (
    <div>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        aria-label={label ?? `${pct}% funded`}
        className={cn("w-full overflow-hidden rounded-full bg-line", size === "sm" ? "h-2" : "h-3")}
      >
        <div className="h-full rounded-full bg-pine transition-[width] duration-500" style={{ width: `${pct}%` }} />
      </div>
      <div className="mt-2 flex items-baseline justify-between gap-2 text-sm">
        <span>
          <strong className="text-ink">{usd(raised)}</strong>{" "}
          <span className="text-ink-soft">of {usd(goal)}</span>
        </span>
        <span className="font-semibold text-ink-soft">{pct}%</span>
      </div>
    </div>
  );
}

/* ── Layout helpers ─────────────────────────────────── */

export function SectionHeading({
  eyebrow,
  title,
  intro,
  className,
  as: Tag = "h2",
}: {
  eyebrow?: string;
  title: string;
  intro?: ReactNode;
  className?: string;
  as?: "h1" | "h2";
}) {
  return (
    <div className={cn("max-w-2xl", className)}>
      {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
      <Tag className={cn("display mt-2 text-ink", Tag === "h1" ? "text-4xl sm:text-5xl" : "text-3xl sm:text-4xl")}>
        {title}
      </Tag>
      {intro ? <div className="mt-4 text-lg leading-relaxed text-ink-soft">{intro}</div> : null}
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  intro,
  children,
}: {
  eyebrow?: string;
  title: string;
  intro?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="border-b border-line bg-surface/60">
      <div className="shell py-12 sm:py-16">
        <SectionHeading as="h1" eyebrow={eyebrow} title={title} intro={intro} />
        {children}
      </div>
    </header>
  );
}

export function EmptyState({
  title,
  children,
  action,
}: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="card flex flex-col items-center px-6 py-12 text-center">
      <svg viewBox="0 0 48 48" className="h-10 w-10 text-ink-faint" aria-hidden="true">
        <path d="M8 40c3-8 4-16 4-26M18 40c1-6 2-12 1-20M28 40c0-7 2-14 6-21M38 40c1-5 3-10 6-14" stroke="currentColor" strokeWidth="3" strokeLinecap="round" fill="none" />
      </svg>
      <p className="mt-4 font-semibold text-ink">{title}</p>
      {children ? <div className="mt-2 max-w-md text-sm text-ink-soft">{children}</div> : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function Notice({
  tone = "info",
  title,
  children,
  className,
}: {
  tone?: "info" | "success" | "error" | "demo";
  title?: string;
  children: ReactNode;
  className?: string;
}) {
  const tones = {
    info: "border-sky-soft bg-sky-soft/60 text-[#1d3a52]",
    success: "border-pine/25 bg-pine-soft text-pine-deep",
    error: "border-red-300 bg-red-50 text-red-900",
    demo: "border-notice bg-[#fdf6dc] text-[#4d3a00]",
  } as const;
  return (
    <div role={tone === "error" ? "alert" : "status"} className={cn("rounded-2xl border px-4 py-3 text-sm", tones[tone], className)}>
      {title ? <p className="font-bold">{title}</p> : null}
      <div className={title ? "mt-1" : undefined}>{children}</div>
    </div>
  );
}
