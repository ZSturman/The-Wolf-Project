/**
 * Pure, immutable state transitions over a Dataset.
 *
 * The browser sandbox uses these directly; the connected (Firestore) API uses
 * the same validation schemas. Keeping the rules here makes them unit-testable
 * without a browser or database.
 */
import type {
  Application,
  ApplicationStatus,
  Dataset,
  DogCase,
  Donation,
  Post,
  SiteSettings,
} from "@/types/site";
import {
  applicationReviewSchema,
  applicationSchema,
  caseSchema,
  familyUpdateSchema,
  fieldErrors,
  postSchema,
  settingsSchema,
  simulatedDonationSchema,
} from "./validation";

export type Result<T> =
  | { ok: true; data: Dataset; value: T }
  | { ok: false; errors: Record<string, string> };

const fail = (message: string, field = "_form"): { ok: false; errors: Record<string, string> } => ({
  ok: false,
  errors: { [field]: message },
});

export interface Clock {
  now: () => Date;
  id: (prefix: string) => string;
  token: () => string;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

const palette = [
  { coat: "#6b4a32", accent: "#f6efe3", backdrop: "#dbe6d6" },
  { coat: "#2c2723", accent: "#efe6d6", backdrop: "#e9dfcd" },
  { coat: "#b78450", accent: "#fff9ef", backdrop: "#dde5ee" },
  { coat: "#8a8580", accent: "#faf6f0", backdrop: "#efe2da" },
];

/* ── Applications ───────────────────────────────────── */

export function submitApplication(ds: Dataset, input: unknown, clock: Clock): Result<Application> {
  if (!ds.settings.acceptingApplications) {
    return fail(ds.settings.closedMessage);
  }
  const parsed = applicationSchema.safeParse(input);
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error) };
  const now = clock.now().toISOString();
  const application: Application = {
    id: clock.id("app"),
    status: "submitted",
    submittedAt: now,
    updatedAt: now,
    contactName: parsed.data.contactName,
    contactEmail: parsed.data.contactEmail,
    contactPhone: parsed.data.contactPhone,
    contactZip: parsed.data.contactZip,
    dogName: parsed.data.dogName,
    dogBreed: parsed.data.dogBreed,
    dogAge: parsed.data.dogAge,
    situation: parsed.data.situation,
    urgency: parsed.data.urgency,
    clinicName: parsed.data.clinicName,
    estimateUsd: parsed.data.estimateUsd,
    agreedTransparency: true,
    agreedContentRights: parsed.data.agreedContentRights,
    familyUpdates: [],
    synthetic: true,
  };
  return {
    ok: true,
    value: application,
    data: { ...ds, applications: [application, ...ds.applications] },
  };
}

export function reviewApplication(
  ds: Dataset,
  id: string,
  input: { status: ApplicationStatus; adminNotes?: string },
  clock: Clock,
): Result<Application> {
  const parsed = applicationReviewSchema.safeParse(input);
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error) };
  const existing = ds.applications.find((a) => a.id === id);
  if (!existing) return fail("Application not found");

  const status = parsed.data.status as ApplicationStatus;
  const now = clock.now();
  const updated: Application = {
    ...existing,
    status,
    adminNotes: parsed.data.adminNotes ?? existing.adminNotes,
    updatedAt: now.toISOString(),
  };

  let cases = ds.cases;
  if (status === "approved" && !existing.portalToken) {
    let slug = slugify(existing.dogName) || "case";
    if (ds.cases.some((c) => c.slug === slug)) slug = `${slug}-${slugify(existing.id)}`;
    updated.caseSlug = slug;
    updated.portalToken = clock.token();
    const style = palette[ds.cases.length % palette.length];
    const draft: DogCase = {
      slug,
      name: existing.dogName,
      breed: existing.dogBreed || "Mixed breed",
      age: existing.dogAge || "Unknown",
      condition: "Under assessment",
      summary: `${existing.dogName}'s family applied for emergency support. Details will be added once the clinic confirms the treatment plan.`,
      clinicId: ds.clinics[0]?.id ?? "",
      region: "Bramble Valley",
      goalUsd: Math.max(100, existing.estimateUsd ?? 1000),
      raisedUsd: 0,
      status: "active",
      featured: false,
      art: { ...style, ears: "floppy" },
      updates: [
        {
          date: now.toISOString().slice(0, 10),
          title: "Application approved",
          body: "The case has been verified with the treating clinic.",
        },
      ],
      story: `${existing.dogName}'s case was created from an approved application in the demo sandbox.`,
      createdAt: now.toISOString().slice(0, 10),
      applicationId: existing.id,
    };
    cases = [draft, ...ds.cases];
  }

  return {
    ok: true,
    value: updated,
    data: {
      ...ds,
      cases,
      applications: ds.applications.map((a) => (a.id === id ? updated : a)),
    },
  };
}

