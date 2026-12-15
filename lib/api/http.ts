import "server-only";

import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import type { Clock } from "@/lib/domain/actions";

export const MAX_BODY_BYTES = 64 * 1024;

export const serverClock: Clock = {
  now: () => new Date(),
  id: (prefix) => `${prefix}-${randomBytes(6).toString("hex")}`,
  token: () => randomBytes(24).toString("hex"),
};

export function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

export function error(message: string, status: number, extra: Record<string, unknown> = {}) {
  return json({ error: message, ...extra }, status);
}

/** Parses a JSON body with a size cap. Returns null on any failure. */
export async function readJson(request: Request): Promise<unknown | null> {
  const type = request.headers.get("content-type") ?? "";
  if (!type.includes("application/json")) return null;
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > MAX_BODY_BYTES) return null;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY_BYTES) return null;
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/**
 * Minimal fixed-window rate limiter for public endpoints in connected mode.
 * In-memory, per server instance — adequate for local/emulator use.
 */
const buckets = new Map<string, { count: number; reset: number }>();
export function rateLimited(request: Request, key: string, limit = 10, windowMs = 60_000): boolean {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const id = `${key}:${ip}`;
  const now = Date.now();
  const bucket = buckets.get(id);
  if (!bucket || bucket.reset < now) {
    buckets.set(id, { count: 1, reset: now + windowMs });
    return false;
  }
  bucket.count += 1;
  return bucket.count > limit;
}
