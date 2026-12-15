import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { proxy } from "@/proxy";

afterEach(() => {
  vi.unstubAllEnvs();
});

const req = (method: string, path = "/api/applications") =>
  new NextRequest(new URL(path, "http://localhost"), { method });

describe("proxy (demo safety boundary)", () => {
  it.each(["POST", "PUT", "PATCH", "DELETE"])("blocks %s in demo mode", async (method) => {
    const res = proxy(req(method));
    expect(res.status).toBe(403);
    expect(await res.json()).toMatchObject({ demo: true });
  });

  it("allows reads", () => {
    expect(proxy(req("GET")).status).toBe(200);
  });

  it("treats any value other than 'firestore' as demo mode", () => {
    vi.stubEnv("DATA_BACKEND", "Firestore ");
    expect(proxy(req("POST")).status).toBe(403);
  });

  it("lets writes through only in explicit connected mode", () => {
    vi.stubEnv("DATA_BACKEND", "firestore");
    expect(proxy(req("POST")).status).toBe(200);
  });
});

describe("route handlers refuse writes in demo mode even without the proxy", () => {
  it("applications POST", async () => {
    const { POST } = await import("@/app/api/applications/route");
    const res = await POST(new Request("http://localhost/api/applications", { method: "POST", body: "{}", headers: { "content-type": "application/json" } }));
    expect(res.status).toBe(403);
  });

  it("admin GET/POST", async () => {
    const { GET, POST } = await import("@/app/api/admin/route");
    expect((await GET(new Request("http://localhost/api/admin"))).status).toBe(404);
    expect((await POST(new Request("http://localhost/api/admin", { method: "POST" }))).status).toBe(404);
  });

  it("portal GET/POST", async () => {
    const { GET, POST } = await import("@/app/api/portal/[caseSlug]/route");
    const ctx = { params: Promise.resolve({ caseSlug: "clover" }) };
    expect((await GET(new Request("http://localhost/api/portal/clover?token=demo-portal-clover"), ctx)).status).toBe(404);
    expect((await POST(new Request("http://localhost/api/portal/clover", { method: "POST" }), ctx)).status).toBe(403);
  });

  it("production intake stays closed unless INTAKE_ENABLED=true", async () => {
    vi.stubEnv("DATA_BACKEND", "firestore");
    vi.stubEnv("SITE_MODE", "production");
    const { POST } = await import("@/app/api/applications/route");
    const res = await POST(new Request("http://localhost/api/applications", { method: "POST", body: "{}", headers: { "content-type": "application/json" } }));
    expect(res.status).toBe(403);
    expect(await res.json()).toMatchObject({ error: "Applications are not open." });
  });

  it("site mode and feature flags", async () => {
    const mode = await import("@/lib/data/mode");
    expect(mode.siteMode()).toBe("demo");
    expect(mode.donationUrl()).toBeNull();
    vi.stubEnv("DATA_BACKEND", "firestore");
    expect(mode.siteMode()).toBe("development");
    expect(mode.intakeEnabled()).toBe(true);
    vi.stubEnv("SITE_MODE", "production");
    expect(mode.intakeEnabled()).toBe(false);
    vi.stubEnv("NEXT_PUBLIC_DONATION_URL", "http://insecure.example");
    expect(mode.donationUrl()).toBeNull();
    vi.stubEnv("NEXT_PUBLIC_DONATION_URL", "https://donate.example.org/form");
    expect(mode.donationUrl()).toBe("https://donate.example.org/form");
    vi.stubEnv("INTAKE_ENABLED", "true");
    expect(mode.intakeEnabled()).toBe(true);
  });

  it("demo repository is read-only and excludes applications from public reads", async () => {
    const { getRepository } = await import("@/lib/data/repository");
    const repo = await getRepository();
    expect(repo.backend).toBe("demo");
    const pub = await repo.loadPublic();
    expect("applications" in pub).toBe(false);
    await expect(repo.saveSettings(pub.settings)).rejects.toThrow(/read-only/);
  });
});
