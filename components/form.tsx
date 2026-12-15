"use client";

import { cloneElement, isValidElement, useId, type ReactElement, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export const inputCls = (invalid?: boolean) =>
  cn(
    "w-full rounded-xl border bg-surface px-3.5 py-2.5 text-[0.95rem] text-ink outline-none transition-colors placeholder:text-ink-faint",
    "focus:border-brand focus:ring-2 focus:ring-brand/20",
    invalid ? "border-red-600" : "border-line",
  );

type ControlProps = {
  id?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
  className?: string;
};

/**
 * Labelled form control with hint and error text wired up for screen readers.
 * The single child receives id, aria-invalid and aria-describedby.
 */
export function Field({
  label,
  hint,
  error,
  required,
  className,
  children,
}: {
  label: string;
  hint?: ReactNode;
  error?: string;
  required?: boolean;
  className?: string;
  children: ReactElement<ControlProps>;
}) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errId = error ? `${id}-err` : undefined;
  const describedBy = [hintId, errId].filter(Boolean).join(" ") || undefined;
  const control = isValidElement(children)
    ? cloneElement(children, {
        id,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": describedBy,
        className: cn(inputCls(Boolean(error)), children.props.className),
      })
    : children;
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-sm font-semibold text-ink">
        {label}
        {required ? <span className="text-accent-deep"> *</span> : <span className="font-normal text-ink-faint"> (optional)</span>}
      </label>
      {hint ? (
        <p id={hintId} className="mt-0.5 text-xs text-ink-faint">
          {hint}
        </p>
      ) : null}
      <div className="mt-1.5">{control}</div>
      {error ? (
        <p id={errId} className="mt-1 text-sm font-medium text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function Checkbox({
  checked,
  onChange,
  label,
  error,
  required,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: ReactNode;
  error?: string;
  required?: boolean;
}) {
  const id = useId();
  return (
    <div>
      <div className="flex gap-3">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-err` : undefined}
          className="mt-1 h-5 w-5 shrink-0 accent-brand"
        />
        <label htmlFor={id} className="text-sm leading-relaxed text-ink-soft">
          {label}
          {required ? <span className="text-accent-deep"> *</span> : null}
        </label>
      </div>
      {error ? (
        <p id={`${id}-err`} className="ml-8 mt-1 text-sm font-medium text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function ErrorSummary({ errors }: { errors: Record<string, string> }) {
  const entries = Object.entries(errors);
  if (!entries.length) return null;
  return (
    <div role="alert" className="rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900">
      <p className="font-bold">Please fix {entries.length === 1 ? "this problem" : `these ${entries.length} problems`}:</p>
      <ul className="mt-1 list-disc pl-5">
        {entries.map(([k, v]) => (
          <li key={k}>{v}</li>
        ))}
      </ul>
    </div>
  );
}
