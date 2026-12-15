"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ErrorSummary, Field } from "@/components/form";
import { Button, ButtonLink, Notice, Progress } from "@/components/ui";
import { cn } from "@/lib/cn";
import { recordSimulatedDonation } from "@/lib/domain/actions";
import { usd } from "@/lib/domain/metrics";
import { useMode, useOverlay } from "@/lib/sandbox/mode-context";
import { mutate } from "@/lib/sandbox/store";
import type { Donation, DogCase } from "@/types/site";

const PRESETS = [25, 50, 100, 250];

/**
 * Simulated giving. There are deliberately no payment, card or name fields:
 * the only inputs are an amount, a frequency and an optional case.
 */
export function SimulatedGiving({ cases: serverCases, initialCase }: { cases: DogCase[]; initialCase: string | null }) {
  const mode = useMode();
  const cases = useOverlay(serverCases, (ds) => ds.cases);
  const open = cases.filter((c) => c.status === "active");
  const [caseSlug, setCaseSlug] = useState<string>(
    initialCase && open.some((c) => c.slug === initialCase) ? initialCase : "",
  );
  const [amount, setAmount] = useState("50");
  const [kind, setKind] = useState<"one-time" | "monthly">("one-time");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [receipt, setReceipt] = useState<Donation | null>(null);
  const target = open.find((c) => c.slug === caseSlug);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (mode !== "demo") {
      setErrors({ _form: "Simulated giving is only available in demo mode." });
      return;
    }
    const result = await mutate((ds, clock) =>
      recordSimulatedDonation(ds, { amountUsd: amount.replace(/[$,\s]/g, ""), kind, caseSlug: caseSlug || null }, clock),
    );
    if (!result.ok) return setErrors(result.errors);
    setErrors({});
    setReceipt(result.value);
  }

  if (receipt) {
    const updated = cases.find((c) => c.slug === receipt.caseSlug);
    return (
      <div className="card p-6 sm:p-8" role="status">
        <p className="eyebrow">Simulated — no money moved</p>
        <h2 className="display mt-2 text-3xl text-ink" tabIndex={-1} ref={(el) => el?.focus()}>
          Thank you (in theory)
        </h2>
        <p className="mt-3 text-ink-soft">
          A {receipt.kind} gift of <strong className="text-ink">{usd(receipt.amountUsd)}</strong> to{" "}
          {updated ? updated.name : "the general fund"} was recorded in your browser sandbox only. No payment
          was requested, processed or stored.
        </p>
        {updated ? (
          <div className="mt-5 max-w-md">
            <Progress raised={updated.raisedUsd} goal={updated.goalUsd} label={`${updated.name}: funding progress`} />
          </div>
        ) : null}
        <div className="mt-6 flex flex-wrap gap-3">
          {updated ? <ButtonLink href={`/cases/${updated.slug}`}>See {updated.name}&apos;s case</ButtonLink> : null}
          <ButtonLink href="/transparency" variant="secondary">See the dashboard update</ButtonLink>
          <Button variant="ghost" onClick={() => setReceipt(null)}>Give again</Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="card space-y-6 p-5 sm:p-8">
      <ErrorSummary errors={errors} />
      <fieldset>
        <legend className="text-sm font-semibold text-ink">Frequency</legend>
        <div className="mt-2 inline-flex rounded-full border border-line p-1">
          {(["one-time", "monthly"] as const).map((k) => (
            <label key={k} className={cn("cursor-pointer rounded-full px-4 py-2 text-sm font-semibold has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand", kind === k ? "bg-ink text-white" : "text-ink-soft")}>
              <input type="radio" name="kind" value={k} checked={kind === k} onChange={() => setKind(k)} className="sr-only" />
              {k === "one-time" ? "One-time" : "Monthly"}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-sm font-semibold text-ink">Amount</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p}
              type="button"
              aria-pressed={amount === String(p)}
              onClick={() => setAmount(String(p))}
              className={cn("min-h-11 rounded-full border px-5 text-sm font-semibold", amount === String(p) ? "border-brand bg-brand-soft text-brand-deep" : "border-line bg-surface text-ink")}
            >
              ${p}
            </button>
          ))}
        </div>
        <div className="mt-3 max-w-xs">
          <Field label="Custom amount (USD)" required error={errors.amountUsd} hint="$5 – $5,000">
            <input inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value)} />
          </Field>
        </div>
      </fieldset>

      <Field label="Direct it to" error={errors.caseSlug} hint="Optional — leave as general fund to support the next emergency.">
        <select value={caseSlug} onChange={(e) => setCaseSlug(e.target.value)}>
          <option value="">General lifeline fund</option>
          {open.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name} — {usd(c.goalUsd - c.raisedUsd)} still needed
            </option>
          ))}
        </select>
      </Field>

      {target ? (
        <div className="max-w-md">
          <Progress raised={target.raisedUsd} goal={target.goalUsd} label={`${target.name}: funding progress`} />
        </div>
      ) : null}

      <Notice tone="demo">
        This is a simulation. There is no payment step and no card details are ever requested.{" "}
        <Link href="/about#platform" className="font-semibold underline">Learn more</Link>
      </Notice>

      <Button type="submit">Record simulated {kind === "monthly" ? "monthly gift" : "gift"}</Button>
    </form>
  );
}
