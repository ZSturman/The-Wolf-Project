"use client";

import Link from "next/link";
import { DogPortrait } from "@/components/dog-portrait";
import { SampleBadge, SampleNotice } from "@/components/sample-badge";
import { MarkdocContent } from "@/components/markdoc";
import { ButtonLink, CaseStatusBadge, EmptyState, Progress } from "@/components/ui";
import { formatDate, usd } from "@/lib/domain/metrics";
import { useMode, useOverlay } from "@/lib/sandbox/mode-context";
import { useSandboxState } from "@/lib/sandbox/store";
import type { Clinic, Disbursement, DogCase } from "@/types/site";

interface Props {
  slug: string;
  entry: DogCase | null;
  clinics: Clinic[];
  disbursements: Disbursement[];
}

export function CaseDetail({ slug, entry: serverEntry, clinics, disbursements: serverDisb }: Props) {
  const mode = useMode();
  const sandbox = useSandboxState();
  const entry = useOverlay(serverEntry, (ds) => ds.cases.find((c) => c.slug === slug) ?? null);
  const disbursements = useOverlay(serverDisb, (ds) => ds.disbursements.filter((d) => d.caseSlug === slug));

  if (!entry) {
    // A sandbox-only case can't be server-rendered; wait for local data.
    const waiting = mode === "demo" && !sandbox;
    return (
      <div className="shell py-20">
        <EmptyState
          title={waiting ? "Case not found" : "This case isn't available"}
          action={<ButtonLink href="/cases" variant="secondary">Back to all cases</ButtonLink>}
        >
          It may have been removed, or it only existed in a demo sandbox that has since been reset.
        </EmptyState>
      </div>
    );
  }

  const clinic = clinics.find((c) => c.id === entry.clinicId);
  const updates = [...entry.updates].sort((a, b) => b.date.localeCompare(a.date));
  const canGive = entry.status === "active";

  return (
    <article>
      <div className="border-b border-line">
        <div className="shell grid gap-10 py-10 sm:py-14 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
          <div className="card overflow-hidden">
            <div className="aspect-[4/3]">
              <DogPortrait art={entry.art} name={entry.name} />
            </div>
          </div>
          <div>
            <nav aria-label="Breadcrumb" className="text-sm text-ink-soft">
              <Link href="/cases" className="hover:text-ink">Cases</Link> <span aria-hidden="true">/</span>{" "}
              <span aria-current="page">{entry.name}</span>
            </nav>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <CaseStatusBadge status={entry.status} />
              <SampleBadge label="Sample case" />
              {entry.urgencyLabel && canGive ? (
                <span className="rounded-full border border-accent/30 px-2.5 py-1 text-xs font-bold text-accent-deep">
                  {entry.urgencyLabel}
                </span>
              ) : null}
            </div>
            <h1 className="display mt-3 text-5xl text-ink sm:text-6xl">{entry.name}</h1>
            <p className="mt-2 text-ink-soft">
              {entry.breed} · {entry.age} · {entry.region}
            </p>
            <p className="mt-5 text-lg leading-relaxed text-ink-soft">{entry.summary}</p>
            <div className="card mt-6 p-5">
              <Progress raised={entry.raisedUsd} goal={entry.goalUsd} label={`${entry.name}: funding progress`} />
              <div className="mt-5 flex flex-wrap gap-3">
                {canGive ? (
                  <ButtonLink href={`/donate?case=${entry.slug}`}>Give to {entry.name} (simulated)</ButtonLink>
                ) : (
                  <ButtonLink href="/donate" variant="secondary">Give to the general fund (simulated)</ButtonLink>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="shell grid gap-12 py-12 lg:grid-cols-[1.4fr_0.6fr]">
        <div>
          <h2 className="display text-3xl text-ink">{entry.name}&apos;s story</h2>
          <div className="mt-5">
            <MarkdocContent source={entry.story} />
          </div>

          <h2 className="display mt-12 text-3xl text-ink">Treatment updates</h2>
          {updates.length ? (
            <ol className="mt-6 space-y-6 border-l-2 border-brand-soft pl-6">
              {updates.map((u, i) => (
                <li key={`${u.date}-${i}`} className="relative">
                  <span aria-hidden="true" className="absolute -left-[1.95rem] top-1.5 h-3 w-3 rounded-full border-2 border-surface bg-brand" />
                  <p className="text-xs font-bold uppercase tracking-wider text-ink-faint">{formatDate(u.date)}</p>
                  <h3 className="mt-1 font-semibold text-ink">{u.title}</h3>
                  <p className="mt-1 text-ink-soft">{u.body}</p>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-4 text-ink-soft">No updates yet.</p>
          )}
        </div>

        <aside className="space-y-6">
          <section className="card p-5" aria-labelledby="details-h">
            <h2 id="details-h" className="font-semibold text-ink">Case details</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div><dt className="text-ink-faint">Condition</dt><dd className="font-medium text-ink">{entry.condition}</dd></div>
              <div><dt className="text-ink-faint">Treating clinic</dt><dd className="font-medium text-ink">{clinic ? `${clinic.name}, ${clinic.town}` : "—"}</dd></div>
              <div><dt className="text-ink-faint">Opened</dt><dd className="font-medium text-ink">{formatDate(entry.createdAt)}</dd></div>
              <div><dt className="text-ink-faint">Estimate</dt><dd className="font-medium text-ink">{usd(entry.goalUsd)}</dd></div>
            </dl>
          </section>
          <section className="card p-5" aria-labelledby="payments-h">
            <h2 id="payments-h" className="font-semibold text-ink">Clinic payments</h2>
            {disbursements.length ? (
              <ul className="mt-3 space-y-2 text-sm">
                {disbursements.map((d) => (
                  <li key={d.id} className="flex justify-between gap-3">
                    <span className="text-ink-soft">{formatDate(d.date, "short")}</span>
                    <span className="font-semibold text-ink">{usd(d.amountUsd)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-ink-soft">No payments yet — funds are released once the goal is met or treatment begins.</p>
            )}
            <Link href="/transparency" className="mt-4 inline-block text-sm font-semibold text-brand underline underline-offset-4">
              All payments
            </Link>
          </section>
          <SampleNotice>This is a sample case for the platform demonstration. The dog, family, clinic and figures are invented; the illustration is placeholder artwork.</SampleNotice>
        </aside>
      </div>
    </article>
  );
}
