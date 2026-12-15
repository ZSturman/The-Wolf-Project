"use client";

import { CaseCard } from "@/components/case-card";
import { SampleBadge } from "@/components/sample-badge";
import { ButtonLink, EmptyState, Progress } from "@/components/ui";
import { sortCasesForDisplay, summarize, usd, type FundSummary } from "@/lib/domain/metrics";
import { useOverlay } from "@/lib/sandbox/mode-context";
import type { Clinic, DogCase } from "@/types/site";

export function FeaturedCases({ cases: serverCases, clinics }: { cases: DogCase[]; clinics: Clinic[] }) {
  const cases = useOverlay(serverCases, (ds) => ds.cases);
  const open = sortCasesForDisplay(cases).filter((c) => c.status === "active").slice(0, 3);
  if (open.length === 0) {
    return (
      <EmptyState title="Every case is funded right now" action={<ButtonLink href="/cases" variant="secondary">See all cases</ButtonLink>}>
        New cases appear here as soon as an application is approved.
      </EmptyState>
    );
  }
  return (
    <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {open.map((c) => (
        <li key={c.slug}>
          <CaseCard entry={c} clinic={clinics.find((k) => k.id === c.clinicId)} />
        </li>
      ))}
    </ul>
  );
}

export function FundSnapshot({ summary, phaseLabel }: { summary: FundSummary; phaseLabel: string }) {
  const s = useOverlay(summary, (ds) => summarize(ds));
  const phase = useOverlay(phaseLabel, (ds) => ds.settings.phaseLabel);
  const stats = [
    { label: "Dogs supported", value: String(s.casesHelped) },
    { label: "Paid to clinics", value: usd(s.totalDisbursed) },
    { label: "Supporters", value: s.supporterCount.toLocaleString("en-US") },
  ];
  return (
    <div className="card p-6 sm:p-8">
      <p className="eyebrow flex items-center gap-2">{phase} <SampleBadge label="Sample figures" /></p>
      <p className="display mt-3 text-4xl text-ink sm:text-5xl">{usd(s.totalRaised)}</p>
      <p className="mt-1 text-sm text-ink-soft">raised toward a {usd(s.goal)} goal</p>
      <div className="mt-5">
        <Progress raised={s.totalRaised} goal={s.goal} label="Pilot fund progress" />
      </div>
      <dl className="mt-6 grid grid-cols-3 gap-4 border-t border-line pt-5">
        {stats.map((st) => (
          <div key={st.label}>
            <dt className="text-xs text-ink-faint">{st.label}</dt>
            <dd className="mt-1 text-lg font-bold text-ink">{st.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
