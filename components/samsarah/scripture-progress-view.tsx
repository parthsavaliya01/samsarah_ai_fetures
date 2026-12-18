import Link from "next/link";
import { ArrowLeft, ArrowRight, CircleCheck, CircleDashed, Hourglass, TriangleAlert, type LucideIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { FlowRow, KIND_CLASS } from "@/components/samsarah/flow";
import {
  KEY_RESULTS,
  NEXT_PHASE,
  PHASES,
  PROGRESS_INTRO,
  PROGRESS_TITLE,
  STILL_TO_IMPROVE,
  type KeyResult,
  type Phase,
  type PhaseChart,
  type PhaseExample,
  type PhaseStatus,
} from "@/lib/samsarah/scripture-progress";
import { cn } from "@/lib/utils";

// The Scripture Agent's progress, for non-technical readers: key results, one section per phase, then
// what is still to improve and what comes next. Content: lib/samsarah/scripture-progress.ts.

const STATUS: Record<PhaseStatus, { icon: LucideIcon; className: string }> = {
  done: { icon: CircleCheck, className: "border-emerald-500/50 bg-emerald-500/10" },
  review: { icon: Hourglass, className: "border-amber-500/50 bg-amber-500/10" },
  next: { icon: CircleDashed, className: "border-dashed border-border" },
};

export function ScriptureProgressView() {
  return (
    <div className="flex flex-col gap-12">
      <header className="flex flex-col items-start gap-3">
        <Link href="/samsarah/capability-map/scripture-guardrails" className={buttonVariants({ variant: "outline", size: "sm" })}>
          <ArrowLeft aria-hidden /> Scripture &amp; guardrails
        </Link>
        <h1 className="text-2xl font-semibold text-foreground">{PROGRESS_TITLE}</h1>
        <p className="max-w-3xl text-sm text-muted-foreground">{PROGRESS_INTRO}</p>
      </header>

      <nav aria-label="Phases">
        <ol className="grid gap-3 md:grid-cols-3">
          {PHASES.map((p) => (
            <PhaseCard key={p.id} href={`#${p.id}`} name={p.name} title={p.title} status={p.status} statusLabel={p.statusLabel} />
          ))}
          <PhaseCard href="#next" name={NEXT_PHASE.name} title={NEXT_PHASE.title} status="next" statusLabel="Next" />
        </ol>
      </nav>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-foreground">Key results</h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {KEY_RESULTS.map((r) => (
            <ResultCard key={r.label} result={r} />
          ))}
        </ul>
      </section>

      {PHASES.map((p) => (
        <PhaseSection key={p.id} phase={p} />
      ))}

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-foreground">Still to improve</h2>
        <ul className="flex flex-col gap-3 rounded-2xl border border-amber-500/50 bg-amber-500/10 p-4 sm:p-5">
          {STILL_TO_IMPROVE.map((t) => (
            <li key={t} className="flex items-start gap-2.5 text-sm text-foreground">
              <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-amber-700 dark:text-amber-300" />
              {t}
            </li>
          ))}
        </ul>
      </section>

      <section id="next" className="flex scroll-mt-6 flex-col gap-4">
        <h2 className="text-lg font-semibold text-foreground">Next</h2>
        <p className="rounded-2xl border border-dashed border-border p-4 text-sm text-muted-foreground sm:p-5">
          <span className="font-semibold text-foreground">{NEXT_PHASE.name}:</span> {NEXT_PHASE.text}
        </p>
      </section>
    </div>
  );
}

function PhaseCard({
  href,
  name,
  title,
  status,
  statusLabel,
}: {
  href: string;
  name: string;
  title: string;
  status: PhaseStatus;
  statusLabel: string;
}) {
  return (
    <li>
      <a
        href={href}
        className="flex h-full flex-col items-start gap-1 rounded-2xl border border-border bg-card p-4 transition-colors hover:bg-muted/40 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        <span className="text-xs font-semibold text-muted-foreground">{name}</span>
        <span className="text-sm font-semibold text-foreground">{title}</span>
        <span className="mt-auto pt-2">
          <Status status={status} label={statusLabel} />
        </span>
      </a>
    </li>
  );
}

function Status({ status, label }: { status: PhaseStatus; label: string }) {
  const { icon: Icon, className } = STATUS[status];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium text-foreground", className)}>
      <Icon aria-hidden className="size-3.5 shrink-0" />
      {label}
    </span>
  );
}

function ResultCard({ result: r }: { result: KeyResult }) {
  return (
    <li className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-4">
      <p className="text-sm text-muted-foreground">{r.label}</p>
      <p className="mt-auto flex flex-wrap items-center gap-x-2 text-2xl font-semibold text-foreground">
        {r.before && (
          <>
            <span className="text-lg font-normal text-muted-foreground">
              <span className="sr-only">Before: </span>
              {r.before}
            </span>
            <ArrowRight aria-hidden className="size-4 text-muted-foreground" />
            <span className="sr-only">Now: </span>
          </>
        )}
        {r.now}
      </p>
      {r.note && <p className="text-xs text-muted-foreground">{r.note}</p>}
    </li>
  );
}

