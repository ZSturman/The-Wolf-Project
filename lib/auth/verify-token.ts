import "server-only";

import { adminAuth } from "@/lib/db/firebase-admin";

/**
 * Verifies a Firebase ID token AND requires the `admin: true` custom claim.
 * Any signed-in account without that claim is treated as unauthenticated,
 * so self-registered accounts cannot reach privileged routes.
 */
export async function verifyAuthToken(
  request: Request,
): Promise<{ uid: string } | null> {
  const header = request.headers.get("Authorization");
  if (!header?.startsWith("Bearer ")) return null;
  const token = header.slice(7);
  try {
    const decoded = await adminAuth.verifyIdToken(token, true);
    if (decoded.admin !== true) return null;
    return { uid: decoded.uid };
  } catch {
    return null;
  }
}
