import type { Metadata } from "next";
import { Notice, PageHeader } from "@/components/ui";
import { ApplyForm } from "@/components/views/apply-form";
import { isConnectedMode } from "@/lib/data/mode";
import { getPublicData } from "@/lib/data/repository";

export const metadata: Metadata = {
  title: "Apply for help (demo)",
  description: "A demonstration intake form. Entries stay in your browser and are never sent.",
};

export default async function ApplyPage() {
  const { settings, clinics } = await getPublicData();
  return (
    <>
      <PageHeader
        eyebrow="Apply for help"
        title="Emergency support application"
        intro="A three-step intake form with validation, review and consent. Try it with the sample data."
      >
        <Notice tone="demo" title="Please don't enter real details" className="mt-6 max-w-2xl">
          {isConnectedMode()
            ? "Connected development mode: submissions go to the locally configured backend (normally the Firebase emulator). Use synthetic data only."
            : "This is a fictional demonstration. Your answers are saved only in this browser's local storage and are never transmitted. If your dog needs help, contact a real emergency clinic."}
        </Notice>
      </PageHeader>
      <div className="shell max-w-4xl py-10 sm:py-12">
        <ApplyForm accepting={settings.acceptingApplications} closedMessage={settings.closedMessage} clinics={clinics} />
      </div>
    </>
  );
}
