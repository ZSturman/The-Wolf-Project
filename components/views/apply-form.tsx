"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { Checkbox, ErrorSummary, Field } from "@/components/form";
import { Button, ButtonLink, Notice } from "@/components/ui";
import { submitApplication } from "@/lib/domain/actions";
import {
  applicationStep1Schema,
  applicationStep2Schema,
  applicationStep3Schema,
  fieldErrors,
} from "@/lib/domain/validation";
import { useMode, useOverlay } from "@/lib/sandbox/mode-context";
import { mutate } from "@/lib/sandbox/store";
import type { Application, Clinic, Urgency } from "@/types/site";

type FormState = {
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  contactZip: string;
  dogName: string;
  dogBreed: string;
  dogAge: string;
  situation: string;
  urgency: Urgency;
  clinicName: string;
  estimateUsd: string;
  agreedTransparency: boolean;
  agreedContentRights: boolean;
};

const empty: FormState = {
  contactName: "",
  contactEmail: "",
  contactPhone: "",
  contactZip: "",
  dogName: "",
  dogBreed: "",
  dogAge: "",
  situation: "",
  urgency: "immediate",
  clinicName: "",
  estimateUsd: "",
  agreedTransparency: false,
  agreedContentRights: false,
};

const sample: FormState = {
  contactName: "Demo Visitor",
  contactEmail: "demo.visitor@example.com",
  contactPhone: "555-0199",
  contactZip: "00000",
  dogName: "Maple",
  dogBreed: "Golden retriever mix",
  dogAge: "4 years",
  situation:
    "Maple ate a corn cob at a picnic and has vomited four times since. The emergency clinic took X-rays and recommends surgery to remove an obstruction today.",
  urgency: "immediate",
  clinicName: "Northgate Animal Emergency",
  estimateUsd: "3,600",
  agreedTransparency: true,
  agreedContentRights: true,
};

const STEPS = ["You and your dog", "The emergency", "Review and consent"] as const;
const schemas = [applicationStep1Schema, applicationStep2Schema, applicationStep3Schema];

