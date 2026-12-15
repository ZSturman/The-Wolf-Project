"use client";

import type { Auth } from "firebase/auth";

/**
 * Lazily loads the Firebase client SDK. Only used in connected mode, so the
 * public demo never downloads or initialises Firebase.
 */
let authPromise: Promise<Auth> | null = null;

export function getClientAuth(): Promise<Auth> {
  authPromise ??= (async () => {
    const [{ initializeApp, getApps, getApp }, authMod] = await Promise.all([
      import("firebase/app"),
      import("firebase/auth"),
    ]);
    const app = getApps().length
      ? getApp()
      : initializeApp({
          apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "demo-key",
          authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
          projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "demo-wolf-project",
        });
    const auth = authMod.getAuth(app);
    const emulator = process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST;
    if (emulator) authMod.connectAuthEmulator(auth, `http://${emulator}`, { disableWarnings: true });
    return auth;
  })();
  return authPromise;
}
