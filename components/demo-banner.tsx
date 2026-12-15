"use client";

import Link from "next/link";
import { BRAND } from "@/components/brand";
import { useSiteConfig } from "@/lib/sandbox/mode-context";
import { resetSandbox, useSandboxState } from "@/lib/sandbox/store";

/**
 * Mode banner. Demonstration and development modes are always labelled and
 * cannot be dismissed. Production mode shows no banner.
 */
export function DemoBanner() {
  const sandbox = useSandboxState();
  const { site } = useSiteConfig();
  if (site === "production") return null;

  if (site === "development") {
    return (
      <div role="region" aria-label="Development mode notice" className="bg-sky-soft text-[#16324a]">
        <p className="shell py-2 text-[0.8125rem]">
          <strong>Development mode.</strong> Connected to a non-production backend (normally the local Firebase
          emulators). Use synthetic data only.
        </p>
      </div>
    );
  }

  return (
    <div role="region" aria-label="Demonstration notice" className="bg-notice text-[#2b2100]">
      <div className="shell flex flex-col gap-1 py-2 text-[0.8125rem] leading-snug sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <p>
          <strong>Demonstration mode.</strong>{" "}
          <span className="hidden sm:inline">
            Cases, applications and donations shown here are sample data. Nothing you enter is stored or sent,
            and no payments are processed.
          </span>
          <span className="sm:hidden">Sample data only — nothing is sent and no payments are processed.</span>{" "}
          <a href={BRAND.officialSite} className="font-semibold underline underline-offset-2" rel="noreferrer" target="_blank">
            Official website<span className="sr-only"> (opens in a new tab)</span>
          </a>
          {" · "}
          <Link href="/about#platform" className="font-semibold underline underline-offset-2">
            About this demo
          </Link>
        </p>
        {sandbox ? (
          <button
            type="button"
            onClick={resetSandbox}
            className="self-start whitespace-nowrap rounded-full border border-[#2b2100]/30 px-3 py-1 text-xs font-bold hover:bg-[#2b2100]/10 sm:self-auto"
          >
            Reset demo data
          </button>
        ) : null}
      </div>
    </div>
  );
}
