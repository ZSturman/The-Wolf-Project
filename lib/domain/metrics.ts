import type { CaseStatus, Dataset, DogCase } from "@/types/site";

export function percent(raised: number, goal: number): number {
  if (!goal || goal <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((raised / goal) * 100)));
}

export const usd = (n: number, opts: { cents?: boolean } = {}) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: opts.cents ? 2 : 0,
    minimumFractionDigits: opts.cents ? 2 : 0,
  }).format(n);

export const compactUsd = (n: number) =>
  n >= 1000 ? `$${(n / 1000).toFixed(n >= 10_000 ? 0 : 1)}k` : usd(n);

export function formatDate(day: string, style: "short" | "long" = "long"): string {
  const d = new Date(day.length === 10 ? `${day}T12:00:00Z` : day);
  if (Number.isNaN(d.getTime())) return day;
  return d.toLocaleDateString("en-US", {
    timeZone: "UTC",
    month: style === "long" ? "long" : "short",
    day: "numeric",
    year: "numeric",
  });
}

export const OPEN_STATUSES: CaseStatus[] = ["active"];
export const SUPPORTED_STATUSES: CaseStatus[] = ["funded", "in-treatment", "completed", "memorial"];

export function sortCasesForDisplay(cases: readonly DogCase[]): DogCase[] {
  const rank: Record<CaseStatus, number> = {
    active: 0,
    funded: 1,
    "in-treatment": 2,
    completed: 3,
    memorial: 4,
  };
  return [...cases].sort(
    (a, b) =>
      Number(b.featured) - Number(a.featured) ||
      rank[a.status] - rank[b.status] ||
      b.createdAt.localeCompare(a.createdAt),
  );
}

export interface MonthPoint {
  month: string; // YYYY-MM
  label: string; // "Jan 26"
  total: number;
  monthly: number;
  oneTime: number;
}

export interface FundSummary {
  totalRaised: number;
  generalFund: number;
  caseDirected: number;
  totalDisbursed: number;
  donationCount: number;
  supporterCount: number;
  monthlySupporters: number;
  goal: number;
  goalPercent: number;
  casesHelped: number;
  activeCases: number;
  statusCounts: Record<CaseStatus, number>;
  months: MonthPoint[];
  averageGift: number;
}

function monthLabel(month: string): string {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1, 15));
  return d.toLocaleDateString("en-US", { month: "short", year: "2-digit", timeZone: "UTC" });
}

export function summarize(data: Pick<Dataset, "donations" | "disbursements" | "cases" | "settings">): FundSummary {
  const totalRaised = data.donations.reduce((s, d) => s + d.amountUsd, 0);
  const caseDirected = data.donations
    .filter((d) => d.caseSlug)
    .reduce((s, d) => s + d.amountUsd, 0);
  const totalDisbursed = data.disbursements.reduce((s, d) => s + d.amountUsd, 0);
  const supporters = new Set(data.donations.map((d) => d.supporterLabel));
  const monthlySupporters = new Set(
    data.donations.filter((d) => d.kind === "monthly").map((d) => d.supporterLabel),
  );
  const statusCounts: Record<CaseStatus, number> = {
    active: 0,
    funded: 0,
    "in-treatment": 0,
    completed: 0,
    memorial: 0,
  };
  for (const c of data.cases) statusCounts[c.status] += 1;

  const byMonth = new Map<string, MonthPoint>();
  for (const d of data.donations) {
    const month = d.date.slice(0, 7);
    const point =
      byMonth.get(month) ??
      { month, label: monthLabel(month), total: 0, monthly: 0, oneTime: 0 };
    point.total += d.amountUsd;
    if (d.kind === "monthly") point.monthly += d.amountUsd;
    else point.oneTime += d.amountUsd;
    byMonth.set(month, point);
  }
  const months = [...byMonth.values()].sort((a, b) => a.month.localeCompare(b.month));

  return {
    totalRaised,
    generalFund: totalRaised - caseDirected,
    caseDirected,
    totalDisbursed,
    donationCount: data.donations.length,
    supporterCount: supporters.size,
    monthlySupporters: monthlySupporters.size,
    goal: data.settings.fundGoalUsd,
    goalPercent: percent(totalRaised, data.settings.fundGoalUsd),
    casesHelped: data.cases.filter((c) => SUPPORTED_STATUSES.includes(c.status)).length,
    activeCases: statusCounts.active,
    statusCounts,
    months,
    averageGift: data.donations.length ? totalRaised / data.donations.length : 0,
  };
}
