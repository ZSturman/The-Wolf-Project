import Link from "next/link";
import { DogPortrait } from "@/components/dog-portrait";
import { SampleBadge } from "@/components/sample-badge";
import { CaseStatusBadge, Progress } from "@/components/ui";
import type { Clinic, DogCase } from "@/types/site";

export function CaseCard({ entry, clinic }: { entry: DogCase; clinic?: Clinic }) {
  return (
    <article className="card group relative flex h-full flex-col overflow-hidden transition-shadow hover:shadow-[0_12px_32px_rgba(27,36,32,0.08)]">
      <div className="relative aspect-[4/3] overflow-hidden">
        <DogPortrait art={entry.art} name={entry.name} decorative />
        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          <CaseStatusBadge status={entry.status} />
          <SampleBadge />
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="display text-2xl text-ink">
          <Link href={`/cases/${entry.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
            {entry.name}
          </Link>
        </h3>
        <p className="mt-1 text-sm text-ink-soft">
          {entry.breed} · {entry.age}
        </p>
        <p className="mt-3 text-sm font-semibold text-ink">{entry.condition}</p>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-soft">{entry.summary}</p>
        <div className="mt-auto pt-5">
          <Progress raised={entry.raisedUsd} goal={entry.goalUsd} size="sm" label={`${entry.name}: funding progress`} />
          {clinic ? <p className="mt-3 text-xs text-ink-faint">{clinic.name}, {clinic.town}</p> : null}
        </div>
      </div>
    </article>
  );
}
