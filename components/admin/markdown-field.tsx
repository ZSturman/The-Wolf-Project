"use client";

import { useId, useState } from "react";
import { MarkdocContent } from "@/components/markdoc";
import { inputCls } from "@/components/form";
import { cn } from "@/lib/cn";

export function MarkdownField({
  label,
  value,
  onChange,
  error,
  rows = 12,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  rows?: number;
}) {
  const id = useId();
  const [preview, setPreview] = useState(false);
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold text-ink">{label}</label>
        <div role="group" aria-label="Editor mode" className="inline-flex rounded-full border border-line p-0.5 text-xs font-semibold">
          {[false, true].map((p) => (
            <button
              key={String(p)}
              type="button"
              aria-pressed={preview === p}
              onClick={() => setPreview(p)}
              className={cn("rounded-full px-3 py-1", preview === p ? "bg-ink text-white" : "text-ink-soft")}
            >
              {p ? "Preview" : "Write"}
            </button>
          ))}
        </div>
      </div>
      {preview ? (
        <div className="mt-2 min-h-40 rounded-xl border border-line bg-paper p-4">
          {value.trim() ? <MarkdocContent source={value} /> : <p className="text-sm text-ink-faint">Nothing to preview.</p>}
        </div>
      ) : (
        <textarea
          id={id}
          rows={rows}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-err` : undefined}
          className={cn(inputCls(Boolean(error)), "mt-2 font-mono text-sm")}
        />
      )}
      {error ? <p id={`${id}-err`} className="mt-1 text-sm font-medium text-red-700">{error}</p> : null}
    </div>
  );
}
