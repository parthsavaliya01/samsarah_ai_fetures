import { Fragment } from "react";
import { ArrowDown, ArrowRight, ChevronDown } from "lucide-react";
import { TYPE_LABEL } from "@/lib/samsarah/capabilities";
import type { FlowStep, StepKind } from "@/lib/samsarah/scripture-guardrails";
import { cn } from "@/lib/utils";

// Workflow diagrams in plain HTML/CSS: every label is real text, so it wraps, scales and can be read
// by a screen reader. The colours are the capability map's own: sky, solid = deterministic service;
// violet, dashed = AI / LLM. Rows run left to right on wide screens and stack on smaller ones.

export const KIND_CLASS: Record<StepKind, string> = {
  code: "border-sky-500/60 bg-sky-500/10",
  ai: "border-dashed border-violet-500/60 bg-violet-500/10",
  plain: "border-border bg-card",
};

const KIND_LABEL: Record<StepKind, string> = { code: "Deterministic", ai: "AI", plain: "" };

/** The one-line colour key under each diagram. */
export function FlowLegend({ plain }: { plain?: string }) {
  const items: [StepKind, string][] = [
    ["code", `${TYPE_LABEL.service} (no LLM call)`],
    ["ai", TYPE_LABEL.ai],
  ];
  if (plain) items.push(["plain", plain]);
  return (
    <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
      {items.map(([kind, label]) => (
        <span key={kind} className="flex items-center gap-1.5">
          <span aria-hidden className={cn("h-3 w-5 shrink-0 rounded border", KIND_CLASS[kind])} /> {label}
        </span>
      ))}
    </p>
  );
}

/** A titled frame around one diagram, with its colour key. */
export function Diagram({ title, plain, children }: { title: string; plain?: string; children: React.ReactNode }) {
  return (
    <figure aria-label={`Diagram: ${title}`} className="flex flex-col gap-4 rounded-2xl border border-border bg-muted/20 p-4 sm:p-6">
      <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      <div>{children}</div>
      <figcaption>
        <FlowLegend plain={plain} />
      </figcaption>
    </figure>
  );
}

export function FlowNode({ step: s, className }: { step: FlowStep; className?: string }) {
  return (
    <div className={cn("flex flex-col justify-center gap-1 rounded-xl border px-3 py-2.5 text-center", KIND_CLASS[s.kind], className)}>
      <p className="text-sm font-medium text-foreground">
        {s.title}
        {KIND_LABEL[s.kind] && <span className="sr-only"> ({KIND_LABEL[s.kind]})</span>}
      </p>
      {s.detail && <p className="text-xs text-muted-foreground">{s.detail}</p>}
      {s.points && (
        <ul className="flex flex-col gap-0.5 text-xs text-muted-foreground">
          {s.points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      )}
      {s.parts && (
        <ul className="mt-1 flex flex-wrap justify-center gap-1">
          {s.parts.map((p) => (
            <li key={p.label} className={cn("rounded-md border px-1.5 py-0.5 text-[11px] text-foreground", KIND_CLASS[p.kind])}>
              {p.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function Down({ label, className }: { label?: string; className?: string }) {
  return (
    <div className={cn("flex items-center justify-center gap-1.5 py-1.5 text-muted-foreground", className)}>
      <ArrowDown aria-hidden className="size-4 shrink-0" />
      {label && <span className="text-xs">{label}</span>}
    </div>
  );
}

/** Steps in order: left to right from `lg`, top to bottom below it. */
export function FlowRow({ steps }: { steps: FlowStep[] }) {
  return (
    <div className="flex flex-col lg:flex-row lg:items-stretch">
      {steps.map((s, i) => (
        <Fragment key={s.title}>
          {i > 0 && (
            <div aria-hidden className="flex shrink-0 items-center justify-center py-1.5 text-muted-foreground lg:w-6 lg:py-0">
              <ArrowDown className="size-4 lg:hidden" />
              <ArrowRight className="hidden size-4 lg:block" />
            </div>
          )}
          <FlowNode step={s} className="lg:min-w-0 lg:flex-1 lg:basis-0" />
        </Fragment>
      ))}
    </div>
  );
}

/** From the end of one FlowRow back to the start of the next (both with `cols` steps). */
export function RowTurn({ cols }: { cols: number }) {
  // Centre of the first / last step: the arrows between steps are 1.5rem (w-6) wide.
  const inset = `calc(${50 / cols}% - ${(0.75 * (cols - 1)) / cols}rem)`;
  return (
    <div aria-hidden className="text-muted-foreground">
      <Down className="lg:hidden" />
      <div className="relative hidden h-9 lg:block">
        <span className="absolute top-0 h-1/2 border-l border-current/60" style={{ right: inset }} />
        <span className="absolute top-1/2 border-t border-current/60" style={{ left: inset, right: inset }} />
        <span className="absolute top-1/2 h-1/2 border-l border-current/60" style={{ left: inset }} />
        <ChevronDown className="absolute bottom-0 size-4 -translate-x-1/2 translate-y-1" style={{ left: inset }} />
      </div>
    </div>
  );
}

const FAN_GRID: Record<number, string> = { 3: "grid-cols-3", 5: "grid-cols-5" };

/** One step splitting into `cols` branches (or, with `merge`, the branches joining again). */
export function Fan({ cols, merge = false }: { cols: 3 | 5; merge?: boolean }) {
  // Centre of the first / last branch, for a grid with gap-3 (0.75rem).
  const inset = `calc(${50 / cols}% - ${(0.375 * (cols - 1)) / cols}rem)`;
  return (
    <div aria-hidden className="text-muted-foreground">
      <Down className="lg:hidden" />
      <div className="relative hidden h-10 lg:block">
        <span className={cn("absolute left-1/2 h-1/2 border-l border-current/60", merge ? "bottom-0" : "top-0")} />
        <span className="absolute top-1/2 border-t border-current/60" style={{ left: inset, right: inset }} />
        <div className={cn("absolute inset-x-0 grid h-1/2 gap-3", FAN_GRID[cols], merge ? "top-0" : "bottom-0")}>
          {Array.from({ length: cols }, (_, i) => (
            <span key={i} className="relative">
              <span className="absolute left-1/2 h-full border-l border-current/60" />
              {!merge && <ChevronDown className="absolute bottom-0 left-1/2 size-4 -translate-x-1/2 translate-y-1" />}
            </span>
          ))}
        </div>
        {merge && <ChevronDown className="absolute bottom-0 left-1/2 size-4 -translate-x-1/2 translate-y-1" />}
      </div>
    </div>
  );
}
