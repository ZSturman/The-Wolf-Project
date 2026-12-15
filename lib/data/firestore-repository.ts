import "server-only";

import type {
  Application,
  Clinic,
  Dataset,
  Disbursement,
  DogCase,
  Donation,
  Post,
  SiteSettings,
} from "@/types/site";
import { defaultSettings, DATASET_VERSION } from "@/data/demo";
import { getAdminDb } from "@/lib/firebase/admin";
import type { PublicDataset, Repository } from "./repository";

export const COLLECTIONS = {
  cases: "cases",
  posts: "posts",
  clinics: "clinics",
  donations: "donations",
  disbursements: "disbursements",
  applications: "applications",
  singletons: "singletons",
} as const;

async function readAll<T>(name: string, idField?: string): Promise<T[]> {
  const snap = await getAdminDb().collection(name).get();
  return snap.docs.map((doc) => (idField ? { ...doc.data(), [idField]: doc.id } : doc.data()) as T);
}

export function createFirestoreRepository(): Repository {
  const db = getAdminDb();

  async function loadPublic(): Promise<PublicDataset> {
    const [cases, posts, clinics, donations, disbursements, settingsDoc] = await Promise.all([
      readAll<DogCase>(COLLECTIONS.cases, "slug"),
      readAll<Post>(COLLECTIONS.posts, "slug"),
      readAll<Clinic>(COLLECTIONS.clinics, "id"),
      readAll<Donation>(COLLECTIONS.donations, "id"),
      readAll<Disbursement>(COLLECTIONS.disbursements, "id"),
      db.collection(COLLECTIONS.singletons).doc("settings").get(),
    ]);
    return {
      version: DATASET_VERSION,
      generatedFor: "firestore",
      settings: { ...defaultSettings, ...(settingsDoc.data() as Partial<SiteSettings> | undefined) },
      cases,
      posts,
      clinics,
      donations,
      disbursements,
    };
  }

  return {
    backend: "firestore",
    loadPublic,
    async loadPrivate(): Promise<Dataset> {
      const [pub, applications] = await Promise.all([
        loadPublic(),
        readAll<Application>(COLLECTIONS.applications, "id"),
      ]);
      applications.sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
      return { ...pub, applications };
    },
    async saveApplication(app) {
      const { id, ...data } = app;
      await db.collection(COLLECTIONS.applications).doc(id).set(data);
    },
    async saveCase(entry, originalSlug) {
      const { slug, ...data } = entry;
      const batch = db.batch();
      batch.set(db.collection(COLLECTIONS.cases).doc(slug), data);
      if (originalSlug && originalSlug !== slug) {
        batch.delete(db.collection(COLLECTIONS.cases).doc(originalSlug));
      }
      await batch.commit();
    },
    async deleteCase(slug) {
      await db.collection(COLLECTIONS.cases).doc(slug).delete();
    },
    async savePost(entry, originalSlug) {
      const { slug, ...data } = entry;
      const batch = db.batch();
      batch.set(db.collection(COLLECTIONS.posts).doc(slug), data);
      if (originalSlug && originalSlug !== slug) {
        batch.delete(db.collection(COLLECTIONS.posts).doc(originalSlug));
      }
      await batch.commit();
    },
    async deletePost(slug) {
      await db.collection(COLLECTIONS.posts).doc(slug).delete();
    },
    async saveSettings(settings) {
      await db.collection(COLLECTIONS.singletons).doc("settings").set(settings);
    },
    async saveDonation(donation) {
      const { id, ...data } = donation;
      await db.collection(COLLECTIONS.donations).doc(id).set(data);
    },
  };
}
