import Link from "next/link";
import { BRAND, BrandLockup } from "@/components/brand";
import { siteMode } from "@/lib/data/mode";
import { REPO_URL } from "@/lib/site-url";

type FooterLink = { label: string; href: string };

export function SiteFooter() {
  const demo = siteMode() === "demo";
  const columns: { title: string; links: FooterLink[] }[] = [
    {
      title: "Explore",
      links: [
        { label: "Cases", href: "/cases" },
        { label: "How it works", href: "/how-it-works" },
        { label: "Transparency", href: "/transparency" },
        { label: "Stories", href: "/blog" },
      ],
    },
    {
      title: "The Wolf Project",
      links: [
        { label: "About & Wolf's story", href: "/about" },
        { label: "Official website", href: BRAND.officialSite },
        { label: "Instagram", href: BRAND.instagram },
        { label: BRAND.parentOrg.name, href: BRAND.parentOrg.href },
      ],
    },
    demo
      ? {
          title: "Try the demo",
          links: [
            { label: "Apply for help", href: "/apply" },
            { label: "Simulated giving", href: "/donate" },
            { label: "Family portal", href: "/portal/clover?token=demo-portal-clover" },
            { label: "Admin dashboard", href: "/admin" },
          ],
        }
      : {
          title: "Platform",
          links: [
            { label: "Get help", href: "/apply" },
            { label: "Give", href: "/donate" },
            { label: "RSS feed", href: "/feed.xml" },
          ],
        },
  ];

  return (
    <footer className="mt-24 border-t border-line bg-surface">
      <div className="shell grid gap-10 py-12 md:grid-cols-[1.4fr_2fr]">
        <div className="max-w-sm">
          <BrandLockup />
          <p className="mt-4 text-sm leading-relaxed text-ink-soft">
            {BRAND.initiative}. We help families access emergency veterinary care so dogs can stay in the homes
            where they belong.
          </p>
          {demo ? (
            <p className="mt-3 rounded-xl bg-[#fdf6dc] px-3 py-2 text-xs text-[#4d3a00]">
              This deployment is a demonstration of the platform. Sample cases, applications and donation figures
              are not real. To support The Wolf Project, use the{" "}
              <a href={BRAND.officialSite} className="font-semibold underline" rel="noreferrer" target="_blank">official website</a>.
            </p>
          ) : null}
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {columns.map((col) => (
            <div key={col.title}>
              <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-ink-faint">{col.title}</h2>
              <ul className="mt-3 space-y-2 text-sm">
                {col.links.map((l) => (
                  <li key={l.href}>
                    {l.href.startsWith("http") ? (
                      <a href={l.href} className="text-ink-soft hover:text-ink" rel="noreferrer" target="_blank">
                        {l.label} <span aria-hidden="true">↗</span>
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    ) : (
                      <Link href={l.href} className="text-ink-soft hover:text-ink">
                        {l.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-line">
        <div className="shell flex flex-col gap-1 py-4 text-xs text-ink-faint sm:flex-row sm:justify-between">
          <p>© The Wolf Project. Name, logo, photographs and organisational content belong to The Wolf Project.</p>
          <p>
            Platform software{" "}
            <a href={REPO_URL} className="underline" rel="noreferrer" target="_blank">
              open source (MIT)
            </a>
            . Not veterinary advice.
          </p>
        </div>
      </div>
    </footer>
  );
}
