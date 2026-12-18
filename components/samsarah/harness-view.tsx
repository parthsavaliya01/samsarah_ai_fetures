"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Activity,
  Brain,
  Database,
  Layers,
  LifeBuoy,
  MessageCircle,
  Plug,
  Repeat,
  ShieldCheck,
  UserCheck,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AgentIcon } from "@/components/samsarah/agent-icon";
import { CapabilityItem } from "@/components/samsarah/capability-map";
import {
  HARNESS_LABEL,
  HARNESS_PARTS,
  MODEL_PART,
  NEED_EXAMPLES,
  STACK_OPTIONS,
  partCapabilities,
  type HarnessPart,
  type HarnessPartInfo,
  type StackOption,
} from "@/lib/samsarah/harness";
import { PROPOSED_MODULE } from "@/lib/samsarah/capabilities";
import { cn } from "@/lib/utils";

// "Model + harness": the model in the middle, the 8 harness parts around it (each opens its real
// capabilities), Google's chatbot-vs-agent test with Samsarah examples, and the build options.

const ICON: Record<HarnessPart, LucideIcon> = {
  loop: Repeat,
  tools: Plug,
  state: Database,
  context: Layers,
  guardrails: ShieldCheck,
  approval: UserCheck,
  recovery: LifeBuoy,
  observe: Activity,
};

// Grid placement around the model (3 × 3, the model in the centre cell).
const POSITION: Record<HarnessPart, string> = {
  loop: "lg:col-start-1 lg:row-start-1",
  tools: "lg:col-start-2 lg:row-start-1",
  state: "lg:col-start-3 lg:row-start-1",
  context: "lg:col-start-1 lg:row-start-2",
  guardrails: "lg:col-start-3 lg:row-start-2",
  approval: "lg:col-start-1 lg:row-start-3",
  recovery: "lg:col-start-2 lg:row-start-3",
  observe: "lg:col-start-3 lg:row-start-3",
};

