import type { Clinic } from "@/types/site";

/** Sample partner clinics for the demonstration deployment (not real partners). */
export const clinics: Clinic[] = [
  {
    id: "northgate-er",
    name: "Northgate Animal Emergency",
    town: "Alder Falls",
    kind: "24-hour emergency",
    partnerSince: "2025-07-01",
  },
  {
    id: "riverbend-specialists",
    name: "Riverbend Veterinary Specialists",
    town: "Cedar Hollow",
    kind: "specialty referral",
    partnerSince: "2025-08-15",
  },
  {
    id: "prairie-light",
    name: "Prairie Light 24-Hour Pet ER",
    town: "Millbrook",
    kind: "24-hour emergency",
    partnerSince: "2025-10-02",
  },
  {
    id: "ashford-family",
    name: "Ashford Family Animal Clinic",
    town: "Ashford",
    kind: "general practice",
    partnerSince: "2026-01-20",
  },
  {
    id: "kestrel-bay-referral",
    name: "Kestrel Bay Veterinary Referral",
    town: "Kestrel Bay",
    kind: "specialty referral",
    partnerSince: "2026-05-11",
  },
];
