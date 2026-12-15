"use client";

import Link from "next/link";
import { AllocationBar, MonthlyGivingChart } from "@/components/charts";
import { caseStatusLabel } from "@/components/ui";
import { formatDate, usd } from "@/lib/domain/metrics";
import { buildTransparencyModel, type TransparencyModel } from "@/lib/domain/transparency";
import { useOverlay } from "@/lib/sandbox/mode-context";
import { CASE_STATUSES, type Clinic } from "@/types/site";

export function TransparencyDashboard({ model: serverModel, clinics }: { model: TransparencyModel; clinics: Clinic[] }) {
  const model = useOverlay(serverModel, (ds) => buildTransparencyModel(ds));
  const s = model.summary;
  const clinicName = (id: string) => clinics.find((c) => c.id === id)?.name ?? id;
  const tiles = [
    { label: "Raised (simulated)", value: usd(s.totalRaised), note: `${s.goalPercent}% of ${usd(s.goal)} goal` },
    { label: "Paid to clinics", value: usd(s.totalDisbursed), note: `${model.disbursements.length} payments` },
    { label: "Supporters", value: s.supporterCount.toLocaleString("en-US"), note: `${s.monthlySupporters} give monthly` },
    { label: "Average gift", value: usd(s.averageGift), note: `${s.donationCount.toLocaleString("en-US")} gifts` },
  ];

  return (
    <div className="space-y-8">
      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label} className="card p-5">
            <dt className="text-sm text-ink-soft">{t.label}</dt>
            <dd className="display mt-2 text-3xl text-ink">{t.value}</dd>
            <dd className="mt-1 text-xs text-ink-faint">{t.note}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <MonthlyGivingChart months={s.months} />
        <section className="card min-w-0 p-5" aria-labelledby="status-h">
          <h2 id="status-h" className="font-semibold text-ink">Cases by status</h2>
          <ul className="mt-4 space-y-3">
            {CASE_STATUSES.map((st) => {
              const count = s.statusCounts[st];
              const total = Object.values(s.statusCounts).reduce((a, b) => a + b, 0) || 1;
              return (
                <li key={st}>
                  <div className="flex justify-between text-sm">
                    <span className="text-ink">{caseStatusLabel(st)}</span>
                    <span className="font-semibold tabular-nums text-ink">{count}</span>
                  </div>
                  <div className="mt-1 h-2 rounded-full bg-line" aria-hidden="true">
                    <div className="h-2 rounded-full bg-brand" style={{ width: `${(count / total) * 100}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="mt-5 text-sm text-ink-soft">
            {usd(s.caseDirected)} was given to specific cases and {usd(s.generalFund)} to the general fund.
          </p>
        </section>
      </div>

      <section className="card p-5 sm:p-6" aria-labelledby="alloc-h">
        <h2 id="alloc-h" className="font-semibold text-ink">Where each dollar goes</h2>
        <div className="mt-4">
          <AllocationBar allocation={model.allocation} />
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card min-w-0 p-5 sm:p-6" aria-labelledby="payments-h">
          <h2 id="payments-h" className="font-semibold text-ink">Clinic payments</h2>
          <div className="mt-4 overflow-x-auto" tabIndex={0} role="region" aria-label="Clinic payments (scrollable)">
            <table className="w-full min-w-[28rem] text-left text-sm">
              <thead className="text-xs uppercase tracking-wider text-ink-faint">
                <tr>
                  <th scope="col" className="pb-2">Date</th>
                  <th scope="col" className="pb-2">Case</th>
                  <th scope="col" className="pb-2">Clinic</th>
                  <th scope="col" className="pb-2 text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {model.disbursements.map((d) => (
                  <tr key={d.id} className="border-t border-line">
                    <td className="py-2.5 whitespace-nowrap text-ink-soft">{formatDate(d.date, "short")}</td>
                    <td className="py-2.5">
                      <Link href={`/cases/${d.caseSlug}`} className="font-medium text-brand hover:underline">
                        {model.caseNames[d.caseSlug] ?? d.caseSlug}
                      </Link>
                    </td>
                    <td className="py-2.5 text-ink-soft">{clinicName(d.clinicId)}</td>
                    <td className="py-2.5 text-right font-semibold tabular-nums text-ink">{usd(d.amountUsd)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="card min-w-0 p-5 sm:p-6" aria-labelledby="recent-h">
          <h2 id="recent-h" className="font-semibold text-ink">Most recent gifts</h2>
          <p className="mt-1 text-xs text-ink-faint">Supporter labels are generated — no names are ever shown or stored.</p>
          <ul className="mt-4 divide-y divide-line text-sm">
            {model.recentDonations.map((d) => (
              <li key={d.id} className="flex items-center justify-between gap-3 py-2.5">
                <span>
                  <span className="font-medium text-ink">{d.supporterLabel}</span>
                  <span className="block text-xs text-ink-faint">
                    {formatDate(d.date, "short")} · {d.kind === "monthly" ? "Monthly" : "One-time"} ·{" "}
                    {d.caseSlug ? (model.caseNames[d.caseSlug] ?? "Case") : "General fund"}
                  </span>
                </span>
                <span className="font-semibold tabular-nums text-ink">{usd(d.amountUsd)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