export function HarnessView() {
  const [open, setOpen] = useState<HarnessPartInfo | null>(null);

  return (
    <div className="flex flex-col gap-8">
      {/* Definition */}
      <section className="grid gap-4 lg:grid-cols-[3fr_2fr]">
        <div className="flex flex-col gap-2">
          <h2 className="text-2xl font-semibold text-foreground">Model + harness</h2>
          <p className="max-w-2xl text-sm text-muted-foreground">
            The model is the brain: it reasons and writes. On its own it can&apos;t look up a verse, remember a chat, calculate a
            chart or check its own answer. The <span className="font-medium text-foreground">agent harness</span> is everything
            around it that makes its answers grounded, safe and reliable. The capability map shows <em>what</em> Samsarah&apos;s agents can do; the harness is <em>how</em>{" "}
            they do it.
          </p>
        </div>
        <blockquote className="rounded-xl border border-border bg-muted/30 p-4 text-sm text-muted-foreground">
          “An agent harness is the runtime software infrastructure and control layer that wraps around an AI model to turn it into a
          reliable, autonomous agent.”
          <a
            href="https://cloud.google.com/discover/agent-harness"
            target="_blank"
            rel="noreferrer"
            className="mt-2 block text-xs text-foreground underline-offset-4 hover:underline"
          >
            Google Cloud, “What is an agent harness?” ↗
          </a>
        </blockquote>
      </section>

      {/* The diagram: the model in the middle, the harness around it */}
      <section className="rounded-3xl border-2 border-dashed border-emerald-500/50 bg-emerald-500/[0.03] p-4 sm:p-6">
        <p className="mb-3 text-[11px] font-semibold tracking-wider text-emerald-700 uppercase dark:text-emerald-400">
          The AI Guru&apos;s agent harness · click a part to see its capabilities
        </p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {HARNESS_PARTS.map((p) => (
            <div key={p.key} className={cn("flex flex-col gap-2", POSITION[p.key])}>
              <PartCard part={p} onOpen={() => setOpen(p)} />
              {p.more && (
                <Link
                  href={p.more.href}
                  className="rounded-xl border border-emerald-500/50 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-800 transition-colors hover:bg-emerald-500/15 dark:text-emerald-300"
                >
                  {p.more.label}
                </Link>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={() => setOpen(MODEL_PART)}
            className="flex flex-col items-center justify-center gap-2 rounded-2xl bg-violet-500 p-6 text-center text-white shadow-sm transition-colors hover:bg-violet-600 sm:col-span-2 lg:col-span-1 lg:col-start-2 lg:row-start-2"
          >
            <Brain className="size-8" />
            <p className="text-lg font-semibold">{MODEL_PART.label}</p>
            <p className="text-xs text-violet-100">{MODEL_PART.does}</p>
            <p className="text-xs text-violet-100/90 italic">{MODEL_PART.example}</p>
            <span className="text-xs text-violet-100">{partCapabilities(MODEL_PART).length} capabilities →</span>
          </button>
        </div>
      </section>

      {/* Google's test, with Samsarah examples */}
      <section className="flex flex-col gap-3">
        <h3 className="text-lg font-semibold text-foreground">When does an agent need a harness?</h3>
        <p className="text-sm text-muted-foreground">
          Google&apos;s own test: a chatbot that only answers from what it knows needs very little. The moment it acts on the
          user&apos;s data, it needs all of it.
        </p>
        <div className="grid gap-3 md:grid-cols-2">
          {NEED_EXAMPLES.map((ex) => (
            <div
              key={ex.kind}
              className={cn(
                "rounded-2xl border p-4",
                ex.kind === "full" ? "border-emerald-500/50 bg-emerald-500/5" : "border-border",
              )}
            >
              <p
                className={cn(
                  "flex items-center gap-2 text-xs font-semibold tracking-wide uppercase",
                  ex.kind === "full" ? "text-emerald-700 dark:text-emerald-400" : "text-muted-foreground",
                )}
              >
                {ex.kind === "full" ? <ShieldCheck className="size-3.5" /> : <MessageCircle className="size-3.5" />} {ex.title}
              </p>
              <p className="mt-2 text-sm font-medium text-foreground">“{ex.message}”</p>
              <p className="mt-1 text-sm text-muted-foreground">{ex.summary}</p>
              <ol className="mt-2 flex flex-col gap-1.5 text-sm text-muted-foreground">
                {ex.steps.map((st, i) => (
                  <Step key={i} part={st.part}>
                    {st.text}
                  </Step>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </section>

      {/* Build options */}
      <section className="flex flex-col gap-3">
        <h3 className="text-lg font-semibold text-foreground">We don&apos;t build the harness from scratch</h3>
        <p className="text-sm text-muted-foreground">
          One backend AI service; the app never talks to the model directly (Flutter → Node.js → AI service). The building blocks
          we reuse, where each comes from, and what is still open.
        </p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {STACK_OPTIONS.map((o) => (
            <Option key={o.area} option={o} />
          ))}
        </div>
        <p className="text-xs text-muted-foreground">
          Not in scope: training a foundation LLM, LLM / vector DB / cloud fees (the client pays), GPU or on-prem hosting, and sourcing or
          licensing texts (the client provides rights-cleared material).
        </p>
      </section>

      <Dialog open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="gap-5 p-6 sm:max-w-3xl">
          {open && <PartDialog part={open} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function PartCard({ part: p, onOpen }: { part: HarnessPartInfo & { key: HarnessPart }; onOpen: () => void }) {
  const Icon = ICON[p.key];
  const caps = partCapabilities(p);
  const proposed = caps.filter((c) => c.capability.module === PROPOSED_MODULE).length;
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group flex flex-1 flex-col gap-2 rounded-2xl border border-border bg-card p-4 text-left ring-1 ring-foreground/5 transition-colors hover:border-emerald-500/60"
    >
      <div className="flex items-center gap-2">
        <span className="flex size-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
          <Icon className="size-4" />
        </span>
        <p className="font-semibold text-foreground">{p.label}</p>
      </div>
      <p className="text-xs text-muted-foreground">{p.does}</p>
      <p className="text-xs text-foreground/80 italic">{p.example}</p>
      <span className="mt-auto pt-1 text-xs text-muted-foreground transition-colors group-hover:text-foreground">
        {caps.length} capabilities{proposed > 0 && ` · ${proposed} proposed`} →
      </span>
    </button>
  );
}

function PartDialog({ part: p }: { part: HarnessPartInfo }) {
  const caps = partCapabilities(p);
  const agents = [...new Map(caps.map((c) => [c.agent.key, c.agent])).values()];
  return (
    <>
      <DialogHeader>
        <DialogTitle className="flex flex-wrap items-center gap-2">
          {p.label}
          <Badge variant="outline" className="font-normal">
            {p.key === "model" ? "Model" : "Agent harness"}
          </Badge>
        </DialogTitle>
        <DialogDescription>{p.does}</DialogDescription>
      </DialogHeader>
      {p.note && (
        <p className="rounded-lg border border-amber-500/50 bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-300">{p.note}</p>
      )}
      <div className="flex max-h-[60vh] flex-col gap-4 overflow-y-auto">
        {agents.map((a) => (
          <div key={a.key} className="flex flex-col gap-1.5">
            <Link
              href={`/samsarah/capability-map/agents/${a.key}`}
              className="flex w-fit items-center gap-1.5 text-sm font-medium text-foreground hover:underline"
            >
              <AgentIcon name={a.icon} /> {a.name}
            </Link>
            <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border">
              {caps
                .filter((c) => c.agent.key === a.key)
                .map((c) => (
                  <CapabilityItem key={c.capability.id} capability={c.capability} />
                ))}
            </ul>
          </div>
        ))}
      </div>
    </>
  );
}

function Step({ part, children }: { part: HarnessPart | "model"; children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2">
      <span className="mt-0.5 shrink-0 rounded-md border border-emerald-500/50 bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-medium text-emerald-800 dark:text-emerald-300">
        {HARNESS_LABEL[part]}
      </span>
      <span>{children}</span>
    </li>
  );
}

const STATE_LABEL: Record<StackOption["state"], string> = {
  "in-sow": "In the SOW",
  template: "Our template",
  open: "Open question",
  "to-choose": "To choose",
};

function Option({ option: o }: { option: StackOption }) {
  return (
    <div className="flex flex-col gap-1 rounded-xl border border-dashed border-border p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-foreground">{o.area}</p>
        <Badge variant="outline" className={cn("font-normal", o.state === "open" && "border-amber-500/60 text-amber-700 dark:text-amber-400")}>
          {STATE_LABEL[o.state]}
          {o.gap ? ` · #${o.gap}` : ""}
        </Badge>
      </div>
      <p className="text-xs text-muted-foreground">{o.choice}</p>
      <p className="mt-auto pt-1 text-[11px] text-muted-foreground/80">{o.source}</p>
    </div>
  );
}
