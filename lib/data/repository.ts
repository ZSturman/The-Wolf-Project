import "server-only";

import { cache } from "react";
import { buildDemoDataset } from "@/data/demo";
import type { Application, Dataset, DogCase, Donation, Post, SiteSettings } from "@/types/site";
import { dataBackend } from "./mode";

/** Everything the public site may read. Applications (personal data) are excluded. */
export type PublicDataset = Omit<Dataset, "applications">;

export interface Repository {
  readonly backend: "demo" | "firestore";
  loadPublic(): Promise<PublicDataset>;
  /** Full dataset including applications. Only call from authorised server code. */
  loadPrivate(): Promise<Dataset>;
  saveApplication(app: Application): Promise<void>;
  saveCase(entry: DogCase, originalSlug?: string): Promise<void>;
  deleteCase(slug: string): Promise<void>;
  savePost(entry: Post, originalSlug?: string): Promise<void>;
  deletePost(slug: string): Promise<void>;
  saveSettings(settings: SiteSettings): Promise<void>;
  saveDonation(donation: Donation): Promise<void>;
}

export class ReadOnlyBackendError extends Error {
  constructor() {
    super("The demonstration backend is read-only.");
  }
}

function clone<T>(value: T): T {
  return structuredClone(value);
}

const demoRepository: Repository = {
  backend: "demo",
  async loadPublic() {
    const { applications: _private, ...rest } = buildDemoDataset();
    void _private;
    return clone(rest);
  },
  async loadPrivate() {
    return clone(buildDemoDataset());
  },
  saveApplication: readOnly,
  saveCase: readOnly,
  deleteCase: readOnly,
  savePost: readOnly,
  deletePost: readOnly,
  saveSettings: readOnly,
  saveDonation: readOnly,
};

async function readOnly(): Promise<never> {
  throw new ReadOnlyBackendError();
}

let firestoreRepo: Promise<Repository> | null = null;

export async function getRepository(): Promise<Repository> {
  if (dataBackend() !== "firestore") return demoRepository;
  firestoreRepo ??= import("./firestore-repository").then((m) => m.createFirestoreRepository());
  return firestoreRepo;
}

/** Request-scoped cached read of the public dataset for server components. */
export const getPublicData = cache(async (): Promise<PublicDataset> => {
  const repo = await getRepository();
  return repo.loadPublic();
});
