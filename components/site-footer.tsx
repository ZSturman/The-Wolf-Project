import Link from "next/link";
import { BrandLockup } from "@/components/brand";
import { REPO_URL } from "@/lib/site-url";

const columns = [
  {
    title: "Explore",
    links: [
      { label: "Cases", href: "/cases" },
      { label: "How it works", href: "/how-it-works" },
      { label: "Transparency", href: "/transparency" },
      { label: "Journal", href: "/blog" },
    ],
  },
  {
    title: "Try the demo",
    links: [
      { label: "Apply for help", href: "/apply" },
      { label: "Simulated giving", href: "/donate" },
      { label: "Family portal", href: "/portal/clover?token=demo-portal-clover" },
      { label: "Admin dashboard", href: "/admin" },
    ],
  },
  {
    title: "Project",
    links: [
      { label: "About this demo", href: "/about#demo" },
      { label: "Source code", href: REPO_URL },
      { label: "RSS feed", href: "/feed.xml" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-line bg-surface">
      <div className="shell grid gap-10 py-12 md:grid-cols-[1.4fr_2fr]">
        <div className="max-w-sm">
          <BrandLockup />
          <p className="mt-4 text-sm leading-relaxed text-ink-soft">
            Tallgrass Lifeline, its partner clinics, dogs, families, donations and region are
            fictional. This site is an unofficial portfolio demonstration of a fundraising and
            case-intake platform. It is not a charity and cannot accept money or applications.
          </p>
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
        <p className="shell py-4 text-xs text-ink-faint">
          Demonstration content only. Not veterinary advice. Illustrations are original artwork created for this project.
        </p>
      </div>
    </footer>
  );
}
