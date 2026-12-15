/**
 * Domain model for the Tallgrass Lifeline demonstration.
 *
 * Every record in the demo dataset is fictional. See data/demo/README.md.
 */

/* ── Cases ──────────────────────────────────────────── */

export type CaseStatus =
  | "active"
  | "funded"
  | "in-treatment"
  | "completed"
  | "memorial";

export const CASE_STATUSES: readonly CaseStatus[] = [
  "active",
  "funded",
  "in-treatment",
  "completed",
  "memorial",
];

export interface CaseUpdate {
  date: string;
  title: string;
  body: string;
}

/** Parameters for the original, generated dog illustration. */
export interface DogArt {
  coat: string;
  accent: string;
  backdrop: string;
  ears: "pointed" | "floppy" | "rose";
}

export interface DogCase {
  slug: string;
  name: string;
  breed: string;
  age: string;
  summary: string;
  condition: string;
  clinicId: string;
  region: string;
  goalUsd: number;
  raisedUsd: number;
  status: CaseStatus;
  featured: boolean;
  urgencyLabel?: string;
  art: DogArt;
  updates: CaseUpdate[];
  /** Markdoc body. */
  story: string;
  createdAt: string;
  /** Set when the case originated from an approved application. */
  applicationId?: string;
}

/* ── Journal posts ──────────────────────────────────── */

export type PostCategory =
  | "emergency-signs"
  | "case-updates"
  | "clinic-notes"
  | "behind-the-build";

export const POST_CATEGORIES: Record<PostCategory, string> = {
  "emergency-signs": "Emergency signs",
  "case-updates": "Case updates",
  "clinic-notes": "Clinic notes",
  "behind-the-build": "Behind the build",
};

export interface Post {
  slug: string;
  title: string;
  excerpt: string;
  category: PostCategory;
  author: string;
  publishedAt: string;
  featured: boolean;
  readingMinutes: number;
  /** Markdoc body. */
  body: string;
}

/* ── Partner clinics ────────────────────────────────── */

export interface Clinic {
  id: string;
  name: string;
  town: string;
  kind: "24-hour emergency" | "specialty referral" | "general practice";
  partnerSince: string;
}

/* ── Money (all simulated) ──────────────────────────── */

export interface Donation {
  id: string;
  date: string;
  amountUsd: number;
  kind: "one-time" | "monthly";
  /** null = general lifeline fund */
  caseSlug: string | null;
  /** Always a generated label such as "Supporter 1042" — never a real name. */
  supporterLabel: string;
  simulated: true;
}

export interface Disbursement {
  id: string;
  date: string;
  caseSlug: string;
  clinicId: string;
  amountUsd: number;
  purpose: string;
}

export interface FundAllocation {
  category: string;
  description: string;
  percentage: number;
}

/* ── Applications (intake) ──────────────────────────── */

export type ApplicationStatus =
  | "submitted"
  | "reviewing"
  | "approved"
  | "declined";

export const APPLICATION_STATUSES: readonly ApplicationStatus[] = [
  "submitted",
  "reviewing",
  "approved",
  "declined",
];

export type Urgency = "immediate" | "within-24h" | "within-week" | "uncertain";

export interface FamilyUpdate {
  postedAt: string;
  note: string;
}

export interface Application {
  id: string;
  status: ApplicationStatus;
  submittedAt: string;
  updatedAt: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  contactZip: string;
  dogName: string;
  dogBreed: string;
  dogAge: string;
  situation: string;
  urgency: Urgency;
  clinicName: string;
  estimateUsd: number | null;
  agreedTransparency: boolean;
  agreedContentRights: boolean;
  adminNotes?: string;
  caseSlug?: string;
  portalToken?: string;
  familyUpdates: FamilyUpdate[];
  /** True for every record in this demonstration. */
  synthetic: true;
}

/* ── Settings ───────────────────────────────────────── */

export interface SiteSettings {
  acceptingApplications: boolean;
  closedMessage: string;
  fundGoalUsd: number;
  phaseLabel: string;
  fundAllocation: FundAllocation[];
}

/* ── Aggregate dataset ──────────────────────────────── */

export interface Dataset {
  version: number;
  generatedFor: string;
  settings: SiteSettings;
  clinics: Clinic[];
  cases: DogCase[];
  posts: Post[];
  applications: Application[];
  donations: Donation[];
  disbursements: Disbursement[];
}
