"use client";

import { useId, useState } from "react";
import type { MonthPoint } from "@/lib/domain/metrics";
import { compactUsd, usd } from "@/lib/domain/metrics";
import type { FundAllocation } from "@/types/site";
import { cn } from "@/lib/cn";

/* Colours come from validated categorical slots defined in globals.css. */
const SERIES = {
  monthly: "var(--color-series-1)",
  oneTime: "var(--color-series-2)",
};
const ALLOCATION = ["var(--color-series-1)", "var(--color-series-2)", "var(--color-series-3)"];

function niceMax(value: number) {
  if (value <= 0) return 100;
  const pow = Math.pow(10, Math.floor(Math.log10(value)));
  const steps = [1, 2, 2.5, 5, 10];
  for (const s of steps) if (s * pow >= value) return s * pow;
  return 10 * pow;
}

function Legend({ items }: { items: { label: string; color: string }[] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-soft">
      {items.map((i) => (
        <li key={i.label} className="flex items-center gap-1.5">
          <span aria-hidden="true" className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: i.color }} />
          {i.label}
        </li>
      ))}
    </ul>
  );
}

function ViewToggle({ table, onChange }: { table: boolean; onChange: (v: boolean) => void }) {
  return (
    <div role="group" aria-label="Chart view" className="inline-flex rounded-full border border-line p-0.5 text-xs font-semibold">
      {[
        { label: "Chart", value: false },
        { label: "Table", value: true },
      ].map((o) => (
        <button
          key={o.label}
          type="button"
          aria-pressed={table === o.value}
          onClick={() => onChange(o.value)}
          className={cn("rounded-full px-3 py-1", table === o.value ? "bg-ink text-white" : "text-ink-soft hover:text-ink")}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Stacked monthly bars: monthly supporters + one-time gifts. */
export function MonthlyGivingChart({ months, title = "Simulated giving by month" }: { months: MonthPoint[]; title?: string }) {
  const [table, setTable] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const headingId = useId();
  const W = 720;
  const H = 260;
  const pad = { top: 12, right: 8, bottom: 28, left: 48 };
  const innerW = W - pad.left - pad.right;
  const innerH = H - pad.top - pad.bottom;
  const max = niceMax(Math.max(...months.map((m) => m.total), 0));
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * max);
  const slot = innerW / Math.max(months.length, 1);
  const barW = Math.min(28, slot * 0.62);
  const y = (v: number) => pad.top + innerH - (v / max) * innerH;
  const active = hover !== null ? months[hover] : null;

  return (
    <figure className="card p-5" aria-labelledby={headingId}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <figcaption id={headingId} className="font-semibold text-ink">{title}</figcaption>
          <div className="mt-2">
            <Legend items={[{ label: "Monthly supporters", color: SERIES.monthly }, { label: "One-time gifts", color: SERIES.oneTime }]} />
          </div>
        </div>
        <ViewToggle table={table} onChange={setTable} />
      </div>

      {table ? (
        <div className="mt-4 max-h-80 overflow-auto">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">{title}</caption>
            <thead className="sticky top-0 bg-surface text-xs uppercase tracking-wider text-ink-faint">
              <tr>
                <th scope="col" className="py-2">Month</th>
                <th scope="col" className="py-2 text-right">Monthly</th>
                <th scope="col" className="py-2 text-right">One-time</th>
                <th scope="col" className="py-2 text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {months.map((m) => (
                <tr key={m.month} className="border-t border-line">
                  <th scope="row" className="py-2 font-medium text-ink">{m.label}</th>
                  <td className="py-2 text-right tabular-nums">{usd(m.monthly)}</td>
                  <td className="py-2 text-right tabular-nums">{usd(m.oneTime)}</td>
                  <td className="py-2 text-right font-semibold tabular-nums">{usd(m.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="relative mt-4">
          <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`${title}. Use the table view for exact values.`}>
            {ticks.map((t) => (
              <g key={t}>
                <line x1={pad.left} x2={W - pad.right} y1={y(t)} y2={y(t)} stroke="var(--color-line)" strokeWidth="1" />
                <text x={pad.left - 8} y={y(t)} textAnchor="end" dominantBaseline="middle" fontSize="11" fill="var(--color-ink-faint)">
                  {compactUsd(t)}
                </text>
              </g>
            ))}
            {months.map((m, i) => {
              const cx = pad.left + slot * i + slot / 2;
              const x = cx - barW / 2;
              const hMonthly = (m.monthly / max) * innerH;
              const hOne = (m.oneTime / max) * innerH;
              const gap = hMonthly > 0 && hOne > 0 ? 2 : 0;
              const showLabel = months.length <= 12 || i % 2 === 0 || i === months.length - 1;
              return (
                <g
                  key={m.month}
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(null)}
                  opacity={hover === null || hover === i ? 1 : 0.45}
                >
                  <rect x={pad.left + slot * i} y={pad.top} width={slot} height={innerH} fill="transparent" />
                  <rect x={x} y={y(m.monthly)} width={barW} height={Math.max(hMonthly, 0)} fill={SERIES.monthly} rx={hOne > 0 ? 0 : 4} />
                  {hOne > 0 ? (
                    <path
                      d={`M${x},${y(m.monthly) - gap} v${-(hOne - gap - 4)} a4,4 0 0 1 4,-4 h${barW - 8} a4,4 0 0 1 4,4 v${hOne - gap - 4} z`}
                      fill={SERIES.oneTime}
                    />
                  ) : null}
                  {showLabel ? (
                    <text x={cx} y={H - 8} textAnchor="middle" fontSize="11" fill="var(--color-ink-faint)">
                      {m.label}
                    </text>
                  ) : null}
                </g>
              );
            })}
          </svg>
          {active ? (
            <div
              className="pointer-events-none absolute top-2 rounded-xl border border-line bg-surface px-3 py-2 text-xs shadow-lg"
              style={{
                left: `${((pad.left + slot * (hover ?? 0) + slot / 2) / W) * 100}%`,
                transform: (hover ?? 0) > months.length / 2 ? "translateX(-105%)" : "translateX(5%)",
              }}
            >
              <p className="font-bold text-ink">{active.label}</p>
              <p className="mt-1 text-ink-soft">Monthly: {usd(active.monthly)}</p>
              <p className="text-ink-soft">One-time: {usd(active.oneTime)}</p>
              <p className="mt-1 font-semibold text-ink">Total: {usd(active.total)}</p>
            </div>
          ) : null}
        </div>
      )}
    </figure>
  );
}

/** Single stacked bar showing how each dollar is allocated. */
export function AllocationBar({ allocation }: { allocation: FundAllocation[] }) {
  return (
    <div>
      <div className="flex h-4 w-full gap-[2px] overflow-hidden rounded-full" role="img" aria-label={allocation.map((a) => `${a.category} ${a.percentage}%`).join(", ")}>
        {allocation.map((a, i) => (
          <div key={a.category} style={{ width: `${a.percentage}%`, background: ALLOCATION[i % ALLOCATION.length] }} />
        ))}
      </div>
      <ul className="mt-4 grid gap-3 sm:grid-cols-3">
        {allocation.map((a, i) => (
          <li key={a.category} className="flex gap-3">
            <span aria-hidden="true" className="mt-1 h-3 w-3 shrink-0 rounded-sm" style={{ background: ALLOCATION[i % ALLOCATION.length] }} />
            <span>
              <span className="block text-sm font-semibold text-ink">
                {a.percentage}% · {a.category}
              </span>
              <span className="block text-sm text-ink-soft">{a.description}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
