"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { AdminPageHeader, Loading } from "@/components/admin/admin-shell";
import { ErrorSummary, Field } from "@/components/form";
import { ApplicationStatusBadge, Button, ButtonLink, EmptyState, Notice, SyntheticTag } from "@/components/ui";
import { useAdmin } from "@/lib/admin/admin-data";
import { cn } from "@/lib/cn";
import { formatDate, usd } from "@/lib/domain/metrics";
import { APPLICATION_STATUSES, type Application, type ApplicationStatus } from "@/types/site";

const URGENCY: Record<Application["urgency"], string> = {
  immediate: "Treatment needed now",
  "within-24h": "Within 24 hours",
  "within-week": "Within a week",
  uncertain: "Not sure",
};

function Detail({ app }: { app: Application }) {
  const { run } = useAdmin();
  const [notes, setNotes] = useState(app.adminNotes ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function update(status: ApplicationStatus) {
    setBusy(true);
    const r = await run({ type: "reviewApplication", id: app.id, status, adminNotes: notes });
    setBusy(false);
    if (!r.ok) return setErrors(r.errors);
    setErrors({});
    setSaved(status === "approved" ? "Approved. A draft case and a private family portal link were created." : `Marked as ${status}.`);
  }

  const portalHref = app.caseSlug && app.portalToken ? `/portal/${app.caseSlug}?token=${app.portalToken}` : null;

  return (
    <article className="card p-5 sm:p-6" aria-labelledby="app-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs text-ink-faint">{app.id} · submitted {formatDate(app.submittedAt)}</p>
          <h2 id="app-title" className="display mt-1 text-2xl text-ink">{app.dogName}</h2>
          <p className="text-sm text-ink-soft">{[app.dogBreed, app.dogAge].filter(Boolean).join(" · ")}</p>
        </div>
        <div className="flex items-center gap-2">
          <SyntheticTag />
          <ApplicationStatusBadge status={app.status} />
        </div>
      </div>

      <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
        <div><dt className="text-ink-faint">Contact</dt><dd className="font-medium text-ink">{app.contactName}</dd><dd className="text-ink-soft">{app.contactEmail}{app.contactPhone ? ` · ${app.contactPhone}` : ""}</dd></div>
        <div><dt className="text-ink-faint">Urgency</dt><dd className="font-medium text-ink">{URGENCY[app.urgency]}</dd></div>
        <div><dt className="text-ink-faint">Clinic</dt><dd className="font-medium text-ink">{app.clinicName || "Not specified"}</dd></div>
        <div><dt className="text-ink-faint">Estimate</dt><dd className="font-medium text-ink">{app.estimateUsd != null ? usd(app.estimateUsd) : "Not provided"}</dd></div>
        <div className="sm:col-span-2"><dt className="text-ink-faint">Situation</dt><dd className="mt-1 whitespace-pre-line leading-relaxed text-ink">{app.situation}</dd></div>
        <div><dt className="text-ink-faint">Consent</dt><dd className="text-ink">Transparency ✓ · Story sharing {app.agreedContentRights ? "✓" : "✗"}</dd></div>
      </dl>

      {app.familyUpdates.length ? (
        <section className="mt-5 rounded-2xl bg-paper p-4" aria-label="Family updates">
          <h3 className="text-sm font-semibold text-ink">Family updates ({app.familyUpdates.length})</h3>
          <ul className="mt-2 space-y-2 text-sm">
            {app.familyUpdates.map((u, i) => (
              <li key={i}><span className="text-ink-faint">{formatDate(u.postedAt, "short")}:</span> <span className="text-ink">{u.note}</span></li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="mt-5 space-y-4 border-t border-line pt-5">
        <ErrorSummary errors={errors} />
        {saved ? <Notice tone="success">{saved}</Notice> : null}
        <Field label="Internal notes" hint="Visible to administrators only.">
          <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </Field>
        <div className="flex flex-wrap gap-2">
          {app.status !== "approved" ? <Button disabled={busy} onClick={() => update("approved")}>Approve</Button> : null}
          {app.status === "submitted" ? <Button variant="secondary" disabled={busy} onClick={() => update("reviewing")}>Start review</Button> : null}
          {app.status !== "declined" && app.status !== "approved" ? <Button variant="secondary" disabled={busy} onClick={() => update("declined")}>Decline</Button> : null}
          {app.status === "approved" || app.status === "declined" ? <Button variant="ghost" disabled={busy} onClick={() => update(app.status)}>Save notes</Button> : null}
        </div>
        {portalHref ? (
          <div className="flex flex-wrap gap-2">
            <ButtonLink href={portalHref} variant="secondary" className="min-h-9 py-1.5">Open family portal</ButtonLink>
            <ButtonLink href={`/admin/cases/${app.caseSlug}`} variant="secondary" className="min-h-9 py-1.5">Edit case</ButtonLink>
          </div>
        ) : null}
      </div>
    </article>
  );
}

function ApplicationsInner() {
  const { data } = useAdmin();
  const params = useSearchParams();
  const router = useRouter();
  const [filter, setFilter] = useState<ApplicationStatus | "open" | "all">("open");
  if (!data) return <Loading />;

  const counts = {
    open: data.applications.filter((a) => a.status === "submitted" || a.status === "reviewing").length,
    all: data.applications.length,
    ...Object.fromEntries(APPLICATION_STATUSES.map((s) => [s, data.applications.filter((a) => a.status === s).length])),
  } as Record<string, number>;
  const list = data.applications
    .filter((a) => filter === "all" || (filter === "open" ? a.status === "submitted" || a.status === "reviewing" : a.status === filter))
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
  const selectedId = params.get("id") ?? list[0]?.id;
  const selected = data.applications.find((a) => a.id === selectedId) ?? null;

  return (
    <>
      <AdminPageHeader title="Applications" intro="Review intake, record notes and approve cases. All records are synthetic." />
      <div role="group" aria-label="Filter applications" className="mb-5 flex flex-wrap gap-2">
        {(["open", ...APPLICATION_STATUSES, "all"] as const).map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
            className={cn("rounded-full border px-3 py-1.5 text-sm font-semibold capitalize", filter === f ? "border-ink bg-ink text-white" : "border-line bg-surface text-ink-soft hover:text-ink")}
          >
            {f === "open" ? "Needs action" : f} <span className="opacity-70">{counts[f]}</span>
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <EmptyState title="No applications here" action={<ButtonLink href="/apply" variant="secondary">Submit a test application</ButtonLink>}>
          Try another filter, or submit one through the public form.
        </EmptyState>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
          <ul className="card h-fit divide-y divide-line overflow-hidden" aria-label="Application list">
            {list.map((a) => (
              <li key={a.id}>
                <button
                  type="button"
                  onClick={() => router.replace(`/admin/applications?id=${a.id}`, { scroll: false })}
                  aria-current={a.id === selected?.id ? "true" : undefined}
                  className={cn("flex w-full items-center justify-between gap-3 px-4 py-3 text-left", a.id === selected?.id ? "bg-brand-soft/60" : "hover:bg-paper")}
                >
                  <span className="min-w-0">
                    <span className="block font-semibold text-ink">{a.dogName}</span>
                    <span className="block truncate text-xs text-ink-faint">{a.contactName} · {formatDate(a.submittedAt, "short")}</span>
                  </span>
                  <ApplicationStatusBadge status={a.status} />
                </button>
              </li>
            ))}
          </ul>
          {selected ? <Detail key={selected.id} app={selected} /> : null}
        </div>
      )}
      <p className="mt-6 text-xs text-ink-faint">
        Applications submitted through <Link href="/apply" className="underline">the public form</Link> in demo mode exist only in this browser.
      </p>
    </>
  );
}

export default function ApplicationsPage() {
  return (
    <Suspense fallback={<Loading />}>
      <ApplicationsInner />
    </Suspense>
  );
}
