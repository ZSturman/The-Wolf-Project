import type { Metadata } from "next";
import { SampleNotice } from "@/components/sample-badge";
import { PageHeader } from "@/components/ui";
import { JournalIndex } from "@/components/views/journal";
import { getPublicData } from "@/lib/data/repository";

export const metadata: Metadata = {
  title: "Stories",
  description: "Demonstration articles about emergency signs, case updates and how this project was built.",
};

export default async function JournalPage() {
  const { posts } = await getPublicData();
  const summaries = posts.map(({ body: _body, ...rest }) => (void _body, rest));
  return (
    <>
      <PageHeader
        eyebrow="Stories"
        title="Stories, guides and updates"
        intro="Emergency signs, case updates and notes from the clinic floor. Health content is general and is not veterinary advice."
      />
      <div className="shell py-10 sm:py-12">
        <div className="mb-6">
          <SampleNotice>Articles in the demonstration are sample content written to show the publishing tools — not official Wolf Project publications.</SampleNotice>
        </div>
        <JournalIndex posts={summaries} />
      </div>
    </>
  );
}
