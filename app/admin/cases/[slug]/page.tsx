"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AdminPageHeader, Loading } from "@/components/admin/admin-shell";
import { MarkdownField } from "@/components/admin/markdown-field";
import { DogPortrait } from "@/components/dog-portrait";
import { Checkbox, ErrorSummary, Field } from "@/components/form";
import { Button, EmptyState, Notice, ButtonLink, caseStatusLabel } from "@/components/ui";
import { useAdmin } from "@/lib/admin/admin-data";
import { slugify } from "@/lib/domain/actions";
import { CASE_STATUSES, type Clinic, type DogCase } from "@/types/site";

const today = () => new Date().toISOString().slice(0, 10);

function blankCase(clinics: Clinic[]): DogCase {
  return {
    slug: "",
    name: "",
    breed: "",
    age: "",
    condition: "",
    summary: "",
    clinicId: clinics[0]?.id ?? "",
    region: "Bramble Valley",
    goalUsd: 2500,
    raisedUsd: 0,
    status: "active",
    featured: false,
    urgencyLabel: "",
    art: { coat: "#6b4a32", accent: "#f6efe3", backdrop: "#dbe6d6", ears: "floppy" },
    updates: [],
    story: "",
    createdAt: today(),
  };
}

function Editor({ initial, isNew, clinics }: { initial: DogCase; isNew: boolean; clinics: Clinic[] }) {
  const { run } = useAdmin();
  const router = useRouter();
  const [c, setC] = useState<DogCase>(initial);
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  const set = <K extends keyof DogCase>(k: K, v: DogCase[K]) => {
    setSaved(false);
    setC((prev) => {
      const next = { ...prev, [k]: v };
      if (k === "name" && !slugTouched) next.slug = slugify(String(v));
      return next;
    });
  };

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    const payload = { ...c, urgencyLabel: c.urgencyLabel || undefined };
    const r = await run({ type: "saveCase", input: payload, originalSlug: isNew ? undefined : initial.slug });
    setBusy(false);
    if (!r.ok) {
      setErrors(r.errors);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setErrors({});
    setSaved(true);
    if (isNew || c.slug !== initial.slug) router.replace(`/admin/cases/${c.slug}`);
  }

  const err = (k: string) => errors[k];

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <ErrorSummary errors={errors} />
      {saved ? (
        <Notice tone="success">
          Saved. <Link href={`/cases/${c.slug}`} className="font-semibold underline">View the public page</Link>
        </Notice>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[1.4fr_0.6fr]">
        <div className="space-y-6">
          <section className="card grid gap-5 p-5 sm:grid-cols-2 sm:p-6" aria-label="Basics">
            <Field label="Dog's name" required error={err("name")}>
              <input value={c.name} onChange={(e) => set("name", e.target.value)} />
            </Field>
            <Field label="URL slug" required error={err("slug")} hint={`/cases/${c.slug || "…"}`}>
              <input value={c.slug} onChange={(e) => { setSlugTouched(true); set("slug", e.target.value); }} />
            </Field>
            <Field label="Breed" required error={err("breed")}>
              <input value={c.breed} onChange={(e) => set("breed", e.target.value)} />
            </Field>
            <Field label="Age" required error={err("age")}>
              <input value={c.age} onChange={(e) => set("age", e.target.value)} />
            </Field>
            <Field label="Condition" required error={err("condition")} className="sm:col-span-2">
              <input value={c.condition} onChange={(e) => set("condition", e.target.value)} />
            </Field>
            <Field label="Summary" required error={err("summary")} hint={`${c.summary.length}/400`} className="sm:col-span-2">
              <textarea rows={3} value={c.summary} onChange={(e) => set("summary", e.target.value)} />
            </Field>
          </section>

          <section className="card grid gap-5 p-5 sm:grid-cols-2 sm:p-6" aria-label="Funding and status">
            <Field label="Goal (USD)" required error={err("goalUsd")}>
              <input inputMode="numeric" value={c.goalUsd} onChange={(e) => set("goalUsd", Number(e.target.value.replace(/\D/g, "")) || 0)} />
            </Field>
            <Field label="Raised (USD)" required error={err("raisedUsd")}>
              <input inputMode="numeric" value={c.raisedUsd} onChange={(e) => set("raisedUsd", Number(e.target.value.replace(/\D/g, "")) || 0)} />
            </Field>
            <Field label="Status" required error={err("status")}>
              <select value={c.status} onChange={(e) => set("status", e.target.value as DogCase["status"])}>
                {CASE_STATUSES.map((s) => (
                  <option key={s} value={s}>{caseStatusLabel(s)}</option>
                ))}
              </select>
            </Field>
            <Field label="Treating clinic" required error={err("clinicId")}>
              <select value={c.clinicId} onChange={(e) => set("clinicId", e.target.value)}>
                {clinics.map((k) => (
                  <option key={k.id} value={k.id}>{k.name}</option>
                ))}
              </select>
            </Field>
            <Field label="Urgency label" error={err("urgencyLabel")} hint="Shown on open cases, e.g. “Deposit needed this week”">
              <input value={c.urgencyLabel ?? ""} onChange={(e) => set("urgencyLabel", e.target.value)} />
            </Field>
            <Field label="Region" error={err("region")}>
              <input value={c.region} onChange={(e) => set("region", e.target.value)} />
            </Field>
            <div className="sm:col-span-2">
              <Checkbox checked={c.featured} onChange={(v) => set("featured", v)} label="Feature this case on the home page" />
            </div>
          </section>

          <section className="card p-5 sm:p-6" aria-labelledby="updates-h">
            <div className="flex items-center justify-between">
              <h2 id="updates-h" className="font-semibold text-ink">Treatment updates</h2>
              <Button
                type="button"
                variant="secondary"
                className="min-h-9 py-1.5"
                onClick={() => set("updates", [...c.updates, { date: today(), title: "", body: "" }])}
              >
                Add update
              </Button>
            </div>
            {c.updates.length === 0 ? <p className="mt-3 text-sm text-ink-soft">No updates yet.</p> : null}
            <ol className="mt-4 space-y-4">
              {c.updates.map((u, i) => (
                <li key={i} className="grid gap-3 rounded-2xl border border-line p-4 sm:grid-cols-[10rem_1fr]">
                  <Field label="Date" required error={err(`updates.${i}.date`)}>
                    <input type="date" value={u.date} onChange={(e) => set("updates", c.updates.map((x, j) => (j === i ? { ...x, date: e.target.value } : x)))} />
                  </Field>
                  <Field label="Title" required error={err(`updates.${i}.title`)}>
                    <input value={u.title} onChange={(e) => set("updates", c.updates.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} />
                  </Field>
                  <Field label="Details" required error={err(`updates.${i}.body`)} className="sm:col-span-2">
                    <textarea rows={2} value={u.body} onChange={(e) => set("updates", c.updates.map((x, j) => (j === i ? { ...x, body: e.target.value } : x)))} />
                  </Field>
                  <div className="sm:col-span-2">
                    <button type="button" className="text-sm text-red-700 underline" onClick={() => set("updates", c.updates.filter((_, j) => j !== i))}>
                      Remove update {i + 1}
                    </button>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className="card p-5 sm:p-6" aria-label="Story">
            <MarkdownField label="Story (Markdown)" value={c.story} onChange={(v) => set("story", v)} error={err("story")} />
          </section>
        </div>

        <aside className="space-y-4 xl:sticky xl:top-6 xl:h-fit">
          <section className="card overflow-hidden" aria-labelledby="art-h">
            <div className="aspect-[4/3]"><DogPortrait art={c.art} name={c.name || "New dog"} /></div>
            <div className="space-y-3 p-4">
              <h2 id="art-h" className="text-sm font-semibold text-ink">Illustration</h2>
              <div className="grid grid-cols-3 gap-2">
                {(["coat", "accent", "backdrop"] as const).map((k) => (
                  <label key={k} className="text-xs capitalize text-ink-soft">
                    {k}
                    <input type="color" value={c.art[k]} onChange={(e) => set("art", { ...c.art, [k]: e.target.value })} className="mt-1 block h-9 w-full cursor-pointer rounded-lg border border-line" />
                  </label>
                ))}
              </div>
              <Field label="Ears">
                <select value={c.art.ears} onChange={(e) => set("art", { ...c.art, ears: e.target.value as DogCase["art"]["ears"] })}>
                  <option value="floppy">Floppy</option>
                  <option value="pointed">Pointed</option>
                  <option value="rose">Rose</option>
                </select>
              </Field>
            </div>
          </section>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={busy}>{busy ? "Saving…" : isNew ? "Create case" : "Save changes"}</Button>
            <ButtonLink href="/admin/cases" variant="secondary">Cancel</ButtonLink>
          </div>
        </aside>
      </div>
    </form>
  );
}

export default function CaseEditorPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data } = useAdmin();
  if (!data) return <Loading />;
  const isNew = slug === "new";
  const existing = isNew ? null : data.cases.find((c) => c.slug === slug);
  if (!isNew && !existing) {
    return <EmptyState title="Case not found" action={<ButtonLink href="/admin/cases" variant="secondary">All cases</ButtonLink>} />;
  }
  return (
    <>
      <AdminPageHeader
        title={isNew ? "New case" : `Edit ${existing!.name}`}
        intro={isNew ? "Cases are normally created automatically when an application is approved." : undefined}
      />
      <Editor key={existing?.slug ?? "new"} initial={existing ?? blankCase(data.clinics)} isNew={isNew} clinics={data.clinics} />
    </>
  );
}
