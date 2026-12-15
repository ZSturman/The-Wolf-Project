/**
 * Connected-mode integration tests. Run with `npm run test:integration`, which
 * starts the Firebase Auth + Firestore emulators. Nothing leaves the machine.
 */
import { execFileSync } from "node:child_process";
import { beforeAll, describe, expect, it } from "vitest";

const AUTH = process.env.FIREBASE_AUTH_EMULATOR_HOST;
const FIRESTORE = process.env.FIRESTORE_EMULATOR_HOST;
if (!AUTH || !FIRESTORE) throw new Error("Run via `npm run test:integration` so the emulators are available.");
process.env.DATA_BACKEND = "firestore";
process.env.FIREBASE_PROJECT_ID = process.env.GCLOUD_PROJECT ?? "demo-wolf-project";

const PASSWORD = "integration-test-password";

async function idToken(email: string) {
  const res = await fetch(`http://${AUTH}/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=fake-key`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: PASSWORD, returnSecureToken: true }),
  });
  const body = await res.json();
  if (!body.idToken) throw new Error(`sign-in failed: ${JSON.stringify(body)}`);
  return body.idToken as string;
}

const jsonReq = (url: string, method: string, body?: unknown, token?: string) =>
  new Request(`http://localhost${url}`, {
    method,
    headers: { "content-type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

const validApplication = {
  contactName: "Integration Tester",
  contactEmail: "integration@example.com",
  contactPhone: "555-0100",
  contactZip: "00000",
  dogName: "Fixture",
  dogBreed: "Mixed",
  dogAge: "3",
  situation: "Synthetic integration-test description that is longer than forty characters.",
  urgency: "immediate",
  clinicName: "Northgate Animal Emergency",
  estimateUsd: "1500",
  agreedTransparency: true,
  agreedContentRights: false,
};

let adminToken = "";
let editorToken = "";

beforeAll(async () => {
  execFileSync("npx", ["tsx", "scripts/seed-firestore.ts"], {
    env: { ...process.env, SEED_ADMIN_PASSWORD: PASSWORD },
    stdio: "pipe",
  });
  adminToken = await idToken("admin@example.com");
  editorToken = await idToken("editor@example.com");
});

describe("connected mode against emulators", () => {
  it("reads the seeded dataset through the Firestore repository", async () => {
    const { getRepository } = await import("@/lib/data/repository");
    const repo = await getRepository();
    expect(repo.backend).toBe("firestore");
    const pub = await repo.loadPublic();
    expect(pub.cases).toHaveLength(10);
    expect(pub.donations.length).toBeGreaterThan(500);
    expect("applications" in pub).toBe(false);
  });

  it("validates and stores public applications", async () => {
    const { POST } = await import("@/app/api/applications/route");
    const bad = await POST(jsonReq("/api/applications", "POST", { ...validApplication, situation: "short" }));
    expect(bad.status).toBe(422);
    const notJson = await POST(new Request("http://localhost/api/applications", { method: "POST", headers: { "content-type": "application/json" }, body: "{not json" }));
    expect(notJson.status).toBe(400);
    const ok = await POST(jsonReq("/api/applications", "POST", validApplication));
    expect(ok.status).toBe(201);
    const body = await ok.json();
    expect(body.application).not.toHaveProperty("contactEmail");
  });

  it("requires the admin claim for the admin API", async () => {
    const { GET } = await import("@/app/api/admin/route");
    expect((await GET(jsonReq("/api/admin", "GET"))).status).toBe(401);
    expect((await GET(jsonReq("/api/admin", "GET", undefined, "not-a-token"))).status).toBe(401);
    expect((await GET(jsonReq("/api/admin", "GET", undefined, editorToken))).status).toBe(401);
    const res = await GET(jsonReq("/api/admin", "GET", undefined, adminToken));
    expect(res.status).toBe(200);
    const ds = await res.json();
    expect(ds.applications.some((a: { dogName: string }) => a.dogName === "Fixture")).toBe(true);
  });

  it("approval creates a case and an authorised family portal", async () => {
    const admin = await import("@/app/api/admin/route");
    const portal = await import("@/app/api/portal/[caseSlug]/route");
    const ds = await (await admin.GET(jsonReq("/api/admin", "GET", undefined, adminToken))).json();
    const app = ds.applications.find((a: { dogName: string }) => a.dogName === "Fixture");

    const invalid = await admin.POST(jsonReq("/api/admin", "POST", { type: "reviewApplication", id: app.id, status: "bogus" }, adminToken));
    expect(invalid.status).toBe(422);
    const unknown = await admin.POST(jsonReq("/api/admin", "POST", { type: "dropEverything" }, adminToken));
    expect(unknown.status).toBe(400);

    const res = await admin.POST(jsonReq("/api/admin", "POST", { type: "reviewApplication", id: app.id, status: "approved" }, adminToken));
    expect(res.status).toBe(200);
    const { value } = await res.json();
    expect(value.portalToken).toMatch(/^[0-9a-f]{48}$/);

    const { getRepository } = await import("@/lib/data/repository");
    const pub = await (await getRepository()).loadPublic();
    expect(pub.cases.some((c) => c.slug === value.caseSlug)).toBe(true);

    const ctx = { params: Promise.resolve({ caseSlug: value.caseSlug }) };
    expect((await portal.GET(jsonReq(`/api/portal/${value.caseSlug}?token=wrong`, "GET"), ctx)).status).toBe(401);
    const view = await portal.GET(jsonReq(`/api/portal/${value.caseSlug}?token=${value.portalToken}`, "GET"), ctx);
    expect(view.status).toBe(200);
    const viewBody = await view.json();
    expect(JSON.stringify(viewBody)).not.toContain("integration@example.com");

    const posted = await portal.POST(jsonReq(`/api/portal/${value.caseSlug}`, "POST", { token: value.portalToken, note: "Integration update" }), ctx);
    expect(posted.status).toBe(200);
    const denied = await portal.POST(jsonReq(`/api/portal/${value.caseSlug}`, "POST", { token: "nope", note: "x" }), ctx);
    expect(denied.status).toBe(401);
  });

  it("closing intake is enforced by the server", async () => {
    const admin = await import("@/app/api/admin/route");
    const apps = await import("@/app/api/applications/route");
    const ds = await (await admin.GET(jsonReq("/api/admin", "GET", undefined, adminToken))).json();
    const bad = await admin.POST(jsonReq("/api/admin", "POST", { type: "saveSettings", input: { ...ds.settings, fundAllocation: [] } }, adminToken));
    expect(bad.status).toBe(422);
    const closed = await admin.POST(jsonReq("/api/admin", "POST", { type: "saveSettings", input: { ...ds.settings, acceptingApplications: false } }, adminToken));
    expect(closed.status).toBe(200);
    const res = await apps.POST(jsonReq("/api/applications", "POST", validApplication));
    expect(res.status).toBe(422);
  });
});
