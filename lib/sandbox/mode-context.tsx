"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Dataset } from "@/types/site";
import { useSandboxState } from "./store";

const ModeContext = createContext<"demo" | "firestore">("demo");

export function ModeProvider({ mode, children }: { mode: "demo" | "firestore"; children: ReactNode }) {
  return <ModeContext.Provider value={mode}>{children}</ModeContext.Provider>;
}

export function useMode() {
  return useContext(ModeContext);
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
