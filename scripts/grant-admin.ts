/**
 * Grants (or revokes) the admin role on an existing Firebase Auth account.
 *
 *   npx tsx scripts/grant-admin.ts someone@example.org            # emulator
 *   ALLOW_REMOTE_FIREBASE=true FIREBASE_PROJECT_ID=... GOOGLE_APPLICATION_CREDENTIALS=... \
 *     npx tsx scripts/grant-admin.ts someone@example.org --confirm-production
 *   ... --revoke   to remove the role
 *
 * Accounts without the role can sign in but are refused by every admin API.
 */
import { initializeApp, applicationDefault } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

const args = process.argv.slice(2);
const email = args.find((a) => !a.startsWith("--"));
const revoke = args.includes("--revoke");
const emulator = Boolean(process.env.FIREBASE_AUTH_EMULATOR_HOST);

if (!email) {
  console.error("Usage: tsx scripts/grant-admin.ts <email> [--revoke] [--confirm-production]");
  process.exit(1);
}
if (!emulator && (process.env.ALLOW_REMOTE_FIREBASE !== "true" || !args.includes("--confirm-production"))) {
  console.error("Refusing: not connected to the Auth emulator. For a real project set ALLOW_REMOTE_FIREBASE=true and pass --confirm-production.");
  process.exit(1);
}

initializeApp(emulator ? { projectId: process.env.FIREBASE_PROJECT_ID ?? "demo-wolf-project" } : { credential: applicationDefault(), projectId: process.env.FIREBASE_PROJECT_ID });
const auth = getAuth();
const user = await auth.getUserByEmail(email);
await auth.setCustomUserClaims(user.uid, revoke ? null : { admin: true });
await auth.revokeRefreshTokens(user.uid);
console.log(`${revoke ? "Revoked" : "Granted"} admin role for ${email}. Existing sessions were signed out.`);
