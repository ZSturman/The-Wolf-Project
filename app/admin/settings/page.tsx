"use client";

import { useState, type FormEvent } from "react";
import { AdminPageHeader, Loading } from "@/components/admin/admin-shell";
import { AllocationBar } from "@/components/charts";
import { Checkbox, ErrorSummary, Field } from "@/components/form";
import { Button, Notice } from "@/components/ui";
import { useAdmin } from "@/lib/admin/admin-data";
import type { SiteSettings } from "@/types/site";

function Editor({ initial }: { initial: SiteSettings }) {
  const { run } = useAdmin();
  const [s, setS] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);
  const total = s.fundAllocation.reduce((sum, a) => sum + (Number(a.percentage) || 0), 0);

  const set = <K extends keyof SiteSettings>(k: K, v: SiteSettings[K]) => {
    setSaved(false);
    setS((prev) => ({ ...prev, [k]: v }));
  };

  async function submit(e: FormEvent) {
    e.preventDefault();
    const r = await run({ type: "saveSettings", input: s });
    if (!r.ok) return setErrors(r.errors);
    setErrors({});
    setSaved(true);
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <ErrorSummary errors={errors} />
      {saved ? <Notice tone="success">Settings saved.</Notice> : null}

      <section className="card space-y-5 p-5 sm:p-6" aria-labelledby="intake-h">
        <h2 id="intake-h" className="font-semibold text-ink">Intake</h2>
        <Checkbox
          checked={s.acceptingApplications}
          onChange={(v) => set("acceptingApplications", v)}
          label="Accept new applications (enforced by the submission rules, not just hidden in the UI)"
        />
        <Field label="Message shown while applications are paused" required error={errors.closedMessage}>
          <textarea rows={2} value={s.closedMessage} onChange={(e) => set("closedMessage", e.target.value)} />
        </Field>
      </section>

      <section className="card grid gap-5 p-5 sm:grid-cols-2 sm:p-6" aria-labelledby="fund-h">
        <h2 id="fund-h" className="font-semibold text-ink sm:col-span-2">Fund</h2>
        <Field label="Fund goal (USD)" required error={errors.fundGoalUsd}>
          <input inputMode="numeric" value={s.fundGoalUsd} onChange={(e) => set("fundGoalUsd", Number(e.target.value.replace(/\D/g, "")) || 0)} />
        </Field>
        <Field label="Phase label" required error={errors.phaseLabel}>
          <input value={s.phaseLabel} onChange={(e) => set("phaseLabel", e.target.value)} />
        </Field>
      </section>

      <section className="card space-y-5 p-5 sm:p-6" aria-labelledby="alloc-h">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="alloc-h" className="font-semibold text-ink">Fund allocation</h2>
          <p className={total === 100 ? "text-sm text-brand-deep" : "text-sm font-semibold text-red-700"} aria-live="polite">
            Total: {total}%{total === 100 ? " ✓" : " — must equal 100%"}
          </p>
        </div>
        {errors.fundAllocation ? <p className="text-sm text-red-700">{errors.fundAllocation}</p> : null}
        {s.fundAllocation.map((a, i) => (
          <div key={i} className="grid gap-3 rounded-2xl border border-line p-4 sm:grid-cols-[1fr_7rem]">
            <Field label="Category" required error={errors[`fundAllocation.${i}.category`]}>
              <input value={a.category} onChange={(e) => set("fundAllocation", s.fundAllocation.map((x, j) => (j === i ? { ...x, category: e.target.value } : x)))} />
            </Field>
            <Field label="Percent" required error={errors[`fundAllocation.${i}.percentage`]}>
              <input inputMode="numeric" value={a.percentage} onChange={(e) => set("fundAllocation", s.fundAllocation.map((x, j) => (j === i ? { ...x, percentage: Number(e.target.value.replace(/[^\d.]/g, "")) || 0 } : x)))} />
            </Field>
            <Field label="Description" className="sm:col-span-2">
              <input value={a.description} onChange={(e) => set("fundAllocation", s.fundAllocation.map((x, j) => (j === i ? { ...x, description: e.target.value } : x)))} />
            </Field>
          </div>
        ))}
        {total === 100 ? <AllocationBar allocation={s.fundAllocation} /> : null}
      </section>

      <Button type="submit">Save settings</Button>
    </form>
  );
}

export default function SettingsPage() {
  const { data } = useAdmin();
  if (!data) return <Loading />;
  return (
    <>
      <AdminPageHeader title="Settings" intro="Operational settings for intake and public reporting." />
      <Editor initial={data.settings} />
    </>
  );
}
