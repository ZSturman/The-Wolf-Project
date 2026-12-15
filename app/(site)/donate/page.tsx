import type { Metadata } from "next";
import { PageHeader } from "@/components/ui";
import { SimulatedGiving } from "@/components/views/giving";
import { getPublicData } from "@/lib/data/repository";

export const metadata: Metadata = {
  title: "Simulated giving",
  description: "Record a simulated gift to see case progress and the dashboard update. No payment is taken.",
};

export default async function DonatePage({ searchParams }: { searchParams: Promise<{ case?: string }> }) {
  const [{ cases }, sp] = await Promise.all([getPublicData(), searchParams]);
  const initial = typeof sp.case === "string" ? sp.case : null;
  return (
    <>
      <PageHeader
        eyebrow="Simulated giving"
        title="See how a gift moves through the system"
        intro="Choose an amount and a case. Your simulated gift updates the case's progress and the transparency dashboard in your browser — no payment is ever taken."
      />
      <div className="shell max-w-3xl py-10 sm:py-12">
        <SimulatedGiving cases={cases} initialCase={initial} />
      </div>
    </>
  );
}