function PhaseSection({ phase: p }: { phase: Phase }) {
  return (
    <section id={p.id} className="flex scroll-mt-6 flex-col gap-5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <h2 className="text-lg font-semibold text-foreground">
          {p.name}: {p.title}
        </h2>
        <Status status={p.status} label={p.statusLabel} />
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="flex flex-col gap-3 rounded-2xl border border-border p-4 sm:p-5">
          <h3 className="text-base font-semibold text-foreground">The problem</h3>
          <BulletList items={p.problem} />
        </div>
        <div className="flex flex-col gap-3 rounded-2xl border border-border p-4 sm:p-5">
          <h3 className="text-base font-semibold text-foreground">What we did</h3>
          <ul className="flex list-disc flex-col gap-2 pl-5 text-sm text-muted-foreground">
            {p.did.map((d) => (
              <li key={d.text}>
                {d.name && <span className="font-medium text-foreground">{d.name}: </span>}
                {d.text}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {p.flow && (
        <div className="flex flex-col gap-4 rounded-2xl border border-border bg-muted/20 p-4 sm:p-6">
          <h3 className="text-base font-semibold text-foreground">How it works now</h3>
          <FlowRow steps={p.flow} />
          <p className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <Key className={KIND_CLASS.code}>Search and checks</Key>
            <Key className={KIND_CLASS.ai}>AI writing</Key>
          </p>
        </div>
      )}

      <div className="flex flex-col gap-3">
        <h3 className="text-base font-semibold text-foreground">Result</h3>
        {p.results && <BulletList items={p.results} />}
        {p.charts && (
          <div className="grid gap-3 md:grid-cols-2">
            {p.charts.map((c) => (
              <BarChart key={c.title} chart={c} />
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3">
        <h3 className="text-base font-semibold text-foreground">Examples</h3>
        {p.examples.map((e) => (
          <ExampleCard key={e.title} example={e} />
        ))}
      </div>
    </section>
  );
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="flex list-disc flex-col gap-2 pl-5 text-sm text-muted-foreground">
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  );
}

function Key({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <span className="flex items-center gap-1.5">
      <span aria-hidden className={cn("h-3 w-5 shrink-0 rounded border", className)} /> {children}
    </span>
  );
}

/** One measure over the phases. Every bar carries its value as text; the latest one is highlighted. */
function BarChart({ chart: c }: { chart: PhaseChart }) {
  const unit = c.unit ?? "";
  return (
    <figure className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 sm:p-5">
      <figcaption className="text-sm font-medium text-foreground">{c.title}</figcaption>
      <ul className="flex flex-col gap-3">
        {c.points.map((p, i) => (
          <li key={p.label} className="flex flex-col gap-1">
            <p className="flex justify-between gap-3 text-xs text-muted-foreground">
              {p.label}
              <span className="text-sm font-semibold text-foreground tabular-nums">
                {p.value}
                {unit}
              </span>
            </p>
            <div aria-hidden className="relative h-3 bg-muted/60">
              <div
                className={cn("h-full rounded-r", i === c.points.length - 1 ? "bg-emerald-600 dark:bg-emerald-500" : "bg-muted-foreground/50")}
                style={{ width: `${(p.value / c.max) * 100}%` }}
              />
              {c.goal !== undefined && (
                <span className="absolute -inset-y-1 border-l-2 border-foreground" style={{ left: `${(c.goal / c.max) * 100}%` }} />
              )}
            </div>
          </li>
        ))}
      </ul>
      {c.goal !== undefined && (
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <span aria-hidden className="h-3.5 border-l-2 border-foreground" /> Goal: {c.goal}
          {unit}
        </p>
      )}
    </figure>
  );
}

function ExampleCard({ example: e }: { example: PhaseExample }) {
  return (
    <article className="flex flex-col gap-4 rounded-2xl border border-border p-4 sm:p-5">
      <div className="flex flex-col gap-1">
        <p className="text-xs text-muted-foreground">
          <span className="font-semibold">{e.title}</span>
          {e.note && <> · {e.note}</>}
        </p>
        <h4 className="text-sm font-semibold text-foreground">“{e.question}”</h4>
        {e.translation && <p className="text-sm text-muted-foreground">{e.translation}</p>}
      </div>
      <ol className={cn("grid gap-3", e.stages.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2")}>
        {e.stages.map((s, i) => (
          <li
            key={s.label}
            className={cn(
              "flex flex-col gap-1 rounded-xl border p-3 text-sm",
              i === e.stages.length - 1 ? "border-emerald-500/50 bg-emerald-500/10" : "border-border bg-muted/30",
            )}
          >
            <p className="text-xs font-semibold text-foreground">{s.label}</p>
            <p className="text-foreground/80">{s.text}</p>
          </li>
        ))}
      </ol>
    </article>
  );
}
