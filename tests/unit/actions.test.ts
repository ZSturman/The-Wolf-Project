import { describe, expect, it } from "vitest";
import { buildDemoDataset } from "@/data/demo";
import {
  addFamilyUpdate,
  deleteCase,
  recordSimulatedDonation,
  reviewApplication,
  submitApplication,
  updateSettings,
  upsertCase,
  upsertPost,
  type Clock,
} from "@/lib/domain/actions";

let n = 0;
const clock: Clock = {
  now: () => new Date("2026-12-14T12:00:00Z"),
  id: (p) => `${p}-test-${++n}`,
  token: () => "token-xyz",
};
const fresh = () => structuredClone(buildDemoDataset());

const validApp = {
  contactName: "Synthetic Person",
  contactEmail: "synthetic@example.com",
  contactPhone: "555-0100",
  contactZip: "00000",
  dogName: "Test Dog",
  dogBreed: "Mixed",
  dogAge: "2 years",
  situation: "A synthetic description of an emergency that is comfortably long enough.",
  urgency: "immediate",
  clinicName: "Northgate Animal Emergency",
  estimateUsd: "1,250",
  agreedTransparency: true,
  agreedContentRights: false,
};

describe("applications", () => {
  it("accepts a valid application and normalises the estimate", () => {
    const r = submitApplication(fresh(), validApp, clock);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value.status).toBe("submitted");
    expect(r.value.estimateUsd).toBe(1250);
    expect(r.data.applications[0].id).toBe(r.value.id);
  });

  it("rejects short descriptions, bad email and missing consent", () => {
    const r = submitApplication(fresh(), { ...validApp, situation: "short", contactEmail: "nope", agreedTransparency: false }, clock);
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(Object.keys(r.errors)).toEqual(expect.arrayContaining(["situation", "contactEmail", "agreedTransparency"]));
  });

  it("refuses submissions while intake is closed (server-side rule, not just UI)", () => {
    const ds = fresh();
    ds.settings.acceptingApplications = false;
    const r = submitApplication(ds, validApp, clock);
    expect(r.ok).toBe(false);
  });

  it("approval creates a portal token and a draft case once", () => {
    const sub = submitApplication(fresh(), validApp, clock);
    if (!sub.ok) throw new Error("setup");
    const r = reviewApplication(sub.data, sub.value.id, { status: "approved" }, clock);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value.portalToken).toBe("token-xyz");
    expect(r.data.cases.some((c) => c.slug === r.value.caseSlug)).toBe(true);
    const again = reviewApplication(r.data, sub.value.id, { status: "approved" }, clock);
    if (!again.ok) throw new Error("re-approve");
    expect(again.data.cases.length).toBe(r.data.cases.length);
  });

  it("rejects an invalid status", () => {
    const r = reviewApplication(fresh(), "app-1008", { status: "deleted" as never }, clock);
    expect(r.ok).toBe(false);
  });

  it("family portal requires the right token and an approved application", () => {
    const ds = fresh();
    expect(addFamilyUpdate(ds, "clover", "wrong", { note: "Hello there" }, clock).ok).toBe(false);
    const ok = addFamilyUpdate(ds, "clover", "demo-portal-clover", { note: "Doing well today" }, clock);
    expect(ok.ok).toBe(true);
    expect(addFamilyUpdate(ds, "clover", "demo-portal-clover", { note: "" }, clock).ok).toBe(false);
  });
});

describe("content", () => {
  it("rejects duplicate case slugs and unknown clinics", () => {
    const ds = fresh();
    const juniper = ds.cases.find((c) => c.slug === "juniper")!;
    expect(upsertCase(ds, { ...juniper, slug: "clover" }, "juniper").ok).toBe(false);
    expect(upsertCase(ds, { ...juniper, clinicId: "nowhere" }, "juniper").ok).toBe(false);
  });

  it("renaming a case slug keeps application links in sync", () => {
    const ds = fresh();
    const juniper = ds.cases.find((c) => c.slug === "juniper")!;
    const r = upsertCase(ds, { ...juniper, slug: "juniper-2" }, "juniper");
    if (!r.ok) throw new Error(JSON.stringify(r.errors));
    expect(r.data.applications.find((a) => a.id === "app-1005")?.caseSlug).toBe("juniper-2");
  });

  it("protects cases with recorded clinic payments from deletion", () => {
    expect(deleteCase(fresh(), "biscuit").ok).toBe(false);
    expect(deleteCase(fresh(), "otis").ok).toBe(true);
  });

  it("validates post slugs", () => {
    const ds = fresh();
    const p = ds.posts[0];
    expect(upsertPost(ds, { ...p, slug: "Bad Slug!" }).ok).toBe(false);
  });

  it("requires allocation to sum to 100", () => {
    const ds = fresh();
    const bad = { ...ds.settings, fundAllocation: [{ category: "A", description: "", percentage: 50 }] };
    expect(updateSettings(ds, bad).ok).toBe(false);
  });
});

describe("simulated donations", () => {
  it("adds to the case and marks it funded at the goal", () => {
    const ds = fresh();
    const clover = ds.cases.find((c) => c.slug === "clover")!;
    const r = recordSimulatedDonation(ds, { amountUsd: clover.goalUsd - clover.raisedUsd, kind: "one-time", caseSlug: "clover" }, clock);
    if (!r.ok) throw new Error(JSON.stringify(r.errors));
    const updated = r.data.cases.find((c) => c.slug === "clover")!;
    expect(updated.raisedUsd).toBe(clover.goalUsd);
    expect(updated.status).toBe("funded");
    expect(r.value.simulated).toBe(true);
  });

  it("rejects gifts to closed cases and out-of-range amounts", () => {
    const ds = fresh();
    expect(recordSimulatedDonation(ds, { amountUsd: 50, kind: "one-time", caseSlug: "biscuit" }, clock).ok).toBe(false);
    expect(recordSimulatedDonation(ds, { amountUsd: 1, kind: "one-time", caseSlug: null }, clock).ok).toBe(false);
  });
});
