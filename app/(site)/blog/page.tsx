import type { Metadata } from "next";
import { PageHeader } from "@/components/ui";
import { JournalIndex } from "@/components/views/journal";
import { getPublicData } from "@/lib/data/repository";

export const metadata: Metadata = {
  title: "Journal",
  description: "Demonstration articles about emergency signs, case updates and how this project was built.",
};

export default async function JournalPage() {
  const { posts } = await getPublicData();
  const summaries = posts.map(({ body: _body, ...rest }) => (void _body, rest));
  return (
    <>
      <PageHeader
        eyebrow="Journal"
        title="Field notes and build notes"
        intro="Original demonstration articles. Health content is general and is not veterinary advice."
      />
      <div className="shell py-10 sm:py-12">
        <JournalIndex posts={summaries} />
      </div>
    </>
  );
}
