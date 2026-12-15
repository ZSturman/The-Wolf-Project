import Link from "next/link";
import { DogPortrait } from "@/components/dog-portrait";
import { ButtonLink, SectionHeading } from "@/components/ui";
import { FeaturedCases, FundSnapshot } from "@/components/views/home-sections";
import { getPublicData } from "@/lib/data/repository";
import { formatDate, summarize } from "@/lib/domain/metrics";
import { POST_CATEGORIES } from "@/types/site";

const steps = [
  {
    title: "A clinic gives an estimate",
    body: "A partner emergency clinic diagnoses the dog and provides a written treatment estimate.",
  },
  {
    title: "The family applies",
    body: "A short application explains the situation. Coordinators verify the estimate with the clinic.",
  },
  {
    title: "Funds go to the clinic",
    body: "Approved support is paid directly to the clinic so treatment can start — never to individuals.",
  },
  {
    title: "Everyone sees the outcome",
    body: "Each case shows progress, treatment updates and every payment on the transparency dashboard.",
  },
];

export default async function HomePage() {
  const data = await getPublicData();
  const featured = data.cases.find((c) => c.featured && c.status === "active") ?? data.cases[0];
  const summary = summarize(data);
  const latest = [...data.posts].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)).slice(0, 3);

  return (
    <>
      {/* Hero */}
      <section className="overflow-hidden border-b border-line">
        <div className="shell grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.1fr_0.9fr] lg:py-20">
          <div>
            <p className="eyebrow">A fictional emergency vet-care fund</p>
            <h1 className="display mt-3 text-[2.6rem] leading-[1.05] text-ink sm:text-6xl">
              When treatment exists, the deposit shouldn&apos;t decide.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-soft">
              Tallgrass Lifeline is an imagined community fund that helps families cover emergency
              veterinary deposits, paid directly to partner clinics. This site demonstrates the
              platform that would run it — case fundraising, intake review, a family portal and
              public reporting.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/cases">Browse cases</ButtonLink>
              <ButtonLink href="/admin" variant="secondary">
                Open the demo admin
              </ButtonLink>
            </div>
          </div>
          {featured ? (
            <Link
              href={`/cases/${featured.slug}`}
              className="card group relative block overflow-hidden shadow-[0_20px_60px_rgba(27,36,32,0.10)]"
            >
              <div className="aspect-[4/3]">
                <DogPortrait art={featured.art} name={featured.name} />
              </div>
              <div className="flex items-center justify-between gap-4 p-5">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-clay-deep">Featured case</p>
                  <p className="display mt-1 text-2xl text-ink">{featured.name}</p>
                  <p className="text-sm text-ink-soft">{featured.condition}</p>
                </div>
                <span aria-hidden="true" className="text-2xl text-pine transition-transform group-hover:translate-x-1">→</span>
              </div>
            </Link>
          ) : null}
        </div>
      </section>

      {/* Open cases */}
      <section className="shell py-16 sm:py-20" aria-labelledby="open-cases">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div id="open-cases">
            <SectionHeading eyebrow="Open cases" title="Dogs waiting on a deposit" />
          </div>
          <Link href="/cases" className="font-semibold text-pine underline-offset-4 hover:underline">
            All cases →
          </Link>
        </div>
        <div className="mt-8">
          <FeaturedCases cases={data.cases} clinics={data.clinics} />
        </div>
      </section>

      {/* How it works + fund */}
      <section className="border-y border-line bg-surface/70">
        <div className="shell grid gap-12 py-16 sm:py-20 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <SectionHeading
              eyebrow="How it works"
              title="Four steps, from estimate to outcome"
              intro="The workflow the platform models end to end. Try each step yourself in the demo."
            />
            <ol className="mt-8 grid gap-4 sm:grid-cols-2">
              {steps.map((s, i) => (
                <li key={s.title} className="card p-5">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-pine-soft text-sm font-bold text-pine-deep">
                    {i + 1}
                  </span>
                  <h3 className="mt-3 font-semibold text-ink">{s.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink-soft">{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
          <div className="lg:pt-14">
            <FundSnapshot summary={summary} phaseLabel={data.settings.phaseLabel} />
            <p className="mt-3 text-sm text-ink-soft">
              Every figure is generated from a deterministic seed.{" "}
              <Link href="/transparency" className="font-semibold text-pine underline underline-offset-4">
                See the dashboard
              </Link>
            </p>
          </div>
        </div>
      </section>

      {/* Try the demo */}
      <section className="shell py-16 sm:py-20" aria-labelledby="try">
        <SectionHeading
          eyebrow="Explore the demo"
          title="Every workflow is interactive — and stays in your browser"
          intro="Forms write to a private sandbox in this browser only. Nothing is sent to a server, and you can reset at any time."
        />
        <ul className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[
            { href: "/apply", title: "Apply for help", body: "A validated, multi-step intake form with sample data." },
            { href: "/admin/applications", title: "Review applications", body: "Approve a case and generate a family portal link." },
            { href: "/portal/clover?token=demo-portal-clover", title: "Family portal", body: "Post a recovery update as a family would." },
            { href: "/donate", title: "Simulated giving", body: "Watch a case progress bar and dashboard update." },
          ].map((t) => (
            <li key={t.href}>
              <Link href={t.href} className="card block h-full p-5 transition-colors hover:border-pine/40">
                <h3 className="font-semibold text-ink">{t.title} →</h3>
                <p className="mt-1 text-sm text-ink-soft">{t.body}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Journal */}
      <section className="shell pb-4" aria-labelledby="journal">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div id="journal">
            <SectionHeading eyebrow="Journal" title="Notes from the clinic floor — and the codebase" />
          </div>
          <Link href="/blog" className="font-semibold text-pine underline-offset-4 hover:underline">
            All posts →
          </Link>
        </div>
        <ul className="mt-8 grid gap-6 md:grid-cols-3">
          {latest.map((p) => (
            <li key={p.slug} className="card p-6">
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-clay-deep">{POST_CATEGORIES[p.category]}</p>
              <h3 className="display mt-2 text-xl text-ink">
                <Link href={`/blog/${p.slug}`} className="hover:text-pine">
                  {p.title}
                </Link>
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{p.excerpt}</p>
              <p className="mt-4 text-xs text-ink-faint">
                {formatDate(p.publishedAt)} · {p.readingMinutes} min read
              </p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
