import { error, json, rateLimited, readJson, serverClock } from "@/lib/api/http";
import { intakeEnabled, isConnectedMode } from "@/lib/data/mode";
import { getRepository } from "@/lib/data/repository";
import { submitApplication } from "@/lib/domain/actions";

export const runtime = "nodejs";

/**
 * Public intake endpoint — connected mode only. In demo mode the proxy rejects
 * the request before it reaches this handler; this check is defence in depth.
 */
export async function POST(request: Request) {
  if (!isConnectedMode()) return error("Submissions are disabled in this demonstration.", 403);
  // Production intake requires INTAKE_ENABLED=true in addition to the admin setting.
  if (!intakeEnabled()) return error("Applications are not open.", 403);
  if (rateLimited(request, "applications", 5)) return error("Too many requests", 429);
  const body = await readJson(request);
  if (!body || typeof body !== "object") return error("Invalid JSON body", 400);
  // Honeypot field: bots that fill it get a silent success.
  if ((body as { website?: unknown }).website) return json({ ok: true }, 202);

  const repo = await getRepository();
  const ds = await repo.loadPrivate();
  const result = submitApplication(ds, body, serverClock);
  if (!result.ok) return json({ errors: result.errors }, 422);
  await repo.saveApplication(result.value);
  const { id, dogName, status, submittedAt } = result.value;
  return json({ ok: true, application: { id, dogName, status, submittedAt } }, 201);
}
