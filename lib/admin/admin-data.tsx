"use client";

import type { User } from "firebase/auth";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { applyAdminAction, type AdminAction } from "@/lib/domain/admin-actions";
import { getClientAuth } from "@/lib/firebase/client";
import { useMode } from "@/lib/sandbox/mode-context";
import { loadSeed, mutate, resetSandbox, useSandboxState } from "@/lib/sandbox/store";
import type { Dataset } from "@/types/site";

export type RunResult = { ok: true; value?: unknown } | { ok: false; errors: Record<string, string> };

interface AdminContextValue {
  mode: "demo" | "firestore";
  data: Dataset | null;
  error: string | null;
  /** Connected mode only. */
  user: User | null;
  authReady: boolean;
  run: (action: AdminAction) => Promise<RunResult>;
  reset: () => void;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AdminContext = createContext<AdminContextValue | null>(null);

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used inside AdminDataProvider");
  return ctx;
}

function DemoProvider({ children }: { children: ReactNode }) {
  const sandbox = useSandboxState();
  const [seed, setSeed] = useState<Dataset | null>(null);
  useEffect(() => {
    if (!sandbox && !seed) loadSeed().then(setSeed);
  }, [sandbox, seed]);

  const run = useCallback(async (action: AdminAction): Promise<RunResult> => {
    const result = await mutate((ds, clock) => applyAdminAction(ds, action, clock));
    return result.ok ? { ok: true, value: result.value } : { ok: false, errors: result.errors };
  }, []);

  const value: AdminContextValue = {
    mode: "demo",
    data: sandbox ?? seed,
    error: null,
    user: null,
    authReady: true,
    run,
    reset: resetSandbox,
    signIn: async () => {},
    signOut: async () => {},
  };
  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

function ConnectedProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [data, setData] = useState<Dataset | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let unsub = () => {};
    getClientAuth().then(async (auth) => {
      const { onAuthStateChanged } = await import("firebase/auth");
      unsub = onAuthStateChanged(auth, (u) => {
        setUser(u);
        setAuthReady(true);
      });
    });
    return () => unsub();
  }, []);

  const refresh = useCallback(async () => {
    if (!user) return;
    const token = await user.getIdToken();
    const res = await fetch("/api/admin", { headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) {
      setError(res.status === 401 ? "This account is not an administrator." : "Could not load data.");
      return;
    }
    setError(null);
    setData(await res.json());
  }, [user]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch on sign-in
    refresh();
  }, [refresh]);

  const run = useCallback(
    async (action: AdminAction): Promise<RunResult> => {
      if (!user) return { ok: false, errors: { _form: "Please sign in again." } };
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${await user.getIdToken()}` },
        body: JSON.stringify(action),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) return { ok: false, errors: body.errors ?? { _form: body.error ?? "Request failed" } };
      await refresh();
      return { ok: true, value: body.value };
    },
    [user, refresh],
  );

  const value: AdminContextValue = {
    mode: "firestore",
    data,
    error,
    user,
    authReady,
    run,
    reset: () => {},
    signIn: async (email, password) => {
      const { signInWithEmailAndPassword } = await import("firebase/auth");
      await signInWithEmailAndPassword(await getClientAuth(), email, password);
    },
    signOut: async () => {
      const { signOut } = await import("firebase/auth");
      await signOut(await getClientAuth());
      setData(null);
      setError(null);
    },
  };
  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export function AdminDataProvider({ children }: { children: ReactNode }) {
  const mode = useMode();
  return mode === "demo" ? <DemoProvider>{children}</DemoProvider> : <ConnectedProvider>{children}</ConnectedProvider>;
}
