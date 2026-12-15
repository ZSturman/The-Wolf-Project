import type { Metadata } from "next";
import { Notice, PageHeader } from "@/components/ui";
import { TransparencyDashboard } from "@/components/views/transparency";
import { buildTransparencyModel } from "@/lib/domain/transparency";
import { getPublicData } from "@/lib/data/repository";

export const metadata: Metadata = {
  title: "Transparency",
  description: "A public dashboard of simulated donations, clinic payments and case outcomes.",
};

export default async function TransparencyPage() {
  const data = await getPublicData();
  return (
    <>
      <PageHeader
        eyebrow="Transparency"
        title="Open books, by default"
        intro="Every gift, every clinic payment and every case outcome — reported in one place."
      >
        <Notice tone="demo" className="mt-6 max-w-2xl">
          All amounts are simulated and generated from a fixed seed. No money has been raised or paid.
        </Notice>
      </PageHeader>
      <div className="shell py-10 sm:py-12">
        <TransparencyDashboard model={buildTransparencyModel(data)} clinics={data.clinics} />
      </div>
    </>
  );
}
