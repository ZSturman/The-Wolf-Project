import "server-only";

import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import { getFirestore, type Firestore } from "firebase-admin/firestore";

/**
 * Lazily initialises Firebase Admin. Nothing here runs in demo mode.
 *
 * With FIRESTORE_EMULATOR_HOST / FIREBASE_AUTH_EMULATOR_HOST set, no service
 * account is required and nothing leaves the machine.
 */
let app: App | null = null;

function getApp(): App {
  if (app) return app;
  if (getApps().length) {
    app = getApps()[0];
    return app;
  }
  const projectId = process.env.FIREBASE_PROJECT_ID || "demo-wolf-project";
  const usingEmulator = Boolean(process.env.FIRESTORE_EMULATOR_HOST);
  if (usingEmulator) {
    app = initializeApp({ projectId });
    return app;
  }
  if (process.env.ALLOW_REMOTE_FIREBASE !== "true") {
    throw new Error(
      "Connected mode targets the Firebase emulators by default. Set FIRESTORE_EMULATOR_HOST, " +
        "or set ALLOW_REMOTE_FIREBASE=true to deliberately use a real project.",
    );
  }
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");
  if (!clientEmail || !privateKey) {
    throw new Error(
      "Connected mode requires FIRESTORE_EMULATOR_HOST or FIREBASE_CLIENT_EMAIL/FIREBASE_PRIVATE_KEY.",
    );
  }
  app = initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) });
  return app;
}

let db: Firestore | null = null;

export function getAdminDb(): Firestore {
  if (db) return db;
  db = getFirestore(getApp());
  try {
    // Optional fields (e.g. adminNotes) may be undefined; store them as absent.
    // Route bundles can share one Firebase app, so another module instance may
    // already have applied this setting — settings() then throws, harmlessly.
    db.settings({ ignoreUndefinedProperties: true });
  } catch {
    /* already initialised */
  }
  return db;
}

export function getAdminAuth(): Auth {
  return getAuth(getApp());
}
