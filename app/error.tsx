"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">
      <h1 className="font-display text-3xl font-semibold text-ink">Something went wrong</h1>
      <p className="mt-3 text-ink-soft">An unexpected error occurred. You can try again or return to the home page.</p>
      <div className="mt-6 flex justify-center gap-3">
        <button onClick={reset} className="rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white">Try again</button>
        <Link href="/" className="rounded-full border border-line px-5 py-2.5 text-sm font-semibold text-ink">Home</Link>
      </div>
    </div>
  );
}
