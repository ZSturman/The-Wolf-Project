"use client";

import Link from "next/link";
import { resetSandbox, useSandboxState } from "@/lib/sandbox/store";
import { useMode } from "@/lib/sandbox/mode-context";

/**
 * Permanent, non-dismissible disclaimer shown on every page.
 */
export function DemoBanner() {
  const sandbox = useSandboxState();
  const mode = useMode();
  return (
    <div role="region" aria-label="Demonstration notice" className="bg-notice text-[#2b2100]">
      <div className="shell flex flex-col gap-1 py-2 text-[0.8125rem] leading-snug sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <p>
          <strong>Unofficial software demonstration.</strong>{" "}
          <span className="hidden sm:inline">
            Tallgrass Lifeline is fictional. No real charity operates or endorses this site; nothing you enter is
            sent anywhere and no money moves.
          </span>
          <span className="sm:hidden">Fictional organisation — nothing is sent and no money moves.</span>{" "}
          <Link href="/about#demo" className="font-semibold underline underline-offset-2">
            Learn more
          </Link>
        </p>
        {mode === "demo" && sandbox ? (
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
