import { timingSafeEqual } from "node:crypto";
import { error, json, rateLimited, readJson, serverClock } from "@/lib/api/http";
import { isConnectedMode } from "@/lib/data/mode";
import { getRepository } from "@/lib/data/repository";
import { addFamilyUpdate } from "@/lib/domain/actions";
import type { Application, Dataset } from "@/types/site";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ caseSlug: string }> };

function tokensMatch(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && x.length > 0 && timingSafeEqual(x, y);
}

function findApproved(ds: Dataset, slug: string, token: string): Application | null {
  const app = ds.applications.find((a) => a.caseSlug === slug);
  if (!app?.portalToken || app.status !== "approved" || !tokensMatch(app.portalToken, token)) return null;
  return app;
}

export async function GET(request: Request, ctx: Ctx) {
  if (!isConnectedMode()) return error("Not available in demo mode", 404);
  if (rateLimited(request, "portal-get", 30)) return error("Too many requests", 429);
  const { caseSlug } = await ctx.params;
  const token = new URL(request.url).searchParams.get("token") ?? "";
  const ds = await (await getRepository()).loadPrivate();
  const app = findApproved(ds, caseSlug, token);
  if (!app) return error("Unauthorized", 401);
  // Return only what the family needs — never contact details.
  return json({
    dogName: app.dogName,
    updates: app.familyUpdates,
    caseEntry: ds.cases.find((c) => c.slug === caseSlug) ?? null,
  });
}

export async function POST(request: Request, ctx: Ctx) {
  if (!isConnectedMode()) return error("Submissions are disabled in this demonstration.", 403);
  if (rateLimited(request, "portal-post", 10)) return error("Too many requests", 429);
  const { caseSlug } = await ctx.params;
  const body = (await readJson(request)) as { token?: unknown; note?: unknown } | null;
  if (!body) return error("Invalid JSON body", 400);
  const token = typeof body.token === "string" ? body.token : "";
  const repo = await getRepository();
  const ds = await repo.loadPrivate();
  if (!findApproved(ds, caseSlug, token)) return error("Unauthorized", 401);
  const result = addFamilyUpdate(ds, caseSlug, token, { note: body.note }, serverClock);
  if (!result.ok) return json({ errors: result.errors }, 422);
  await repo.saveApplication(result.value);
  return json({ ok: true });
}
