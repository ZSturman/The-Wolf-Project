import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink, Notice, PageHeader, SectionHeading } from "@/components/ui";
import { REPO_URL } from "@/lib/site-url";

export const metadata: Metadata = {
  title: "About this demonstration",
  description: "What this portfolio project is, what it isn't, and how it was built.",
};

const stack = [
  { name: "Next.js 16 App Router", note: "Server components for content, client components for interactive workflows; a request proxy enforces read-only mode." },
  { name: "TypeScript + Zod", note: "One set of validation schemas shared by the browser sandbox and the API." },
  { name: "Tailwind CSS 4", note: "Token-based design system with WCAG AA text contrast." },
  { name: "Firebase Admin (optional)", note: "Connected mode runs against the Firestore and Auth emulators, with admin access gated by a custom claim." },
  { name: "Markdoc", note: "Long-form case stories and journal posts, rendered without raw HTML." },
  { name: "Vitest + Playwright + axe", note: "Unit tests for domain rules and data integrity; end-to-end and accessibility tests in CI." },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About"
        title="A working demo of a lifeline platform"
        intro="Tallgrass Lifeline is an invented organisation. This site exists to demonstrate the software an emergency veterinary assistance fund could use."
      />

      <section id="demo" className="shell scroll-mt-24 py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <SectionHeading eyebrow="Disclaimer" title="Unofficial, fictional, and safe to explore" />
            <div className="mt-6 space-y-4 text-lg leading-relaxed text-ink-soft">
              <p>
                This is an <strong className="text-ink">unofficial software demonstration</strong> built as a
                portfolio project. It is not operated, endorsed or authorised by any charity, animal-welfare
                organisation or veterinary practice.
              </p>
              <p>
                Every organisation, clinic, dog, family, application, donation and place name on this site is
                fictional. Illustrations are original artwork. Any resemblance to real people, animals or
                organisations is coincidental.
              </p>
              <p>
                The site cannot accept money, applications or personal information. Interactive features save
                only to a sandbox in your own browser, and the server rejects every attempt to write data.
              </p>
            </div>
          </div>
          <div className="space-y-4">
            <Notice tone="demo" title="If you need help for a real animal">
              Contact your local emergency veterinary clinic directly. This website cannot help with real cases.
            </Notice>
            <Notice tone="info" title="Resetting the demo">
              Use “Reset demo data” in the yellow banner, or the reset button in the admin dashboard, to clear your
              local sandbox and return to the original dataset.
            </Notice>
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-surface/70">
        <div className="shell py-12 sm:py-16">
          <SectionHeading
            eyebrow="How it's built"
            title="Engineering highlights"
            intro={
              <>
                The full write-up, tests and setup instructions are in the{" "}
                <a href={REPO_URL} target="_blank" rel="noreferrer" className="font-semibold text-pine underline underline-offset-4">
                  source repository
                </a>
                .
              </>
            }
          />
          <ul className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {stack.map((s) => (
              <li key={s.name} className="card p-5">
                <h3 className="font-semibold text-ink">{s.name}</h3>
                <p className="mt-1 text-sm leading-relaxed text-ink-soft">{s.note}</p>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/admin">Open the demo admin</ButtonLink>
            <ButtonLink href="/blog/building-a-sandboxed-demo" variant="secondary">How the sandbox works</ButtonLink>
          </div>
          <p className="mt-6 text-sm text-ink-soft">
            Looking for the journal&apos;s build notes? <Link href="/blog" className="font-semibold text-pine underline underline-offset-4">Browse the journal</Link>.
          </p>
        </div>
      </section>
    </>
  );
}
