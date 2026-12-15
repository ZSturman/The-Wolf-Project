import Link from "next/link";

export default function RootNotFound() {
  return (
    <main className="mx-auto max-w-lg px-4 py-24 text-center">
      <h1 className="font-display text-3xl font-semibold text-ink">Page not found</h1>
      <p className="mt-3 text-ink-soft">This page doesn&apos;t exist in the demonstration.</p>
      <Link href="/" className="mt-6 inline-block rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white">Back to home</Link>
    </main>
  );
}
