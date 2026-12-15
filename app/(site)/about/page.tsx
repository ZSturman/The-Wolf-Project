import type { Metadata } from "next";
import Image from "next/image";
import { BRAND } from "@/components/brand";
import { ButtonLink, Notice, PageHeader, SectionHeading } from "@/components/ui";
import { mission, status, wolfStory } from "@/data/organisation";
import { siteMode } from "@/lib/data/mode";
import { REPO_URL } from "@/lib/site-url";

export const metadata: Metadata = {
  title: "About The Wolf Project",
  description: "Wolf's story, the mission behind the Access to Care Lifeline, and how this platform works.",
};

const capabilities = [
  { name: "Case fundraising pages", demo: "Sample cases", prod: "Ready — cases managed in the admin" },
  { name: "Application intake", demo: "Saved in your browser only", prod: "Built; off until INTAKE_ENABLED is set" },
  { name: "Admin review & approval", demo: "Browser sandbox", prod: "Built; Firebase sign-in with admin role" },
  { name: "Family update portal", demo: "Sample portal link", prod: "Built; private link per approved case" },
  { name: "Transparency dashboard", demo: "Sample figures", prod: "Ready — reports recorded gifts and payments" },
  { name: "Online donations", demo: "Simulated, no payment", prod: "Links to an external donation form when configured; no payments processed here" },
  { name: "Email notifications & photo uploads", demo: "Not included", prod: "Not yet built" },
];

export default function AboutPage() {
  const demo = siteMode() === "demo";
  return (
    <>
      <PageHeader eyebrow="About The Wolf Project" title="Your dog can stay." intro={mission.intro} />

      <section className="shell py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
          <div className="space-y-4 text-lg leading-relaxed text-ink-soft">
            <p className="font-bold text-ink">{mission.statement}</p>
            {mission.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <Notice tone="info" title={status.phase}>
              {status.operational} {status.summary}
            </Notice>
          </div>
          <figure className="card overflow-hidden">
            <div className="relative mx-auto aspect-[750/964] max-w-sm">
              <Image src="/story/wolf-hero.webp" alt="Pencil portrait of Wolf, a husky with one brown and one blue eye" fill sizes="384px" className="object-contain" />
            </div>
            <figcaption className="border-t border-line p-4 text-sm text-ink-soft">Wolf — the husky behind The Wolf Project.</figcaption>
          </figure>
        </div>
      </section>

      <section className="border-y border-line bg-surface/70" aria-labelledby="story">
        <div className="shell py-12 sm:py-16">
          <div id="story">
            <SectionHeading eyebrow="Wolf's story" title="How one dog inspired the mission" />
          </div>
          <div className="mt-10 grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
            <figure className="card h-fit overflow-hidden">
              <div className="relative aspect-[3/4]">
                <Image src="/story/wolf-hero-2.jpg" alt="Wolf in a recovery cone at the vet, resting against his owner" fill sizes="(min-width: 1024px) 30vw, 100vw" className="object-cover object-[50%_72%]" />
              </div>
              <figcaption className="p-4 text-sm text-ink-soft">
                Wolf during treatment.{" "}
                <a href={BRAND.video} target="_blank" rel="noreferrer" className="font-semibold text-brand underline">
                  Watch his story<span className="sr-only"> (opens in a new tab)</span>
                </a>
              </figcaption>
            </figure>
            <div className="space-y-10">
              {wolfStory.map((ch) => (
                <article key={ch.title}>
                  <h3 className="display text-2xl text-ink">{ch.title}</h3>
                  <p className="mt-3 text-lg font-semibold text-ink">{ch.lead}</p>
                  {ch.paragraphs.map((p) => (
                    <p key={p} className="mt-3 leading-relaxed text-ink-soft">{p}</p>
                  ))}
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="platform" className="shell scroll-mt-24 py-12 sm:py-16">
        <SectionHeading
          eyebrow="About this platform"
          title={demo ? "You're viewing the demonstration" : "The platform behind the lifeline"}
          intro={
            demo
              ? "This deployment shows the case-funding platform being built for The Wolf Project. Cases, applications, clinics and donation figures are sample data. Nothing you enter is stored on a server or sent anywhere, and no payments are processed."
              : "Cases, applications and reporting are managed through this platform."
          }
        />
        {demo ? (
          <Notice tone="demo" title="If your dog needs help right now" className="mt-6 max-w-2xl">
            Contact your nearest emergency veterinary clinic. Applications made on this demonstration are not received
            by anyone.
          </Notice>
        ) : null}
        <div className="card mt-8 overflow-x-auto" tabIndex={0} role="region" aria-label="Platform capabilities (scrollable)">
          <table className="w-full min-w-[36rem] text-left text-sm">
            <caption className="sr-only">Platform capabilities by mode</caption>
            <thead className="border-b border-line text-xs uppercase tracking-wider text-ink-faint">
              <tr>
                <th scope="col" className="px-4 py-3">Capability</th>
                <th scope="col" className="px-4 py-3">Demonstration</th>
                <th scope="col" className="px-4 py-3">Production</th>
              </tr>
            </thead>
            <tbody>
              {capabilities.map((c) => (
                <tr key={c.name} className="border-b border-line last:border-0">
                  <th scope="row" className="px-4 py-3 font-semibold text-ink">{c.name}</th>
                  <td className="px-4 py-3 text-ink-soft">{c.demo}</td>
                  <td className="px-4 py-3 text-ink-soft">{c.prod}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          {demo ? <ButtonLink href="/admin">Open the demo admin</ButtonLink> : null}
          <a href={REPO_URL} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center rounded-full border border-line bg-surface px-5 py-2.5 text-sm font-semibold text-ink hover:border-brand/40">
            Source code on GitHub<span className="sr-only"> (opens in a new tab)</span>
          </a>
          <ButtonLink href="/blog/building-a-sandboxed-demo" variant="secondary">How the demo stays safe</ButtonLink>
        </div>
      </section>
    </>
  );
}
