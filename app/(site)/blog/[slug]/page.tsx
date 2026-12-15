import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostView } from "@/components/views/journal";
import { dataBackend } from "@/lib/data/mode";
import { getPublicData } from "@/lib/data/repository";

type Params = { slug: string };

export async function generateStaticParams(): Promise<Params[]> {
  return (await getPublicData()).posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const post = (await getPublicData()).posts.find((p) => p.slug === slug);
  return post ? { title: post.title, description: post.excerpt } : { title: "Journal" };
}

export default async function PostPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  if (!/^[a-z0-9-]{1,80}$/.test(slug)) notFound();
  const post = (await getPublicData()).posts.find((p) => p.slug === slug) ?? null;
  if (!post && dataBackend() !== "demo") notFound();
  return <PostView slug={slug} post={post} />;
}
