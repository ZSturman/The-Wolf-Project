"use client";

import Link from "next/link";
import { AdminPageHeader, Loading } from "@/components/admin/admin-shell";
import { MonthlyGivingChart } from "@/components/charts";
import { ApplicationStatusBadge, Button, ButtonLink, Notice, Progress } from "@/components/ui";
import { useAdmin } from "@/lib/admin/admin-data";
import { formatDate, summarize, usd } from "@/lib/domain/metrics";

export default function AdminDashboard() {
  const { data, mode, reset } = useAdmin();
  if (!data) return <Loading />;

  const s = summarize(data);
  const queue = data.applications.filter((a) => a.status === "submitted" || a.status === "reviewing");
  const open = data.cases.filter((c) => c.status === "active");
  const tiles = [
    { label: "Awaiting review", value: String(queue.length), href: "/admin/applications" },
    { label: "Open cases", value: String(open.length), href: "/admin/cases" },
    { label: "Raised (simulated)", value: usd(s.totalRaised), href: "/transparency" },
    { label: "Paid to clinics", value: usd(s.totalDisbursed), href: "/transparency" },
  ];

  return (
    <>
      <AdminPageHeader
        title="Dashboard"
        intro="An overview of intake, open cases and fundraising."
        actions={mode === "demo" ? <Button variant="secondary" onClick={reset}>Reset demo data</Button> : null}
      />
      {mode === "demo" ? (
        <Notice tone="demo" className="mb-6">
          You&apos;re using the demo admin. No sign-in is required because every change is saved only in this browser.
          The server is read-only.
        </Notice>
      ) : null}

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {tiles.map((t) => (
          <li key={t.label}>
            <Link href={t.href} className="card block p-5 transition-colors hover:border-brand/40">
              <span className="block text-sm text-ink-soft">{t.label}</span>
              <span className="display mt-2 block text-3xl text-ink">{t.value}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <MonthlyGivingChart months={s.months.slice(-12)} title="Giving, last 12 months (simulated)" />
        <section className="card p-5" aria-labelledby="queue-h">
          <div className="flex items-center justify-between">
            <h2 id="queue-h" className="font-semibold text-ink">Review queue</h2>
            <Link href="/admin/applications" className="text-sm font-semibold text-brand underline underline-offset-4">Open queue</Link>
          </div>
          {queue.length ? (
            <ul className="mt-4 divide-y divide-line">
              {queue.slice(0, 5).map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-3 py-3">
                  <span className="min-w-0">
                    <Link href={`/admin/applications?id=${a.id}`} className="font-semibold text-ink hover:text-brand">{a.dogName}</Link>
                    <span className="block truncate text-xs text-ink-faint">{formatDate(a.submittedAt, "short")} · {a.clinicName || "No clinic"}</span>
                  </span>
                  <ApplicationStatusBadge status={a.status} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-ink-soft">Nothing waiting. <Link className="font-semibold text-brand underline" href="/apply">Submit a test application</Link>.</p>
          )}
        </section>
      </div>

      <section className="card mt-6 p-5" aria-labelledby="open-h">
        <div className="flex items-center justify-between">
          <h2 id="open-h" className="font-semibold text-ink">Open cases</h2>
          <ButtonLink href="/admin/cases/new" variant="secondary" className="min-h-9 py-1.5">New case</ButtonLink>
        </div>
        <ul className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {open.map((c) => (
            <li key={c.slug} className="rounded-2xl border border-line p-4">
              <Link href={`/admin/cases/${c.slug}`} className="font-semibold text-ink hover:text-brand">{c.name}</Link>
              <p className="mb-3 text-xs text-ink-faint">{c.condition}</p>
              <Progress raised={c.raisedUsd} goal={c.goalUsd} size="sm" label={`${c.name}: funding progress`} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
