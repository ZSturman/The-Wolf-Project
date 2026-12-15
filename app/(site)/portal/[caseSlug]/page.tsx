import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/ui";
import { FamilyPortal } from "@/components/views/portal";

export const metadata: Metadata = {
  title: "Family portal (demo)",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function PortalPage({ params }: { params: Promise<{ caseSlug: string }> }) {
  const { caseSlug } = await params;
  return (
    <>
      <PageHeader
        eyebrow="Family portal"
        title="Post updates for your supporters"
        intro="Families receive a private link when their application is approved. In the demonstration, the sample portal belongs to an invented family."
      />
      <div className="shell py-10 sm:py-12">
        <Suspense fallback={<p className="text-ink-soft">Loading…</p>}>
          <FamilyPortal caseSlug={caseSlug} />
        </Suspense>
      </div>
    </>
  );
}
