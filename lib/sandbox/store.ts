"use client";

import { useSyncExternalStore } from "react";
import type { Clock, Result } from "@/lib/domain/actions";
import type { Dataset } from "@/types/site";

/**
 * Browser-only demo sandbox.
 *
 * Holds a copy of the demonstration dataset in localStorage once the visitor
 * changes something. Nothing is ever sent to a server. Clearing the key (via
 * "Reset demo") returns the site to the seeded dataset.
 */
export const SANDBOX_KEY = "wolf-project-demo-sandbox";
const SCHEMA_VERSION = 1;

interface Stored {
  schema: number;
  savedAt: string;
  dataset: Dataset;
}

type Listener = () => void;
const listeners = new Set<Listener>();
let state: Dataset | null = null;
let hydrated = false;

function readStorage(): Dataset | null {
  try {
    const raw = window.localStorage.getItem(SANDBOX_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Stored;
    if (parsed?.schema !== SCHEMA_VERSION || !parsed.dataset?.cases) return null;
    return parsed.dataset;
  } catch {
    return null;
  }
}

function writeStorage(dataset: Dataset | null) {
  try {
    if (!dataset) window.localStorage.removeItem(SANDBOX_KEY);
    else
      window.localStorage.setItem(
        SANDBOX_KEY,
        JSON.stringify({ schema: SCHEMA_VERSION, savedAt: new Date().toISOString(), dataset } satisfies Stored),
      );
  } catch {
    // Storage may be unavailable (private mode, quota). The sandbox still
    // works for the current page view; it just won't persist.
  }
}

function hydrate() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  state = readStorage();
  window.addEventListener("storage", (event) => {
    if (event.key !== SANDBOX_KEY) return;
    state = readStorage();
    emit();
  });
}

function emit() {
  for (const l of listeners) l();
}

function subscribe(listener: Listener) {
  hydrate();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  hydrate();
  return state;
}

function getServerSnapshot() {
  return null;
}

/** The sandbox dataset, or null when the visitor hasn't changed anything. */
export function useSandboxState(): Dataset | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** Loads the seeded dataset on demand (separate chunk; not in every page). */
export async function loadSeed(): Promise<Dataset> {
  const { buildDemoDataset } = await import("@/data/demo");
  return structuredClone(buildDemoDataset());
}

/** Current dataset: sandbox copy if present, otherwise the seed. */
export async function currentDataset(): Promise<Dataset> {
  hydrate();
  return state ?? (await loadSeed());
}

function randomHex(bytes: number): string {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return Array.from(arr, (b) => b.toString(16).padStart(2, "0")).join("");
}

export const browserClock: Clock = {
  now: () => new Date(),
  id: (prefix) => `${prefix}-sbx-${randomHex(4)}`,
  token: () => `sbx-${randomHex(16)}`,
};

/**
 * Applies a pure action to the current dataset and persists it on success.
 */
export async function mutate<T>(action: (ds: Dataset, clock: Clock) => Result<T>): Promise<Result<T>> {
  const ds = await currentDataset();
  const result = action(ds, browserClock);
  if (result.ok) {
    state = result.data;
    writeStorage(state);
    emit();
  }
  return result;
}

export function resetSandbox() {
  state = null;
  writeStorage(null);
  emit();
}
