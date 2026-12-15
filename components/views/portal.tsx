"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { ErrorSummary, Field } from "@/components/form";
import { Button, ButtonLink, CaseStatusBadge, EmptyState, Notice, Progress } from "@/components/ui";
import { addFamilyUpdate } from "@/lib/domain/actions";
import { formatDate } from "@/lib/domain/metrics";
import { useMode } from "@/lib/sandbox/mode-context";
import { currentDataset, mutate, useSandboxState } from "@/lib/sandbox/store";
import type { DogCase, FamilyUpdate } from "@/types/site";

interface PortalModel {
  caseEntry: DogCase | null;
  dogName: string;
  updates: FamilyUpdate[];
}

/**
 * Private family portal, opened from a tokenised link created on approval.
 * In demo mode, the token is checked against the browser sandbox.
 */
export function FamilyPortal({ caseSlug }: { caseSlug: string }) {
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const mode = useMode();
  const sandbox = useSandboxState();
  const [model, setModel] = useState<PortalModel | null | "invalid">(null);
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [posted, setPosted] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (mode === "demo") {
        const ds = await currentDataset();
        const app = ds.applications.find((a) => a.caseSlug === caseSlug);
        if (!app || app.portalToken !== token || app.status !== "approved") return "invalid" as const;
        return {
          caseEntry: ds.cases.find((c) => c.slug === caseSlug) ?? null,
          dogName: app.dogName,
          updates: app.familyUpdates,
        };
      }
      const res = await fetch(`/api/portal/${encodeURIComponent(caseSlug)}?token=${encodeURIComponent(token)}`);
      if (!res.ok) return "invalid" as const;
      return (await res.json()) as PortalModel;
    }
    load()
      .then((m) => !cancelled && setModel(m))
      .catch(() => !cancelled && setModel("invalid"));
    return () => {
      cancelled = true;
    };
  }, [caseSlug, token, mode, sandbox]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (mode === "demo") {
      const result = await mutate((ds, clock) => addFamilyUpdate(ds, caseSlug, token, { note }, clock));
      if (!result.ok) return setErrors(result.errors);
    } else {
      const res = await fetch(`/api/portal/${encodeURIComponent(caseSlug)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, note }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        return setErrors(body.errors ?? { _form: body.error ?? "Could not post the update." });
      }
    }
    setErrors({});
    setNote("");
    setPosted(true);
  }

  if (model === null) {
    return <p className="text-ink-soft" role="status">Checking your portal link…</p>;
  }
  if (model === "invalid") {
    return (
      <EmptyState title="This portal link isn't valid" action={<ButtonLink href="/portal/clover?token=demo-portal-clover" variant="secondary">Open the sample portal</ButtonLink>}>
        Portal links are created when an application is approved. They may stop working if the demo is reset.
      </EmptyState>
    );
  }

  const updates = [...model.updates].sort((a, b) => b.postedAt.localeCompare(a.postedAt));
  return (
    <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
      <div className="space-y-6">
        <form onSubmit={submit} noValidate className="card space-y-4 p-5 sm:p-6">
          <h2 className="font-semibold text-ink">Share an update about {model.dogName}</h2>
          <ErrorSummary errors={errors} />
          {posted ? <Notice tone="success">{mode === "demo" ? "Update posted to your demo sandbox." : "Update posted."}</Notice> : null}
          <Field label="Update" required error={errors.note} hint="Coordinators review updates before they appear on the public case page.">
            <textarea rows={4} value={note} onChange={(e) => { setNote(e.target.value); setPosted(false); }} />
          </Field>
          <Button type="submit">Post update</Button>
        </form>

        <section aria-labelledby="history-h">
          <h2 id="history-h" className="font-semibold text-ink">Your updates</h2>
          {updates.length ? (
            <ol className="mt-4 space-y-3">
              {updates.map((u, i) => (
                <li key={`${u.postedAt}-${i}`} className="card p-4">
                  <p className="text-xs text-ink-faint">{formatDate(u.postedAt)}</p>
                  <p className="mt-1 text-ink">{u.note}</p>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-3 text-sm text-ink-soft">No updates yet.</p>
          )}
        </section>
      </div>

      {model.caseEntry ? (
        <aside className="card h-fit p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="display text-2xl text-ink">{model.caseEntry.name}</p>
            <CaseStatusBadge status={model.caseEntry.status} />
          </div>
          <div className="mt-4">
            <Progress raised={model.caseEntry.raisedUsd} goal={model.caseEntry.goalUsd} />
          </div>
          <Link href={`/cases/${model.caseEntry.slug}`} className="mt-4 inline-block text-sm font-semibold text-brand underline underline-offset-4">
            View public case page
          </Link>
        </aside>
      ) : null}
    </div>
  );
}