export function ApplyForm({
  accepting: serverAccepting,
  closedMessage: serverClosed,
  clinics,
}: {
  accepting: boolean;
  closedMessage: string;
  clinics: Clinic[];
}) {
  const mode = useMode();
  const accepting = useOverlay(serverAccepting, (ds) => ds.settings.acceptingApplications);
  const closedMessage = useOverlay(serverClosed, (ds) => ds.settings.closedMessage);
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormState>(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState<Application | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors(({ [key]: _omit, ...rest }) => (void _omit, rest));
  };

  const focusHeading = () => requestAnimationFrame(() => headingRef.current?.focus());

  function validateStep(i: number) {
    const parsed = schemas[i].safeParse(form);
    if (parsed.success) return true;
    setErrors(fieldErrors(parsed.error));
    focusHeading();
    return false;
  }

  function next() {
    if (!validateStep(step)) return;
    setErrors({});
    setStep((s) => s + 1);
    focusHeading();
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (step < STEPS.length - 1) return next();
    if (!validateStep(step)) return;
    setSubmitting(true);
    try {
      if (mode === "demo") {
        const result = await mutate((ds, clock) => submitApplication(ds, form, clock));
        if (!result.ok) {
          setErrors(result.errors);
          focusHeading();
          return;
        }
        setDone(result.value);
      } else {
        const res = await fetch("/api/applications", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        const body = await res.json().catch(() => ({}));
        if (!res.ok) {
          setErrors(body.errors ?? { _form: body.error ?? "Something went wrong. Please try again." });
          focusHeading();
          return;
        }
        setDone(body.application);
      }
    } catch {
      setErrors({ _form: "Something went wrong. Please try again." });
    } finally {
      setSubmitting(false);
    }
  }

  if (!accepting) {
    return (
      <Notice tone="info" title="Applications are paused">
        {closedMessage}
      </Notice>
    );
  }

  if (done) {
    return (
      <div className="card p-6 sm:p-8" role="status">
        <p className="eyebrow">Saved to your demo sandbox</p>
        <h2 className="display mt-2 text-3xl text-ink" tabIndex={-1} ref={(el) => el?.focus()}>
          Application received for {done.dogName}
        </h2>
        <p className="mt-3 text-ink-soft">
          Reference <code className="rounded bg-brand-soft px-1.5 py-0.5 text-sm">{done.id}</code>. In a real
          deployment a coordinator would now call the clinic. Here, the application exists only in this
          browser — nothing was sent to any server.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <ButtonLink href="/admin/applications">Review it in the demo admin</ButtonLink>
          <Button
            variant="secondary"
            onClick={() => {
              setDone(null);
              setForm(empty);
              setStep(0);
            }}
          >
            Start another
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="card p-5 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ol className="flex flex-wrap gap-2 text-xs font-semibold" aria-label="Progress">
          {STEPS.map((s, i) => (
            <li
              key={s}
              aria-current={i === step ? "step" : undefined}
              className={i === step ? "rounded-full bg-brand px-3 py-1 text-white" : i < step ? "rounded-full bg-brand-soft px-3 py-1 text-brand-deep" : "rounded-full bg-line px-3 py-1 text-ink-soft"}
            >
              {i + 1}. {s}
            </li>
          ))}
        </ol>
        {mode === "demo" ? (
          <Button type="button" variant="secondary" className="min-h-9 px-3 py-1 text-xs" onClick={() => { setForm(sample); setErrors({}); }}>
            Fill with sample data
          </Button>
        ) : null}
      </div>

      <h2 ref={headingRef} tabIndex={-1} className="display mt-6 text-2xl text-ink outline-none">
        Step {step + 1} of {STEPS.length}: {STEPS[step]}
      </h2>

      <div className="mt-4">
        <ErrorSummary errors={errors} />
      </div>

      {step === 0 ? (
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <Field label="Your name" required error={errors.contactName}>
            <input autoComplete="off" value={form.contactName} onChange={(e) => set("contactName", e.target.value)} />
          </Field>
          <Field label="Email" required error={errors.contactEmail} hint="Use a made-up address, e.g. name@example.com">
            <input type="email" autoComplete="off" value={form.contactEmail} onChange={(e) => set("contactEmail", e.target.value)} />
          </Field>
          <Field label="Phone" error={errors.contactPhone}>
            <input type="tel" autoComplete="off" value={form.contactPhone} onChange={(e) => set("contactPhone", e.target.value)} />
          </Field>
          <Field label="ZIP code" error={errors.contactZip}>
            <input inputMode="numeric" autoComplete="off" value={form.contactZip} onChange={(e) => set("contactZip", e.target.value)} />
          </Field>
          <Field label="Dog's name" required error={errors.dogName}>
            <input value={form.dogName} onChange={(e) => set("dogName", e.target.value)} />
          </Field>
          <Field label="Breed" error={errors.dogBreed}>
            <input value={form.dogBreed} onChange={(e) => set("dogBreed", e.target.value)} />
          </Field>
          <Field label="Age" error={errors.dogAge}>
            <input value={form.dogAge} onChange={(e) => set("dogAge", e.target.value)} />
          </Field>
        </div>
      ) : null}

      {step === 1 ? (
        <div className="mt-6 grid gap-5">
          <Field label="What's happening?" required error={errors.situation} hint={`At least 40 characters · ${form.situation.trim().length}/4000`}>
            <textarea rows={6} value={form.situation} onChange={(e) => set("situation", e.target.value)} />
          </Field>
          <div className="grid gap-5 sm:grid-cols-3">
            <Field label="How urgent?" required error={errors.urgency}>
              <select value={form.urgency} onChange={(e) => set("urgency", e.target.value as Urgency)}>
                <option value="immediate">Treatment needed now</option>
                <option value="within-24h">Within 24 hours</option>
                <option value="within-week">Within a week</option>
                <option value="uncertain">Not sure</option>
              </select>
            </Field>
            <Field label="Treating clinic" error={errors.clinicName}>
              <select value={form.clinicName} onChange={(e) => set("clinicName", e.target.value)}>
                <option value="">Select a clinic</option>
                {clinics.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Estimate (USD)" error={errors.estimateUsd}>
              <input inputMode="decimal" value={form.estimateUsd} onChange={(e) => set("estimateUsd", e.target.value)} />
            </Field>
          </div>
        </div>
      ) : null}

      {step === 2 ? (
        <div className="mt-6 space-y-6">
          <dl className="grid gap-4 rounded-2xl bg-paper p-5 text-sm sm:grid-cols-2">
            <div><dt className="text-ink-faint">Contact</dt><dd className="font-medium text-ink">{form.contactName} · {form.contactEmail}</dd></div>
            <div><dt className="text-ink-faint">Dog</dt><dd className="font-medium text-ink">{[form.dogName, form.dogBreed, form.dogAge].filter(Boolean).join(" · ")}</dd></div>
            <div className="sm:col-span-2"><dt className="text-ink-faint">Situation</dt><dd className="text-ink">{form.situation}</dd></div>
            <div><dt className="text-ink-faint">Clinic</dt><dd className="font-medium text-ink">{form.clinicName || "Not specified"}</dd></div>
            <div><dt className="text-ink-faint">Estimate</dt><dd className="font-medium text-ink">{form.estimateUsd ? `$${form.estimateUsd}` : "Not specified"}</dd></div>
          </dl>
          <Checkbox
            required
            checked={form.agreedTransparency}
            onChange={(v) => set("agreedTransparency", v)}
            error={errors.agreedTransparency}
            label="I understand that support is paid directly to the clinic and that case progress is reported publicly."
          />
          <Checkbox
            checked={form.agreedContentRights}
            onChange={(v) => set("agreedContentRights", v)}
            label="I'm happy for my dog's story and updates to be shared on the case page."
          />
        </div>
      ) : null}

      <div className="mt-8 flex flex-col-reverse gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-ink-faint">
          {mode === "demo" ? (
            <>Demo only: saved in this browser, never sent. <Link href="/about#platform" className="underline">Why?</Link></>
          ) : (
            "Connected mode: submits to the configured local backend."
          )}
        </p>
        <div className="flex gap-3">
          {step > 0 ? (
            <Button type="button" variant="secondary" onClick={() => { setErrors({}); setStep((s) => s - 1); focusHeading(); }}>
              Back
            </Button>
          ) : null}
          <Button type="submit" disabled={submitting}>
            {step < STEPS.length - 1 ? "Continue" : submitting ? "Submitting…" : "Submit application"}
          </Button>
        </div>
      </div>
    </form>
  );
}
