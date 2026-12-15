"use client";

import Link from "next/link";
import { useState } from "react";
import { AdminPageHeader, Loading } from "@/components/admin/admin-shell";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { ButtonLink, EmptyState, Notice } from "@/components/ui";
import { useAdmin } from "@/lib/admin/admin-data";
import { formatDate } from "@/lib/domain/metrics";
import { POST_CATEGORIES } from "@/types/site";

export default function AdminPostsPage() {
  const { data, run } = useAdmin();
  const [pending, setPending] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  if (!data) return <Loading />;
  const posts = [...data.posts].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

  return (
    <>
      <AdminPageHeader title="Stories" intro="Write and publish stories and guides in Markdown." actions={<ButtonLink href="/admin/posts/new">New post</ButtonLink>} />
      {message ? <Notice tone="success" className="mb-4">{message}</Notice> : null}
      {posts.length === 0 ? (
        <EmptyState title="No posts yet" action={<ButtonLink href="/admin/posts/new">Write the first post</ButtonLink>} />
      ) : (
        <ul className="card divide-y divide-line">
          {posts.map((p) => (
            <li key={p.slug} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
              <span className="min-w-0">
                <Link href={`/admin/posts/${p.slug}`} className="font-semibold text-ink hover:text-brand">{p.title}</Link>
                <span className="block text-xs text-ink-faint">
                  {POST_CATEGORIES[p.category]} · {formatDate(p.publishedAt, "short")}{p.featured ? " · Featured" : ""}
                </span>
              </span>
              <span className="flex gap-3 text-sm">
                <Link href={`/blog/${p.slug}`} className="text-brand hover:underline">View<span className="sr-only"> {p.title}</span></Link>
                <Link href={`/admin/posts/${p.slug}`} className="text-brand hover:underline">Edit<span className="sr-only"> {p.title}</span></Link>
                <button type="button" onClick={() => setPending(p.slug)} className="text-red-700 hover:underline">Delete<span className="sr-only"> {p.title}</span></button>
              </span>
            </li>
          ))}
        </ul>
      )}
      <ConfirmDialog
        open={pending !== null}
        title="Delete this post?"
        message="The post will be removed from the journal."
        confirmLabel="Delete post"
        onCancel={() => setPending(null)}
        onConfirm={async () => {
          if (pending) {
            const r = await run({ type: "deletePost", slug: pending });
            setMessage(r.ok ? "Post deleted." : Object.values(r.errors)[0]);
          }
          setPending(null);
        }}
      />
    </>
  );
}
