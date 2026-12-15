import type { Dataset, SiteSettings } from "@/types/site";
import { applications } from "./applications";
import { cases } from "./cases";
import { clinics } from "./clinics";
import { DATASET_AS_OF, generateMoney } from "./generate";
import { posts } from "./posts";

export const DATASET_VERSION = 1;

export const defaultSettings: SiteSettings = {
  acceptingApplications: true,
  closedMessage:
    "The lifeline is paused while we replenish the fund. Partner clinics can still refer families directly.",
  fundGoalUsd: 60000,
  phaseLabel: "Pilot year",
  fundAllocation: [
    {
      category: "Emergency treatment",
      description: "Payments made directly to partner clinics for approved cases.",
      percentage: 85,
    },
    {
      category: "Case coordination",
      description: "Verifying estimates, supporting families and reporting outcomes.",
      percentage: 10,
    },
    {
      category: "Prevention education",
      description: "Free resources on recognising emergencies early.",
      percentage: 5,
    },
  ],
};

let cached: Dataset | null = null;

/**
 * Builds the complete, deterministic demonstration dataset.
 * The result is deep-frozen-by-convention: callers must clone before mutating.
 */
export function buildDemoDataset(): Dataset {
  if (cached) return cached;
  const { donations, disbursements } = generateMoney(cases);
  cached = {
    version: DATASET_VERSION,
    generatedFor: DATASET_AS_OF,
    settings: defaultSettings,
    clinics,
    cases,
    posts,
    applications,
    donations,
    disbursements,
  };
  return cached;
}
