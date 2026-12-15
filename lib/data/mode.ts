/**
 * Runtime mode.
 *
 * - "demo" (default): read-only server, deterministic in-repo dataset, all
 *   interactive features run in a browser sandbox. Used by the public deployment.
 * - "firestore": connected mode for local development against the Firestore
 *   emulator (or a deliberately configured project). Never enabled publicly.
 */
export type DataBackend = "demo" | "firestore";

export function dataBackend(): DataBackend {
  return process.env.DATA_BACKEND === "firestore" ? "firestore" : "demo";
}

export function isConnectedMode(): boolean {
  return dataBackend() === "firestore";
}
