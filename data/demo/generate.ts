import type { DogCase, Disbursement, Donation } from "@/types/site";

/** Fixed reference date so the dataset is identical on every run. */
export const DATASET_AS_OF = "2026-12-01";
export const DATASET_SEED = 20261201;

/** mulberry32 — tiny, fast, deterministic PRNG. Returns floats in [0, 1). */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const DAY_MS = 86_400_000;

function toDay(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

function dayMs(day: string): number {
  return Date.parse(`${day}T00:00:00.000Z`);
}

function pick<T>(rand: () => number, items: readonly T[]): T {
  return items[Math.floor(rand() * items.length)];
}

const CASE_TIERS = [25, 25, 35, 50, 50, 75, 100, 100, 150, 250, 500] as const;
const GENERAL_TIERS = [20, 25, 40, 50, 60, 100, 120, 250] as const;
const MONTHLY_TIERS = [10, 15, 20, 25, 35, 50] as const;

type DraftDonation = Omit<Donation, "id">;

/**
 * Generates simulated donations and clinic disbursements.
 *
 * Invariants (verified by tests):
 * - For every case, the sum of its donations equals `raisedUsd`.
 * - No donation is dated after DATASET_AS_OF.
 * - Each funded/in-treatment/completed/memorial case has exactly one disbursement
 *   to its clinic, equal to the amount raised.
 */
export function generateMoney(cases: readonly DogCase[], seed = DATASET_SEED) {
  const rand = mulberry32(seed);
  const asOf = dayMs(DATASET_AS_OF);
  const start = dayMs("2025-07-01");
  let supporterCounter = 1000;
  const nextSupporter = () => `Supporter ${++supporterCounter}`;
  const pool: string[] = [];
  const supporter = () => {
    if (pool.length > 20 && rand() < 0.35) return pick(rand, pool);
    const label = nextSupporter();
    pool.push(label);
    return label;
  };

  const drafts: DraftDonation[] = [];
  const disbursements: Omit<Disbursement, "id">[] = [];

  for (const entry of cases) {
    const opened = dayMs(entry.createdAt);
    const windowEnd = Math.min(opened + 28 * DAY_MS, asOf);
    let remaining = entry.raisedUsd;
    let lastDate = opened;
    while (remaining > 0) {
      const tier = pick(rand, CASE_TIERS);
      const amount = remaining - tier < 25 ? remaining : tier;
      // Front-load giving: most money arrives in the first days of a case.
      const offset = Math.pow(rand(), 2.2) * (windowEnd - opened);
      const date = opened + Math.floor(offset / DAY_MS) * DAY_MS;
      lastDate = Math.max(lastDate, date);
      drafts.push({
        date: toDay(date),
        amountUsd: amount,
        kind: "one-time",
        caseSlug: entry.slug,
        supporterLabel: supporter(),
        simulated: true,
      });
      remaining -= amount;
    }
    if (["funded", "in-treatment", "completed", "memorial"].includes(entry.status)) {
      disbursements.push({
        date: toDay(lastDate + DAY_MS),
        caseSlug: entry.slug,
        clinicId: entry.clinicId,
        amountUsd: entry.raisedUsd,
        purpose:
          entry.status === "memorial"
            ? "Critical care (memorial case)"
            : `Treatment: ${entry.condition}`,
      });
    }
  }

  // Monthly supporters to the general fund.
  for (let i = 0; i < 46; i++) {
    const begin = start + Math.floor(rand() * (asOf - start - 20 * DAY_MS));
    const amount = pick(rand, MONTHLY_TIERS);
    const label = nextSupporter();
    const cancelAfter = rand() < 0.25 ? 2 + Math.floor(rand() * 6) : Infinity;
    let count = 0;
    for (let t = begin; t <= asOf && count < cancelAfter; t += 30 * DAY_MS, count++) {
      drafts.push({
        date: toDay(t),
        amountUsd: amount,
        kind: "monthly",
        caseSlug: null,
        supporterLabel: label,
        simulated: true,
      });
    }
  }

  // One-time general fund gifts, gently growing over time.
  for (let t = start; t <= asOf; t += DAY_MS) {
    const progress = (t - start) / (asOf - start);
    if (rand() < 0.12 + progress * 0.18) {
      drafts.push({
        date: toDay(t),
        amountUsd: pick(rand, GENERAL_TIERS),
        kind: "one-time",
        caseSlug: null,
        supporterLabel: supporter(),
        simulated: true,
      });
    }
  }

  drafts.sort(
    (a, b) =>
      a.date.localeCompare(b.date) ||
      (a.caseSlug ?? "").localeCompare(b.caseSlug ?? "") ||
      a.supporterLabel.localeCompare(b.supporterLabel) ||
      a.amountUsd - b.amountUsd,
  );
  disbursements.sort((a, b) => a.date.localeCompare(b.date));

  const donations: Donation[] = drafts.map((d, i) => ({
    id: `don-${String(i + 1).padStart(5, "0")}`,
    ...d,
  }));

  return {
    donations,
    disbursements: disbursements.map((d, i) => ({
      id: `dsb-${String(i + 1).padStart(3, "0")}`,
      ...d,
    })),
  };
}
