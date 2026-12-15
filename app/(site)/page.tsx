import Image from "next/image";
import Link from "next/link";
import { BRAND } from "@/components/brand";
import { SampleNotice } from "@/components/sample-badge";
import { ButtonLink, SectionHeading } from "@/components/ui";
import { FeaturedCases, FundSnapshot } from "@/components/views/home-sections";
import { mission, pillars, status, wolfStats } from "@/data/organisation";
import { siteMode } from "@/lib/data/mode";
import { getPublicData } from "@/lib/data/repository";
import { formatDate, summarize } from "@/lib/domain/metrics";
import { POST_CATEGORIES } from "@/types/site";

export default async function HomePage() {
  const demo = siteMode() === "demo";
  const data = await getPublicData();
  const summary = summarize(data);
  const latest = [...data.posts].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)).slice(0, 3);

  return (
    <>
      {/* Hero */}
      <section className="overflow-hidden border-b border-line">
        <div className="shell grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.1fr_0.9fr] lg:py-20">
          <div>
            <p className="eyebrow">Access to Care Lifeline · an initiative under SGT Canines</p>
            <h1 className="display mt-3 text-[2.5rem] uppercase leading-[1.02] text-ink sm:text-6xl">
              {mission.headline}
            </h1>
            <span aria-hidden="true" className="mt-6 block h-1 w-20 rounded-full bg-brand" />
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft">{mission.intro}</p>
            <p className="mt-3 max-w-xl text-ink-soft">{status.summary}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/about">Read Wolf&apos;s story</ButtonLink>
              <ButtonLink href="/how-it-works" variant="secondary">
                How the lifeline works
              </ButtonLink>
            </div>
          </div>
          <figure className="card overflow-hidden shadow-[0_20px_60px_rgba(17,17,17,0.10)]">
            <div className="relative aspect-[4/5] sm:aspect-[4/3] lg:aspect-[4/5]">
              <Image
                src="/story/wolf-hero-2.jpg"
                alt="Wolf, a husky in a recovery cone, resting his head against his owner at the vet"
                fill
                priority
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover object-[50%_72%]"
              />
            </div>
            <figcaption className="p-5">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-accent-deep">Meet Wolf</p>
              <p className="mt-1 font-bold text-ink">Given a 0–10% chance of survival. The dog who started it all.</p>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Wolf's numbers */}
      <section className="bg-ink text-white" aria-labelledby="wolf-numbers">
        <div className="shell py-12">
          <h2 id="wolf-numbers" className="sr-only">Wolf&apos;s story in numbers</h2>
          <dl className="grid gap-8 sm:grid-cols-3">
            {wolfStats.map((s) => (
              <div key={s.label}>
                <dt className="text-xs font-bold uppercase tracking-[0.16em] text-white/70">{s.label}</dt>
                <dd className="display mt-2 text-4xl">{s.value}</dd>
                <dd className="mt-2 text-sm leading-relaxed text-white/75">{s.note}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* How we help */}
      <section className="shell py-16 sm:py-20" aria-labelledby="help">
        <div id="help">
          <SectionHeading eyebrow="How The Wolf Project helps" title={mission.statement} intro={mission.paragraphs[0]} />
        </div>
        <ul className="mt-10 grid gap-4 md:grid-cols-3">
          {pillars.map((p, i) => (
            <li key={p.title} className="card p-6">
              <span className="display text-3xl text-brand">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-3 text-lg font-bold text-ink">{p.title}</h3>
              <p className="mt-2 leading-relaxed text-ink-soft">{p.body}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Cases + fund */}
      <section className="border-y border-line bg-surface/70" aria-labelledby="open-cases">
        <div className="shell py-16 sm:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div id="open-cases">
              <SectionHeading
                eyebrow={demo ? "Platform demonstration" : "Open cases"}
                title="Dogs waiting on a deposit"
                intro={
                  demo
                    ? "This is how cases will appear once the lifeline is operational. The dogs and figures below are sample data."
                    : undefined
                }
              />
            </div>
            <Link href="/cases" className="font-semibold text-brand underline-offset-4 hover:underline">
              All cases →
            </Link>
          </div>
          <div className="mt-8">
            <FeaturedCases cases={data.cases} clinics={data.clinics} />
          </div>
          <div className="mt-10 grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <FundSnapshot summary={summary} phaseLabel={data.settings.phaseLabel} />
            <div>
              <h3 className="display text-2xl text-ink">Open books, by default</h3>
              <p className="mt-3 leading-relaxed text-ink-soft">
                Every gift, every clinic payment and every case outcome is reported publicly on the transparency
                dashboard — including the cases that don&apos;t end the way everyone hoped.
              </p>
              <Link href="/transparency" className="mt-4 inline-block font-semibold text-brand underline underline-offset-4">
                See the dashboard
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Try the platform (demo only) */}
      {demo ? (
        <section className="shell py-16 sm:py-20" aria-labelledby="try">
          <div id="try">
            <SectionHeading
              eyebrow="Explore the platform"
              title="Every workflow is interactive — and stays in your browser"
              intro="In demonstration mode, forms save to a private sandbox in this browser only. Nothing is sent to a server, and you can reset at any time."
            />
          </div>
          <ul className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[
              { href: "/apply", title: "Apply for help", body: "A validated, multi-step intake form with sample data." },
              { href: "/admin/applications", title: "Review applications", body: "Approve a case and generate a family portal link." },
              { href: "/portal/clover?token=demo-portal-clover", title: "Family portal", body: "Post a recovery update as a family would." },
              { href: "/donate", title: "Simulated giving", body: "Watch a case's progress and the dashboard update." },
            ].map((t) => (
              <li key={t.href}>
                <Link href={t.href} className="card block h-full p-5 transition-colors hover:border-brand/40">
                  <h3 className="font-bold text-ink">{t.title} →</h3>
                  <p className="mt-1 text-sm text-ink-soft">{t.body}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* Stories */}
      <section className="shell pb-4 pt-16 sm:pt-20" aria-labelledby="journal">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div id="journal">
            <SectionHeading eyebrow="Stories" title="Emergency signs, case updates and clinic notes" />
          </div>
          <Link href="/blog" className="font-semibold text-brand underline-offset-4 hover:underline">
            All stories →
          </Link>
        </div>
        <div className="mt-6">
          <SampleNotice>Articles in the demonstration are sample content written to show the publishing tools.</SampleNotice>
        </div>
        <ul className="mt-6 grid gap-6 md:grid-cols-3">
          {latest.map((p) => (
            <li key={p.slug} className="card p-6">
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-accent-deep">{POST_CATEGORIES[p.category]}</p>
              <h3 className="mt-2 text-xl font-bold text-ink">
                <Link href={`/blog/${p.slug}`} className="hover:text-brand">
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

      {/* Closing CTA */}
      <section className="shell pt-16 sm:pt-20">
        <div className="rounded-[2rem] bg-ink px-6 py-12 text-center text-white sm:px-12">
          <h2 className="display text-3xl uppercase sm:text-4xl">Your dog can stay.</h2>
          <p className="mx-auto mt-4 max-w-2xl text-white/80">{status.operational} Follow along as the lifeline grows.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <a
              href={BRAND.instagram}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-ink hover:bg-paper"
            >
              Follow on Instagram<span className="sr-only"> (opens in a new tab)</span>
            </a>
            <a
              href={BRAND.officialSite}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center rounded-full border border-white/40 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
            >
              Official website<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
