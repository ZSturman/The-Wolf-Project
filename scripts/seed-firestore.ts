/**
 * Writes the deterministic demo dataset to Firestore and creates an admin user.
 *
 *   npm run seed:emulator            # requires the local emulators (safe default)
 *
 * Safety: refuses to run unless FIRESTORE_EMULATOR_HOST is set. Seeding a real
 * project requires BOTH --project=<id> and --i-understand-this-overwrites-data,
 * and still never touches an `applications` collection that contains records.
 */
import { initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { buildDemoDataset } from "../data/demo";

const args = new Set(process.argv.slice(2));
const projectArg = [...args].find((a) => a.startsWith("--project="))?.split("=")[1];
const emulator = process.env.FIRESTORE_EMULATOR_HOST;

if (!emulator) {
  if (!projectArg || !args.has("--i-understand-this-overwrites-data")) {
    console.error(
      "Refusing to seed: FIRESTORE_EMULATOR_HOST is not set.\n" +
        "Run `npm run seed:emulator` (starts against the local emulator), or pass\n" +
        "--project=<id> --i-understand-this-overwrites-data to target a real project.",
    );
    process.exit(1);
  }
}

const projectId = projectArg ?? process.env.FIREBASE_PROJECT_ID ?? "demo-wolf-project";
initializeApp({ projectId });
const db = getFirestore();
db.settings({ ignoreUndefinedProperties: true });

async function wipe(name: string) {
  const snap = await db.collection(name).get();
  for (let i = 0; i < snap.docs.length; i += 400) {
    const batch = db.batch();
    snap.docs.slice(i, i + 400).forEach((d) => batch.delete(d.ref));
    await batch.commit();
  }
}

async function writeAll<T>(name: string, items: T[], key: (item: T) => string, strip: string) {
  for (let i = 0; i < items.length; i += 400) {
    const batch = db.batch();
    for (const item of items.slice(i, i + 400)) {
      const { [strip]: _id, ...data } = item as Record<string, unknown>;
      void _id;
      batch.set(db.collection(name).doc(key(item)), data);
    }
    await batch.commit();
  }
}

async function main() {
  const ds = buildDemoDataset();
  const existingApps = await db.collection("applications").limit(1).get();
  if (!emulator && !existingApps.empty) {
    console.error("Refusing to seed: the target project already contains applications.");
    process.exit(1);
  }

  for (const name of ["cases", "posts", "clinics", "donations", "disbursements", "applications", "singletons"]) {
    await wipe(name);
  }
  await writeAll("cases", ds.cases, (c) => c.slug, "slug");
  await writeAll("posts", ds.posts, (p) => p.slug, "slug");
  await writeAll("clinics", ds.clinics, (c) => c.id, "id");
  await writeAll("donations", ds.donations, (d) => d.id, "id");
  await writeAll("disbursements", ds.disbursements, (d) => d.id, "id");
  await writeAll("applications", ds.applications, (a) => a.id, "id");
  await db.collection("singletons").doc("settings").set(ds.settings);

  if (process.env.FIREBASE_AUTH_EMULATOR_HOST) {
    const auth = getAuth();
    const email = "admin@example.com";
    const password = process.env.SEED_ADMIN_PASSWORD ?? "demo-admin-password";
    const user = await auth.getUserByEmail(email).catch(() => auth.createUser({ email, password }));
    await auth.setCustomUserClaims(user.uid, { admin: true });
    const plain = await auth.getUserByEmail("editor@example.com").catch(() =>
      auth.createUser({ email: "editor@example.com", password }),
    );
    await auth.setCustomUserClaims(plain.uid, null);
    console.log(`Emulator users: ${email} (admin) and editor@example.com (no admin claim); password from SEED_ADMIN_PASSWORD or the default.`);
  }

  console.log(
    `Seeded ${projectId}${emulator ? ` on emulator ${emulator}` : ""}: ${ds.cases.length} cases, ${ds.posts.length} posts, ` +
      `${ds.clinics.length} clinics, ${ds.donations.length} donations, ${ds.disbursements.length} disbursements, ${ds.applications.length} applications.`,
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
