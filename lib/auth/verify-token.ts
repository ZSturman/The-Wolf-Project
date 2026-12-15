import "server-only";

import { getAdminAuth } from "@/lib/firebase/admin";

/**
 * Verifies a Firebase ID token AND requires the `admin: true` custom claim.
 * A self-registered account without that claim is treated as unauthenticated.
 */
export async function verifyAdmin(request: Request): Promise<{ uid: string } | null> {
  const header = request.headers.get("Authorization");
  if (!header?.startsWith("Bearer ")) return null;
  const token = header.slice(7).trim();
  if (!token || token.length > 4096) return null;
  try {
    const decoded = await getAdminAuth().verifyIdToken(token, true);
    if (decoded.admin !== true) return null;
    return { uid: decoded.uid };
  } catch {
    return null;
  }
}
