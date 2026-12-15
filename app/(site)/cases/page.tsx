import type { Metadata } from "next";
import { PageHeader } from "@/components/ui";
import { CasesBrowser } from "@/components/views/cases-browser";
import { getPublicData } from "@/lib/data/repository";

export const metadata: Metadata = {
  title: "Cases",
  description: "Fictional emergency cases with funding progress and treatment updates.",
};

export default async function CasesPage() {
  const data = await getPublicData();
  return (
    <>
      <PageHeader
        eyebrow="Cases"
        title="Every dog, every dollar, every update"
        intro="Cases open when an application is approved and stay public after treatment ends — including the ones that don't end the way everyone hoped. All dogs shown are fictional."
      />
      <div className="shell py-10 sm:py-12">
        <CasesBrowser cases={data.cases} clinics={data.clinics} />
      </div>
    </>
  );
}
