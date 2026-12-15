"use client";

import { useMemo, useState } from "react";
import { CaseCard } from "@/components/case-card";
import { Button, EmptyState, caseStatusLabel } from "@/components/ui";
import { cn } from "@/lib/cn";
import { sortCasesForDisplay } from "@/lib/domain/metrics";
import { useOverlay } from "@/lib/sandbox/mode-context";
import { CASE_STATUSES, type CaseStatus, type Clinic, type DogCase } from "@/types/site";

export function CasesBrowser({ cases: serverCases, clinics }: { cases: DogCase[]; clinics: Clinic[] }) {
  const cases = useOverlay(serverCases, (ds) => ds.cases);
  const [status, setStatus] = useState<CaseStatus | "all">("all");
  const [query, setQuery] = useState("");

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: cases.length };
    for (const s of CASE_STATUSES) c[s] = cases.filter((x) => x.status === s).length;
    return c;
  }, [cases]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sortCasesForDisplay(cases).filter(
      (c) =>
        (status === "all" || c.status === status) &&
        (!q || [c.name, c.breed, c.condition, c.region].some((v) => v.toLowerCase().includes(q))),
    );
  }, [cases, status, query]);

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-2">
          {(["all", ...CASE_STATUSES] as const).map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={status === s}
              onClick={() => setStatus(s)}
              className={cn(
                "rounded-full border px-3.5 py-2 text-sm font-semibold transition-colors",
                status === s ? "border-ink bg-ink text-white" : "border-line bg-surface text-ink-soft hover:text-ink",
              )}
            >
              {s === "all" ? "All" : caseStatusLabel(s)}{" "}
              <span className={cn("ml-1 tabular-nums", status === s ? "text-white/70" : "text-ink-faint")}>{counts[s]}</span>
            </button>
          ))}
        </div>
        <label className="relative block w-full lg:w-72">
          <span className="sr-only">Search cases</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, breed or condition"
            className="w-full rounded-full border border-line bg-surface px-4 py-2.5 text-sm outline-none focus:border-brand"
          />
        </label>
      </div>

      <p className="sr-only" aria-live="polite">
        {visible.length} {visible.length === 1 ? "case" : "cases"} shown
      </p>

      {visible.length ? (
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((c) => (
            <li key={c.slug}>
              <CaseCard entry={c} clinic={clinics.find((k) => k.id === c.clinicId)} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-8">
          <EmptyState
            title="No cases match"
            action={
              <Button variant="secondary" onClick={() => { setStatus("all"); setQuery(""); }}>
                Clear filters
              </Button>
            }
          >
            Try a different status or search term.
          </EmptyState>
        </div>
      )}
    </div>
  );
}
