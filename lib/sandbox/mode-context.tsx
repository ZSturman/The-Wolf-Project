"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { PublicSiteConfig } from "@/lib/data/mode";
import type { Dataset } from "@/types/site";
import { useSandboxState } from "./store";

const DEFAULT: PublicSiteConfig = { backend: "demo", site: "demo", intakeEnabled: false, donationUrl: null };
const ConfigContext = createContext<PublicSiteConfig>(DEFAULT);

export function ModeProvider({ config, children }: { config: PublicSiteConfig; children: ReactNode }) {
  return <ConfigContext.Provider value={config}>{children}</ConfigContext.Provider>;
}

/** Data backend: "demo" (browser sandbox) or "firestore". */
export function useMode() {
  return useContext(ConfigContext).backend;
}

/** Full public site configuration (mode, feature flags). */
export function useSiteConfig() {
  return useContext(ConfigContext);
}

/**
 * Returns `select(sandbox)` when the visitor has local demo changes, otherwise
 * the server-rendered value. The first client render always matches the server
 * render, so there is no hydration mismatch.
 */
export function useOverlay<T>(serverValue: T, select: (ds: Dataset) => T): T {
  const mode = useMode();
  const sandbox = useSandboxState();
  if (mode !== "demo" || !sandbox) return serverValue;
  return select(sandbox);
}
