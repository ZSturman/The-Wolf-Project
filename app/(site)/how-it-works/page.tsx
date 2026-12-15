import type { Metadata } from "next";
import { SampleBadge } from "@/components/sample-badge";
import { ButtonLink, PageHeader, SectionHeading } from "@/components/ui";
import { emergencyCosts, faq, principles, status } from "@/data/organisation";
import { siteMode } from "@/lib/data/mode";
import { getPublicData } from "@/lib/data/repository";
import { formatDate } from "@/lib/domain/metrics";

export const metadata: Metadata = {
  title: "How it works",
  description: "How The Wolf Project's Access to Care Lifeline evaluates emergencies and pays veterinary partners.",
};

const steps = [
  { title: "Diagnosis and estimate", body: "A veterinary partner examines the dog and provides a written treatment estimate." },
  { title: "Application", body: "The family completes a short application explaining the emergency." },
  { title: "Evaluation", body: "The case is evaluated on medical viability, urgency, ethical responsibility and available resources." },
  { title: "Support goes to the clinic", body: "Approved support is paid directly to the veterinary provider so treatment can begin — never to individuals." },
  { title: "Updates", body: "Supporters follow the case, and the family can post updates through a private link." },
  { title: "Reporting", body: "Every payment and outcome is reported publicly, including the cases that don't end the way everyone hoped." },
];

export default async function HowItWorksPage() {
  const demo = siteMode() === "demo";
  const { clinics } = await getPublicData();
  return (
    <>
      <PageHeader
        eyebrow="Access to care"
        title="A lifeline when treatment exists — but access to care does not"
        intro="Emergency veterinary deposits can reach thousands of dollars before treatment even begins. The lifeline exists for the moment where diagnosis becomes a decision."
      />

      <section className="shell py-12 sm:py-16" aria-labelledby="costs">
        <div id="costs">
          <SectionHeading eyebrow="The cost of an emergency" title="What families face at the front desk" />
        </div>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {emergencyCosts.map((c) => (
            <li key={c.title} className="card p-6">
              <h3 className="font-bold text-ink">{c.title}</h3>
              <p className="display mt-2 text-2xl text-brand">{c.range}</p>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{c.note}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-y border-line bg-surface/70" aria-labelledby="steps">
        <div className="shell py-12 sm:py-16">
          <div id="steps">
            <SectionHeading eyebrow="The process" title="From estimate to outcome" intro={status.operational} />
          </div>
          <ol className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.title} className="card p-6">
                <span className="display text-3xl text-brand">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-3 text-lg font-bold text-ink">{s.title}</h3>
                <p className="mt-2 leading-relaxed text-ink-soft">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="shell grid gap-12 py-12 sm:py-16 lg:grid-cols-2">
        <div>
          <SectionHeading eyebrow="Our principles" title="How every case is considered" />
          <ul className="mt-6 space-y-3">
            {principles.map((p) => (
              <li key={p} className="flex gap-3 text-ink-soft">
                <span aria-hidden="true" className="mt-0.5 font-bold text-brand">✓</span>
                {p}
              </li>
            ))}
          </ul>
          <div className="mt-8">
            <ButtonLink href="/apply">{demo ? "Try the application (demo)" : "Get help"}</ButtonLink>
          </div>
        </div>
        <div>
          <SectionHeading eyebrow="Questions" title="Frequently asked" />
          <dl className="mt-6 divide-y divide-line rounded-2xl border border-line bg-surface">
            {faq.map((f) => (
              <div key={f.question} className="px-5 py-4">
                <dt className="font-bold text-ink">{f.question}</dt>
                <dd className="mt-1 text-ink-soft">{f.answer}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="border-t border-line bg-surface/70" aria-labelledby="partners">
        <div className="shell py-12 sm:py-16">
          <div id="partners" className="flex flex-wrap items-center gap-3">
            <SectionHeading eyebrow="Veterinary partners" title="Partner clinics" />
            <SampleBadge label="Sample clinics" className="mt-6" />
          </div>
          <ul className="mt-6 divide-y divide-line rounded-2xl border border-line bg-surface">
            {clinics.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-4">
                <span>
                  <span className="block font-semibold text-ink">{c.name}</span>
                  <span className="block text-sm text-ink-soft">{c.town} · {c.kind}</span>
                </span>
                <span className="text-xs text-ink-faint">Partner since {formatDate(c.partnerSince, "short")}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
