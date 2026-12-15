import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseDetail } from "@/components/views/case-detail";
import { getPublicData } from "@/lib/data/repository";
import { dataBackend } from "@/lib/data/mode";

type Params = { slug: string };

export async function generateStaticParams(): Promise<Params[]> {
  const data = await getPublicData();
  return data.cases.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const entry = (await getPublicData()).cases.find((c) => c.slug === slug);
  return entry ? { title: `${entry.name} (fictional case)`, description: entry.summary } : { title: "Case" };
}

export default async function CasePage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  if (!/^[a-z0-9-]{1,80}$/.test(slug)) notFound();
  const data = await getPublicData();
  const entry = data.cases.find((c) => c.slug === slug) ?? null;
  // In demo mode a case may exist only in the visitor's browser sandbox, so
  // let the client view decide. In connected mode, unknown slugs are 404s.
  if (!entry && dataBackend() !== "demo") notFound();
  return (
    <CaseDetail
      slug={slug}
      entry={entry}
      clinics={data.clinics}
      disbursements={data.disbursements.filter((d) => d.caseSlug === slug)}
    />
  );
}
