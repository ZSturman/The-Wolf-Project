"use client";

import Link from "next/link";
import { useState } from "react";
import { MarkdocContent } from "@/components/markdoc";
import { ButtonLink, EmptyState } from "@/components/ui";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/domain/metrics";
import { useOverlay } from "@/lib/sandbox/mode-context";
import { POST_CATEGORIES, type Post, type PostCategory } from "@/types/site";

type PostSummary = Omit<Post, "body">;

export function JournalIndex({ posts: serverPosts }: { posts: PostSummary[] }) {
  const posts = useOverlay(serverPosts, (ds) => ds.posts.map(({ body: _b, ...rest }) => (void _b, rest)));
  const [category, setCategory] = useState<PostCategory | "all">("all");
  const sorted = [...posts].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  const visible = sorted.filter((p) => category === "all" || p.category === category);
  const [lead, ...rest] = visible;

  return (
    <div>
      <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
        {(["all", ...Object.keys(POST_CATEGORIES)] as (PostCategory | "all")[]).map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={category === c}
            onClick={() => setCategory(c)}
            className={cn(
              "rounded-full border px-3.5 py-2 text-sm font-semibold",
              category === c ? "border-ink bg-ink text-white" : "border-line bg-surface text-ink-soft hover:text-ink",
            )}
          >
            {c === "all" ? "All posts" : POST_CATEGORIES[c]}
          </button>
        ))}
      </div>

      {!lead ? (
        <div className="mt-8">
          <EmptyState title="No posts in this category yet" action={<ButtonLink href="/blog" variant="secondary">Show all posts</ButtonLink>} />
        </div>
      ) : (
        <>
          <article className="card mt-8 grid gap-6 p-6 sm:p-8 lg:grid-cols-[1fr_1fr] lg:items-end">
            <div>
              <p className="eyebrow">{POST_CATEGORIES[lead.category]}</p>
              <h2 className="display mt-2 text-3xl text-ink sm:text-4xl">
                <Link href={`/blog/${lead.slug}`} className="hover:text-brand">{lead.title}</Link>
              </h2>
            </div>
            <div>
              <p className="text-lg leading-relaxed text-ink-soft">{lead.excerpt}</p>
              <p className="mt-4 text-sm text-ink-faint">
                {formatDate(lead.publishedAt)} · {lead.readingMinutes} min read · {lead.author}
              </p>
            </div>
          </article>
          <ul className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {rest.map((p) => (
              <li key={p.slug} className="card flex flex-col p-6">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-accent-deep">{POST_CATEGORIES[p.category]}</p>
                <h3 className="display mt-2 text-xl text-ink">
                  <Link href={`/blog/${p.slug}`} className="hover:text-brand">{p.title}</Link>
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-soft">{p.excerpt}</p>
                <p className="mt-4 text-xs text-ink-faint">
                  {formatDate(p.publishedAt)} · {p.readingMinutes} min read
                </p>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

export function PostView({ slug, post: serverPost }: { slug: string; post: Post | null }) {
  const post = useOverlay(serverPost, (ds) => ds.posts.find((p) => p.slug === slug) ?? null);
  if (!post) {
    return (
      <div className="shell py-20">
        <EmptyState title="Post not found" action={<ButtonLink href="/blog" variant="secondary">Back to the journal</ButtonLink>}>
          It may have been removed in the demo admin.
        </EmptyState>
      </div>
    );
  }
  return (
    <article className="shell max-w-3xl py-12 sm:py-16">
      <nav aria-label="Breadcrumb" className="text-sm text-ink-soft">
        <Link href="/blog" className="hover:text-ink">Stories</Link> <span aria-hidden="true">/</span>{" "}
        <span>{POST_CATEGORIES[post.category]}</span>
      </nav>
      <h1 className="display mt-4 text-4xl text-ink sm:text-5xl">{post.title}</h1>
      <p className="mt-4 text-lg text-ink-soft">{post.excerpt}</p>
      <p className="mt-4 border-b border-line pb-6 text-sm text-ink-faint">
        {post.author} · {formatDate(post.publishedAt)} · {post.readingMinutes} min read
      </p>
      <div className="mt-8">
        <MarkdocContent source={post.body} />
      </div>
    </article>
  );
}