export function addFamilyUpdate(
  ds: Dataset,
  caseSlug: string,
  token: string,
  input: unknown,
  clock: Clock,
): Result<Application> {
  const app = ds.applications.find((a) => a.caseSlug === caseSlug);
  if (!app || !app.portalToken || app.portalToken !== token) {
    return fail("This portal link is not valid.");
  }
  if (app.status !== "approved") return fail("This portal is not active.");
  const parsed = familyUpdateSchema.safeParse(input);
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error) };
  const updated: Application = {
    ...app,
    updatedAt: clock.now().toISOString(),
    familyUpdates: [
      ...app.familyUpdates,
      { postedAt: clock.now().toISOString(), note: parsed.data.note },
    ],
  };
  return {
    ok: true,
    value: updated,
    data: { ...ds, applications: ds.applications.map((a) => (a.id === app.id ? updated : a)) },
  };
}

/* ── Content ────────────────────────────────────────── */

export function upsertCase(ds: Dataset, input: unknown, originalSlug?: string): Result<DogCase> {
  const parsed = caseSchema.safeParse(input);
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error) };
  const entry = parsed.data as DogCase;
  if (!ds.clinics.some((c) => c.id === entry.clinicId)) return fail("Choose a partner clinic", "clinicId");
  const clash = ds.cases.some((c) => c.slug === entry.slug && c.slug !== originalSlug);
  if (clash) return fail("Another case already uses this slug", "slug");
  const exists = originalSlug ? ds.cases.some((c) => c.slug === originalSlug) : false;
  const cases = exists
    ? ds.cases.map((c) => (c.slug === originalSlug ? entry : c))
    : [entry, ...ds.cases];
  // Keep links from applications in sync when a slug changes.
  const applications =
    originalSlug && originalSlug !== entry.slug
      ? ds.applications.map((a) => (a.caseSlug === originalSlug ? { ...a, caseSlug: entry.slug } : a))
      : ds.applications;
  return { ok: true, value: entry, data: { ...ds, cases, applications } };
}

export function deleteCase(ds: Dataset, slug: string): Result<null> {
  if (!ds.cases.some((c) => c.slug === slug)) return fail("Case not found");
  if (ds.disbursements.some((d) => d.caseSlug === slug)) {
    return fail("Cases with recorded clinic payments can't be deleted. Mark them completed or memorial instead.");
  }
  return {
    ok: true,
    value: null,
    data: {
      ...ds,
      cases: ds.cases.filter((c) => c.slug !== slug),
      donations: ds.donations.map((d) => (d.caseSlug === slug ? { ...d, caseSlug: null } : d)),
    },
  };
}

export function upsertPost(ds: Dataset, input: unknown, originalSlug?: string): Result<Post> {
  const parsed = postSchema.safeParse(input);
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error) };
  const entry = parsed.data as Post;
  if (ds.posts.some((p) => p.slug === entry.slug && p.slug !== originalSlug)) {
    return fail("Another post already uses this slug", "slug");
  }
  const exists = originalSlug ? ds.posts.some((p) => p.slug === originalSlug) : false;
  const posts = exists
    ? ds.posts.map((p) => (p.slug === originalSlug ? entry : p))
    : [entry, ...ds.posts];
  return { ok: true, value: entry, data: { ...ds, posts } };
}

export function deletePost(ds: Dataset, slug: string): Result<null> {
  if (!ds.posts.some((p) => p.slug === slug)) return fail("Post not found");
  return { ok: true, value: null, data: { ...ds, posts: ds.posts.filter((p) => p.slug !== slug) } };
}

export function updateSettings(ds: Dataset, input: unknown): Result<SiteSettings> {
  const parsed = settingsSchema.safeParse(input);
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error) };
  return { ok: true, value: parsed.data, data: { ...ds, settings: parsed.data } };
}

/* ── Simulated giving ───────────────────────────────── */

export function recordSimulatedDonation(ds: Dataset, input: unknown, clock: Clock): Result<Donation> {
  const parsed = simulatedDonationSchema.safeParse(input);
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error) };
  const { amountUsd, kind, caseSlug } = parsed.data;
  const target = caseSlug ? ds.cases.find((c) => c.slug === caseSlug) : null;
  if (caseSlug && !target) return fail("Case not found", "caseSlug");
  if (target && target.status !== "active") return fail(`${target.name}'s case is no longer accepting gifts`, "caseSlug");
  const now = clock.now();
  const donation: Donation = {
    id: clock.id("don"),
    date: now.toISOString().slice(0, 10),
    amountUsd,
    kind,
    caseSlug: caseSlug ?? null,
    supporterLabel: "You (sandbox)",
    simulated: true,
  };
  const cases = target
    ? ds.cases.map((c) => {
        if (c.slug !== target.slug) return c;
        const raisedUsd = c.raisedUsd + amountUsd;
        const reached = raisedUsd >= c.goalUsd;
        return {
          ...c,
          raisedUsd,
          status: reached ? ("funded" as const) : c.status,
          updates: reached
            ? [
                ...c.updates,
                { date: donation.date, title: "Goal reached", body: "The full estimate is funded (simulated)." },
              ]
            : c.updates,
        };
      })
    : ds.cases;
  return { ok: true, value: donation, data: { ...ds, cases, donations: [...ds.donations, donation] } };
}
