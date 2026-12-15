import { z } from "zod";
import {
  APPLICATION_STATUSES,
  CASE_STATUSES,
  POST_CATEGORIES,
  type PostCategory,
} from "@/types/site";

// The site's Content Security Policy forbids eval; tell Zod not to probe for it.
z.config({ jitless: true });

const trimmed = (max: number) => z.string().trim().max(max);
const required = (label: string, max: number) =>
  z.string().trim().min(1, `${label} is required`).max(max, `${label} is too long`);

export const slugSchema = z
  .string()
  .trim()
  .min(2, "Slug must be at least 2 characters")
  .max(60, "Slug is too long")
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single hyphens");

/* ── Intake application ─────────────────────────────── */

export const applicationStep1Schema = z.object({
  contactName: required("Your name", 120),
  contactEmail: z.string().trim().max(254).pipe(z.email("Enter a valid email address")),
  contactPhone: trimmed(40),
  contactZip: trimmed(12),
  dogName: required("Your dog's name", 80),
  dogBreed: trimmed(120),
  dogAge: trimmed(40),
});

export const applicationStep2Schema = z.object({
  situation: z
    .string()
    .trim()
    .min(40, "Please describe the situation in at least 40 characters")
    .max(4000, "Please keep the description under 4,000 characters"),
  urgency: z.enum(["immediate", "within-24h", "within-week", "uncertain"]),
  clinicName: trimmed(160),
  estimateUsd: z
    .union([z.number(), z.string()])
    .transform((v, ctx) => {
      if (v === "" || v === null) return null;
      const n = typeof v === "number" ? v : Number(String(v).replace(/[$,\s]/g, ""));
      if (!Number.isFinite(n) || n < 0 || n > 100_000) {
        ctx.addIssue({ code: "custom", message: "Enter an amount between $0 and $100,000" });
        return z.NEVER;
      }
      return Math.round(n);
    })
    .nullable(),
});

export const applicationStep3Schema = z.object({
  agreedTransparency: z.literal(true, { error: "You must agree to the transparency terms" }),
  agreedContentRights: z.boolean(),
});

export const applicationSchema = applicationStep1Schema
  .extend(applicationStep2Schema.shape)
  .extend(applicationStep3Schema.shape);

export type ApplicationInput = z.input<typeof applicationSchema>;
export type ValidApplication = z.output<typeof applicationSchema>;

export const applicationReviewSchema = z.object({
  status: z.enum(APPLICATION_STATUSES as [string, ...string[]]),
  adminNotes: trimmed(4000).optional(),
});

export const familyUpdateSchema = z.object({
  note: z
    .string()
    .trim()
    .min(5, "Write at least a short note")
    .max(2000, "Please keep updates under 2,000 characters"),
});

/* ── Content ────────────────────────────────────────── */

const updateSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD"),
  title: required("Update title", 120),
  body: required("Update body", 2000),
});

const hex = z.string().regex(/^#[0-9a-f]{6}$/i, "Use a 6-digit hex colour");

export const caseSchema = z
  .object({
    slug: slugSchema,
    name: required("Name", 60),
    breed: required("Breed", 80),
    age: required("Age", 40),
    condition: required("Condition", 120),
    summary: required("Summary", 400),
    clinicId: required("Clinic", 60),
    region: trimmed(80),
    goalUsd: z.coerce.number().int().min(100, "Goal must be at least $100").max(100_000),
    raisedUsd: z.coerce.number().min(0).max(100_000),
    status: z.enum(CASE_STATUSES as [string, ...string[]]),
    featured: z.boolean(),
    urgencyLabel: trimmed(80).optional(),
    art: z.object({
      coat: hex,
      accent: hex,
      backdrop: hex,
      ears: z.enum(["pointed", "floppy", "rose"]),
    }),
    updates: z.array(updateSchema).max(50),
    story: trimmed(20_000),
    createdAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    applicationId: z.string().optional(),
  })
  .refine((c) => c.raisedUsd <= c.goalUsd * 1.5, {
    message: "Raised amount looks implausibly high for this goal",
    path: ["raisedUsd"],
  });

export const postSchema = z.object({
  slug: slugSchema,
  title: required("Title", 140),
  excerpt: required("Excerpt", 300),
  category: z.enum(Object.keys(POST_CATEGORIES) as [PostCategory, ...PostCategory[]]),
  author: required("Author", 80),
  publishedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD"),
  featured: z.boolean(),
  readingMinutes: z.coerce.number().int().min(1).max(60),
  body: required("Body", 40_000),
});

export const settingsSchema = z
  .object({
    acceptingApplications: z.boolean(),
    closedMessage: required("Closed message", 400),
    fundGoalUsd: z.coerce.number().int().min(1000).max(10_000_000),
    phaseLabel: required("Phase label", 60),
    fundAllocation: z
      .array(
        z.object({
          category: required("Category", 60),
          description: trimmed(240),
          percentage: z.coerce.number().min(0).max(100),
        }),
      )
      .min(1)
      // Limited to three so each category keeps a distinct, validated chart colour.
      .max(3, "Use at most three categories"),
  })
  .refine(
    (s) => Math.round(s.fundAllocation.reduce((sum, a) => sum + a.percentage, 0)) === 100,
    { message: "Allocation percentages must add up to 100", path: ["fundAllocation"] },
  );

export const simulatedDonationSchema = z.object({
  amountUsd: z.coerce.number().int().min(5, "Minimum is $5").max(5000, "Maximum is $5,000"),
  kind: z.enum(["one-time", "monthly"]),
  caseSlug: z.string().nullable(),
});

/** Flattens a ZodError into { fieldPath: firstMessage }. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_form";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
