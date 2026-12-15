import type { Metadata } from "next";
import { ButtonLink, PageHeader, SectionHeading } from "@/components/ui";
import { getPublicData } from "@/lib/data/repository";
import { formatDate } from "@/lib/domain/metrics";

export const metadata: Metadata = {
  title: "How it works",
  description: "How the fictional Tallgrass Lifeline reviews applications and pays partner clinics.",
};

const steps = [
  { title: "Diagnosis and estimate", body: "A partner clinic examines the dog and provides a written estimate for emergency treatment." },
  { title: "Application", body: "The family completes a short application, usually from the clinic waiting room. It takes about five minutes." },
  { title: "Verification", body: "A coordinator confirms the estimate directly with the clinic and checks the case meets the criteria below." },
  { title: "Commitment", body: "Approved support is committed to the clinic, typically within the same shift, so treatment can begin." },
  { title: "Fundraising and updates", body: "The case is published. Supporters can give to it, and the family can post updates from a private portal link." },
  { title: "Reporting", body: "Every payment and outcome appears on the transparency dashboard, including memorial cases." },
];

const criteria = [
  "The condition is an emergency or urgent and treatment is likely to help.",
  "The treating clinic is a partner clinic and has provided a written estimate.",
  "The family can contribute something, even if small, and agrees to share updates.",
  "Funds are paid only to the clinic — never to individuals.",
];

const outOfScope = [
  "Routine, planned or elective procedures",
  "Ongoing management of long-term conditions",
  "Costs already paid in full",
];

export default async function HowItWorksPage() {
  const { clinics, settings } = await getPublicData();
  return (
    <>
      <PageHeader
        eyebrow="How it works"
        title="From estimate to outcome"
        intro="The process the platform is designed around. The organisation and its rules are fictional, but the workflow is modelled on how emergency assistance funds commonly operate."
      />

      <section className="shell py-12 sm:py-16">
        <ol className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title} className="card p-6">
              <span className="display text-4xl text-pine">{String(i + 1).padStart(2, "0")}</span>
              <h2 className="mt-3 text-lg font-semibold text-ink">{s.title}</h2>
              <p className="mt-2 leading-relaxed text-ink-soft">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-y border-line bg-surface/70">
        <div className="shell grid gap-10 py-12 sm:py-16 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="Criteria" title="Who the lifeline is for" />
            <ul className="mt-6 space-y-3">
              {criteria.map((c) => (
                <li key={c} className="flex gap-3 text-ink-soft">
                  <span aria-hidden="true" className="mt-1 text-pine">✓</span>
                  {c}
                </li>
              ))}
            </ul>
            <h3 className="mt-8 font-semibold text-ink">Not covered</h3>
            <ul className="mt-3 space-y-2">
              {outOfScope.map((c) => (
                <li key={c} className="flex gap-3 text-ink-soft">
                  <span aria-hidden="true" className="mt-0.5 text-ink-faint">–</span>
                  {c}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/apply">{settings.acceptingApplications ? "Try the application" : "Applications paused"}</ButtonLink>
            </div>
          </div>
          <div>
            <SectionHeading eyebrow="Partner clinics" title="A network of fictional clinics" />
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
        </div>
      </section>
    </>
  );
}
