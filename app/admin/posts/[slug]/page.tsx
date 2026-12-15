"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AdminPageHeader, Loading } from "@/components/admin/admin-shell";
import { MarkdownField } from "@/components/admin/markdown-field";
import { Checkbox, ErrorSummary, Field } from "@/components/form";
import { Button, ButtonLink, EmptyState, Notice } from "@/components/ui";
import { useAdmin } from "@/lib/admin/admin-data";
import { slugify } from "@/lib/domain/actions";
import { POST_CATEGORIES, type Post, type PostCategory } from "@/types/site";

const blank = (): Post => ({
  slug: "",
  title: "",
  excerpt: "",
  category: "clinic-notes",
  author: "Lifeline editorial team",
  publishedAt: new Date().toISOString().slice(0, 10),
  featured: false,
  readingMinutes: 3,
  body: "",
});

function Editor({ initial, isNew }: { initial: Post; isNew: boolean }) {
  const { run } = useAdmin();
  const router = useRouter();
  const [p, setP] = useState(initial);
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);

  const set = <K extends keyof Post>(k: K, v: Post[K]) => {
    setSaved(false);
    setP((prev) => {
      const next = { ...prev, [k]: v };
      if (k === "title" && !slugTouched) next.slug = slugify(String(v));
      if (k === "body") next.readingMinutes = Math.max(1, Math.round(String(v).split(/\s+/).filter(Boolean).length / 200));
      return next;
    });
  };

  async function submit(e: FormEvent) {
    e.preventDefault();
    const r = await run({ type: "savePost", input: p, originalSlug: isNew ? undefined : initial.slug });
    if (!r.ok) {
      setErrors(r.errors);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setErrors({});
    setSaved(true);
    if (isNew || p.slug !== initial.slug) router.replace(`/admin/posts/${p.slug}`);
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <ErrorSummary errors={errors} />
      {saved ? <Notice tone="success">Saved. <Link href={`/blog/${p.slug}`} className="font-semibold underline">View the post</Link></Notice> : null}
      <section className="card grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
        <Field label="Title" required error={errors.title} className="sm:col-span-2">
          <input value={p.title} onChange={(e) => set("title", e.target.value)} />
        </Field>
        <Field label="URL slug" required error={errors.slug} hint={`/blog/${p.slug || "…"}`}>
          <input value={p.slug} onChange={(e) => { setSlugTouched(true); set("slug", e.target.value); }} />
        </Field>
        <Field label="Category" required error={errors.category}>
          <select value={p.category} onChange={(e) => set("category", e.target.value as PostCategory)}>
            {Object.entries(POST_CATEGORIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </Field>
        <Field label="Author" required error={errors.author}>
          <input value={p.author} onChange={(e) => set("author", e.target.value)} />
        </Field>
        <Field label="Publish date" required error={errors.publishedAt}>
          <input type="date" value={p.publishedAt} onChange={(e) => set("publishedAt", e.target.value)} />
        </Field>
        <Field label="Excerpt" required error={errors.excerpt} hint={`${p.excerpt.length}/300`} className="sm:col-span-2">
          <textarea rows={2} value={p.excerpt} onChange={(e) => set("excerpt", e.target.value)} />
        </Field>
        <div className="sm:col-span-2">
          <Checkbox checked={p.featured} onChange={(v) => set("featured", v)} label="Feature this post" />
        </div>
      </section>
      <section className="card p-5 sm:p-6">
        <MarkdownField label={`Body · about ${p.readingMinutes} min read`} value={p.body} onChange={(v) => set("body", v)} error={errors.body} rows={16} />
      </section>
      <div className="flex gap-2">
        <Button type="submit">{isNew ? "Publish post" : "Save changes"}</Button>
        <ButtonLink href="/admin/posts" variant="secondary">Cancel</ButtonLink>
      </div>
    </form>
  );
}

export default function PostEditorPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data } = useAdmin();
  if (!data) return <Loading />;
  const isNew = slug === "new";
  const existing = isNew ? null : data.posts.find((p) => p.slug === slug);
  if (!isNew && !existing) return <EmptyState title="Post not found" action={<ButtonLink href="/admin/posts" variant="secondary">All posts</ButtonLink>} />;
  return (
    <>
      <AdminPageHeader title={isNew ? "New post" : "Edit post"} />
      <Editor key={existing?.slug ?? "new"} initial={existing ?? blank()} isNew={isNew} />
    </>
  );
}
