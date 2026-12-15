import type { Metadata } from "next";
import { Notice, PageHeader } from "@/components/ui";
import { ApplyForm } from "@/components/views/apply-form";
import { intakeEnabled, siteMode } from "@/lib/data/mode";
import { getPublicData } from "@/lib/data/repository";

export const metadata: Metadata = {
  title: "Apply for help",
  description: "Apply to The Wolf Project's Access to Care Lifeline for help with an emergency veterinary deposit.",
};

export default async function ApplyPage() {
  const mode = siteMode();
  const { settings, clinics } = await getPublicData();
  // Outside the demo, the server-side intake flag must also be on.
  const accepting = mode === "demo" ? settings.acceptingApplications : settings.acceptingApplications && intakeEnabled();
  const notice =
    mode === "demo"
      ? {
          title: "This is a demonstration — please don't enter real details",
          body: "Your answers are saved only in this browser's local storage and are never transmitted. No one at The Wolf Project will receive this application. If your dog needs help, contact your nearest emergency veterinary clinic.",
        }
      : mode === "development"
        ? { title: "Development mode", body: "Submissions go to the configured non-production backend (normally the Firebase emulator). Use synthetic data only." }
        : null;
  return (
    <>
      <PageHeader
        eyebrow="Get help"
        title="Emergency support application"
        intro="If your dog is facing an emergency and the upfront cost is the barrier, tell us what's happening."
      >
        {notice ? (
          <Notice tone="demo" title={notice.title} className="mt-6 max-w-2xl">
            {notice.body}
          </Notice>
        ) : null}
      </PageHeader>
      <div className="shell max-w-4xl py-10 sm:py-12">
        <ApplyForm accepting={accepting} closedMessage={settings.closedMessage} clinics={clinics} />
      </div>
    </>
  );
}
