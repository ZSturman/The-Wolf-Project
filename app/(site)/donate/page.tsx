import type { Metadata } from "next";
import { BRAND } from "@/components/brand";
import { Notice, PageHeader } from "@/components/ui";
import { SimulatedGiving } from "@/components/views/giving";
import { donationUrl, siteMode } from "@/lib/data/mode";
import { getPublicData } from "@/lib/data/repository";

export const metadata: Metadata = {
  title: "Give",
  description: "Support access to emergency veterinary care.",
};

export default async function DonatePage({ searchParams }: { searchParams: Promise<{ case?: string }> }) {
  const mode = siteMode();
  if (mode !== "demo") {
    const url = donationUrl();
    return (
      <>
        <PageHeader eyebrow="Give" title="Back the pack" intro="Your support helps create access to care when it's needed most." />
        <div className="shell max-w-3xl py-10 sm:py-12">
          {url ? (
            <a href={url} rel="noreferrer" className="inline-flex min-h-11 items-center rounded-full bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-deep">
              Donate through our secure donation form
            </a>
          ) : (
            <Notice tone="info" title="Online giving isn't open on this site yet">
              Visit the <a className="font-semibold underline" href={BRAND.officialSite}>official website</a> for current ways to support The Wolf Project.
            </Notice>
          )}
        </div>
      </>
    );
  }
  const [{ cases }, sp] = await Promise.all([getPublicData(), searchParams]);
  const initial = typeof sp.case === "string" ? sp.case : null;
  return (
    <>
      <PageHeader
        eyebrow="Simulated giving"
        title="See how a gift moves through the platform"
        intro="Choose an amount and a sample case. Your simulated gift updates the case's progress and the transparency dashboard in your browser."
      >
        <Notice tone="demo" title="No payment is taken" className="mt-6 max-w-2xl">
          This is a demonstration. There is no payment step and no card details are requested. To support The Wolf Project,
          visit the{" "}
          <a className="font-semibold underline" href={BRAND.officialSite} target="_blank" rel="noreferrer">
            official website
          </a>
          .
        </Notice>
      </PageHeader>
      <div className="shell max-w-3xl py-10 sm:py-12">
        <SimulatedGiving cases={cases} initialCase={initial} />
      </div>
    </>
  );
}
