"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import { BrandMark } from "@/components/brand";
import { Field } from "@/components/form";
import { Button, Notice } from "@/components/ui";
import { AdminDataProvider, useAdmin } from "@/lib/admin/admin-data";
import { cn } from "@/lib/cn";

const NAV = [
  { label: "Dashboard", href: "/admin" },
  { label: "Applications", href: "/admin/applications" },
  { label: "Cases", href: "/admin/cases" },
  { label: "Stories", href: "/admin/posts" },
  { label: "Settings", href: "/admin/settings" },
];

function isActive(pathname: string, href: string) {
  return href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`);
}

function SignIn() {
  const { signIn, error } = useAdmin();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      await signIn(email, password);
    } catch {
      setMsg("Sign-in failed. Check the email and password.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main id="main" className="mx-auto w-full max-w-sm px-4 py-20">
      <h1 className="display text-3xl text-ink">Admin sign-in</h1>
      <p className="mt-2 text-sm text-ink-soft">Administrators only. Access requires an account with the admin role.</p>
      <form onSubmit={submit} className="mt-6 space-y-4">
        {msg || error ? <Notice tone="error">{msg ?? error}</Notice> : null}
        <Field label="Email" required>
          <input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field label="Password" required>
          <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>
        <Button type="submit" disabled={busy} className="w-full">{busy ? "Signing in…" : "Sign in"}</Button>
      </form>
    </main>
  );
}

function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { mode, user, authReady, reset, signOut, data, error } = useAdmin();
  const [confirmReset, setConfirmReset] = useState(false);

  if (mode === "firestore" && !authReady) {
    return <p className="p-10 text-ink-soft" role="status">Loading…</p>;
  }
  if (mode === "firestore" && !user) return <SignIn />;
  if (mode === "firestore" && error) {
    return (
      <main id="main" className="mx-auto w-full max-w-md px-4 py-20">
        <h1 className="display text-3xl text-ink">Access denied</h1>
        <Notice tone="error" className="mt-4">{error}</Notice>
        <Button variant="secondary" className="mt-6" onClick={signOut}>Sign out</Button>
      </main>
    );
  }

  return (
    <div className="flex flex-1 flex-col lg:flex-row">
      <aside className="border-b border-line bg-surface lg:sticky lg:top-0 lg:h-screen lg:w-60 lg:shrink-0 lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between gap-3 px-4 py-3 lg:block lg:px-5 lg:py-5">
          <Link href="/" className="flex items-center gap-2.5">
            <BrandMark className="h-8 w-8" />
            <span className="leading-tight">
              <span className="block text-sm font-bold text-ink">Wolf Project admin</span>
              <span className="block text-[0.7rem] text-ink-faint">← Back to site</span>
            </span>
          </Link>
          {mode === "demo" ? (
            <span className="rounded-full bg-notice px-2 py-0.5 text-[0.7rem] font-bold text-[#2b2100] lg:mt-3 lg:inline-block">
              Browser sandbox
            </span>
          ) : null}
        </div>
        <nav aria-label="Admin" className="overflow-x-auto px-2 pb-2 lg:px-3">
          <ul className="flex gap-1 lg:flex-col">
            {NAV.map((item) => {
              const pending = item.href === "/admin/applications" ? data?.applications.filter((a) => a.status === "submitted").length : 0;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive(pathname, item.href) ? "page" : undefined}
                    className={cn(
                      "flex items-center justify-between gap-3 whitespace-nowrap rounded-xl px-3 py-2 text-sm font-semibold",
                      isActive(pathname, item.href) ? "bg-brand-soft text-brand-deep" : "text-ink-soft hover:bg-paper hover:text-ink",
                    )}
                  >
                    {item.label}
                    {pending ? (
                      <span className="rounded-full bg-accent px-1.5 text-[0.7rem] text-white" aria-label={`${pending} new`}>
                        {pending}
                      </span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="hidden px-5 py-4 text-xs text-ink-faint lg:absolute lg:bottom-0 lg:block">
          {mode === "demo" ? (
            confirmReset ? (
              <div className="space-y-2">
                <p className="text-ink-soft">Discard all your demo changes?</p>
                <div className="flex gap-2">
                  <button type="button" className="font-semibold text-red-700 underline" onClick={() => { reset(); setConfirmReset(false); }}>
                    Reset
                  </button>
                  <button type="button" className="underline" onClick={() => setConfirmReset(false)}>Cancel</button>
                </div>
              </div>
            ) : (
              <button type="button" className="underline hover:text-ink" onClick={() => setConfirmReset(true)}>
                Reset demo data
              </button>
            )
          ) : (
            <button type="button" className="underline hover:text-ink" onClick={signOut}>Sign out</button>
          )}
        </div>
      </aside>
      <main id="main" className="min-w-0 flex-1 bg-paper">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-10">{children}</div>
      </main>
    </div>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  return (
    <AdminDataProvider>
      <Shell>{children}</Shell>
    </AdminDataProvider>
  );
}

export function AdminPageHeader({ title, intro, actions }: { title: string; intro?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="display text-3xl text-ink sm:text-4xl">{title}</h1>
        {intro ? <p className="mt-2 max-w-2xl text-ink-soft">{intro}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}

export function Loading() {
  return (
    <div className="space-y-4" role="status" aria-label="Loading">
      <div className="h-9 w-64 animate-pulse rounded-xl bg-line" />
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-28 animate-pulse rounded-2xl bg-line" />
        ))}
      </div>
      <div className="h-64 animate-pulse rounded-2xl bg-line" />
    </div>
  );
}
