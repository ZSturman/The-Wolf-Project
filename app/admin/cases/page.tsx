"use client";

import Link from "next/link";
import { useState } from "react";
import { AdminPageHeader, Loading } from "@/components/admin/admin-shell";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { ButtonLink, CaseStatusBadge, EmptyState, Notice } from "@/components/ui";
import { useAdmin } from "@/lib/admin/admin-data";
import { percent, sortCasesForDisplay, usd } from "@/lib/domain/metrics";

export default function AdminCasesPage() {
  const { data, run } = useAdmin();
  const [pending, setPending] = useState<string | null>(null);
  const [message, setMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  if (!data) return <Loading />;
  const cases = sortCasesForDisplay(data.cases);

  async function confirmDelete() {
    if (!pending) return;
    const r = await run({ type: "deleteCase", slug: pending });
    setMessage(r.ok ? { tone: "success", text: "Case deleted." } : { tone: "error", text: Object.values(r.errors)[0] });
    setPending(null);
  }

  return (
    <>
      <AdminPageHeader title="Cases" intro="Create, edit and retire fundraising cases." actions={<ButtonLink href="/admin/cases/new">New case</ButtonLink>} />
      {message ? <Notice tone={message.tone} className="mb-4">{message.text}</Notice> : null}
      {cases.length === 0 ? (
        <EmptyState title="No cases yet" action={<ButtonLink href="/admin/cases/new">Create the first case</ButtonLink>} />
      ) : (
        <div className="card overflow-x-auto" tabIndex={0} role="region" aria-label="Cases table (scrollable)">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead className="border-b border-line text-xs uppercase tracking-wider text-ink-faint">
              <tr>
                <th scope="col" className="px-4 py-3">Dog</th>
                <th scope="col" className="px-4 py-3">Status</th>
                <th scope="col" className="px-4 py-3 text-right">Raised</th>
                <th scope="col" className="px-4 py-3 text-right">Goal</th>
                <th scope="col" className="px-4 py-3"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {cases.map((c) => (
                <tr key={c.slug} className="border-b border-line last:border-0">
                  <td className="px-4 py-3">
                    <Link href={`/admin/cases/${c.slug}`} className="font-semibold text-ink hover:text-brand">{c.name}</Link>
                    <span className="block text-xs text-ink-faint">{c.condition}{c.featured ? " · Featured" : ""}</span>
                  </td>
                  <td className="px-4 py-3"><CaseStatusBadge status={c.status} /></td>
                  <td className="px-4 py-3 text-right tabular-nums">{usd(c.raisedUsd)} <span className="text-xs text-ink-faint">({percent(c.raisedUsd, c.goalUsd)}%)</span></td>
                  <td className="px-4 py-3 text-right tabular-nums">{usd(c.goalUsd)}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-3">
                      <Link href={`/cases/${c.slug}`} className="text-brand underline-offset-4 hover:underline">View<span className="sr-only"> {c.name}</span></Link>
                      <Link href={`/admin/cases/${c.slug}`} className="text-brand underline-offset-4 hover:underline">Edit<span className="sr-only"> {c.name}</span></Link>
                      <button type="button" onClick={() => setPending(c.slug)} className="text-red-700 underline-offset-4 hover:underline">
                        Delete<span className="sr-only"> {c.name}</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <ConfirmDialog
        open={pending !== null}
        title="Delete this case?"
        message="Cases with recorded clinic payments can't be deleted; mark them completed or memorial instead."
        confirmLabel="Delete case"
        onConfirm={confirmDelete}
        onCancel={() => setPending(null)}
      />
    </>
  );
}
