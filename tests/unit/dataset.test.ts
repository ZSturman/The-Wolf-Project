import { describe, expect, it } from "vitest";
import { buildDemoDataset } from "@/data/demo";
import { generateMoney, DATASET_AS_OF } from "@/data/demo/generate";
import { cases } from "@/data/demo/cases";
import { caseSchema, postSchema, settingsSchema } from "@/lib/domain/validation";

const ds = buildDemoDataset();

describe("demo dataset", () => {
  it("is deterministic", () => {
    const a = generateMoney(cases);
    const b = generateMoney(cases);
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  });

  it("has unique identifiers", () => {
    const unique = (xs: string[]) => new Set(xs).size === xs.length;
    expect(unique(ds.cases.map((c) => c.slug))).toBe(true);
    expect(unique(ds.posts.map((p) => p.slug))).toBe(true);
    expect(unique(ds.applications.map((a) => a.id))).toBe(true);
    expect(unique(ds.donations.map((d) => d.id))).toBe(true);
    expect(unique(ds.clinics.map((c) => c.id))).toBe(true);
  });

  it("keeps each case's raised amount equal to its donations", () => {
    for (const c of ds.cases) {
      const sum = ds.donations.filter((d) => d.caseSlug === c.slug).reduce((s, d) => s + d.amountUsd, 0);
      expect(sum, c.slug).toBe(c.raisedUsd);
    }
  });

  it("has referential integrity", () => {
    const slugs = new Set(ds.cases.map((c) => c.slug));
    const clinicIds = new Set(ds.clinics.map((c) => c.id));
    for (const c of ds.cases) expect(clinicIds.has(c.clinicId), c.slug).toBe(true);
    for (const d of ds.disbursements) {
      expect(slugs.has(d.caseSlug)).toBe(true);
      expect(clinicIds.has(d.clinicId)).toBe(true);
    }
    for (const a of ds.applications) if (a.caseSlug) expect(slugs.has(a.caseSlug), a.id).toBe(true);
    for (const d of ds.donations) if (d.caseSlug) expect(slugs.has(d.caseSlug)).toBe(true);
  });

  it("never dates money after the reference date", () => {
    expect(ds.donations.every((d) => d.date <= DATASET_AS_OF)).toBe(true);
  });

  it("is clearly synthetic", () => {
    for (const a of ds.applications) {
      expect(a.synthetic).toBe(true);
      expect(a.contactEmail.endsWith("@example.com")).toBe(true);
      expect(a.contactPhone).toMatch(/^555-01\d\d$/);
    }
    expect(ds.donations.every((d) => d.simulated && /^Supporter \d+$/.test(d.supporterLabel))).toBe(true);
  });

  it("passes the same validation the admin uses", () => {
    for (const c of ds.cases) expect(caseSchema.safeParse(c).success, c.slug).toBe(true);
    for (const p of ds.posts) expect(postSchema.safeParse(p).success, p.slug).toBe(true);
    expect(settingsSchema.safeParse(ds.settings).success).toBe(true);
  });

  it("does not present sample data as real organisational records", () => {
    const text = JSON.stringify(ds).toLowerCase();
    // Sample records must not borrow the founding dog's identity or the retired fictional brand.
    expect(ds.cases.some((c) => c.slug === "wolf" || c.name.toLowerCase() === "wolf")).toBe(false);
    expect(text.includes("tallgrass")).toBe(false);
    for (const c of ds.cases) expect(c.story.toLowerCase(), c.slug).toMatch(/sample case/);
  });
});
