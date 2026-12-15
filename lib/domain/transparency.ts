import { summarize, type FundSummary } from "./metrics";
import type { Dataset, Disbursement, Donation, FundAllocation } from "@/types/site";

export interface TransparencyModel {
  summary: FundSummary;
  allocation: FundAllocation[];
  disbursements: Disbursement[];
  recentDonations: Donation[];
  caseNames: Record<string, string>;
}

export function buildTransparencyModel(ds: Pick<Dataset, "donations" | "disbursements" | "cases" | "settings">): TransparencyModel {
  return {
    summary: summarize(ds),
    allocation: ds.settings.fundAllocation,
    disbursements: [...ds.disbursements].sort((a, b) => b.date.localeCompare(a.date)),
    recentDonations: [...ds.donations].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)).slice(0, 12),
    caseNames: Object.fromEntries(ds.cases.map((c) => [c.slug, c.name])),
  };
}
