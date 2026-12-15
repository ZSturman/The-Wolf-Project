import { error, json, readJson, serverClock } from "@/lib/api/http";
import { isConnectedMode } from "@/lib/data/mode";
import { getRepository } from "@/lib/data/repository";
import { applyAdminAction, isAdminAction } from "@/lib/domain/admin-actions";
import type { Application, DogCase, Post, SiteSettings } from "@/types/site";

export const runtime = "nodejs";

/** Loaded lazily so demo mode never initialises the Firebase Admin SDK. */
async function verifyAdmin(request: Request) {
  const mod = await import("@/lib/auth/verify-token");
  return mod.verifyAdmin(request);
}

const DEMO_MESSAGE = "The admin API is disabled in demo mode. The demo admin runs entirely in your browser.";

/** Private dataset (includes applications). Admin claim required. */
export async function GET(request: Request) {
  if (!isConnectedMode()) return error(DEMO_MESSAGE, 404);
  if (!(await verifyAdmin(request))) return error("Unauthorized", 401);
  const repo = await getRepository();
  return json(await repo.loadPrivate());
}

/** Applies one admin action using the same pure rules as the demo sandbox. */
export async function POST(request: Request) {
  if (!isConnectedMode()) return error(DEMO_MESSAGE, 404);
  if (!(await verifyAdmin(request))) return error("Unauthorized", 401);
  const action = await readJson(request);
  if (!isAdminAction(action)) return error("Invalid action", 400);

  const repo = await getRepository();
  const before = await repo.loadPrivate();
  const result = applyAdminAction(before, action, serverClock);
  if (!result.ok) return json({ errors: result.errors }, 422);

  try {
    switch (action.type) {
      case "reviewApplication": {
        const app = result.value as Application;
        await repo.saveApplication(app);
        const created = result.data.cases.find((c) => c.applicationId === app.id && !before.cases.some((b) => b.slug === c.slug));
        if (created) await repo.saveCase(created);
        break;
      }
      case "saveCase":
        await repo.saveCase(result.value as DogCase, action.originalSlug);
        break;
      case "deleteCase":
        await repo.deleteCase(action.slug);
        break;
      case "savePost":
        await repo.savePost(result.value as Post, action.originalSlug);
        break;
      case "deletePost":
        await repo.deletePost(action.slug);
        break;
      case "saveSettings":
        await repo.saveSettings(result.value as SiteSettings);
        break;
    }
  } catch (e) {
    console.error("[admin] persist failed:", (e as Error).message);
    return error("Could not save changes", 500);
  }
  return json({ ok: true, value: result.value });
}
