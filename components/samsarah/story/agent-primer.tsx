import { ArrowRight, Brain, Eye, History, RotateCcw, ShieldCheck, TrendingUp, UserCheck, Workflow, Wrench, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { PILLARS, STAGES, STAGE_LABEL, type Pillar, type Stage } from "@/lib/samsarah/story";

// A one-card primer shown above the story: the agent cycle (Perceive → Reason → Plan → Act →
// Evaluate) with the Retrieve / Compute / Act layer each step uses, and the 8 hallmarks of an
// agentic app in plain words. Labels come from lib/samsarah/story.ts so they match the coverage
// board below the story.

const STAGE_LINE: Record<Stage, string> = {
  perceive: "Takes in the request and what it already knows",
  reason: "Works out what is really being asked",
  plan: "Picks the specialist, the persona and the sources",
  act: "Does it — answers, recommends, speaks",
  evaluate: "Checks the answer, learns from feedback",
};

// Which capability layer each step runs on. Tailwind needs literal class names, so each layer
// carries its own full class strings.
const LAYER = {
  retrieve: { label: "Retrieve", blurb: "get the facts", cls: "border-teal-500/50 bg-teal-500/10 text-teal-700 dark:text-teal-300" },
  compute: { label: "Compute", blurb: "think it through", cls: "border-indigo-500/50 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300" },
  act: { label: "Act", blurb: "make it happen", cls: "border-orange-500/50 bg-orange-500/10 text-orange-700 dark:text-orange-300" },
} as const;

/** The layer band under the cycle: one cell per stage, adjacent same-layer stages merged. */
const BAND: { layer: keyof typeof LAYER; span: string }[] = [
  { layer: "retrieve", span: "sm:col-span-1" },
  { layer: "compute", span: "sm:col-span-2" },
  { layer: "act", span: "sm:col-span-1" },
  { layer: "compute", span: "sm:col-span-1" },
];

const PILLAR_INFO: Record<Pillar, { icon: LucideIcon; line: string }> = {
  reasoning: { icon: Brain, line: "Understands what you mean, not just what you type" },
  memory: { icon: History, line: "Remembers your profile and the chat so far" },
  tools: { icon: Wrench, line: "Calls real tools: astrology engine, speech, verse search" },
  planning: { icon: Workflow, line: "Routes each question to the right specialist" },
  perception: { icon: Eye, line: "Reads text and voice, and notices the mood" },
  human: { icon: UserCheck, line: "Knows its limits — points to a doctor or helpline" },
  governance: { icon: ShieldCheck, line: "Consent, guardrails and answers tied to sources" },
  learning: { icon: TrendingUp, line: "Learns from 👍/👎 and a fixed test set" },
};

export function AgentPrimer() {
  return (
    <section className="grid gap-6 rounded-2xl border border-border p-5 lg:grid-cols-[3fr_2fr]">
      {/* The cycle and the R-C-A layer under it */}
      <div className="flex flex-col gap-3">
        <div>
          <h3 className="text-sm font-semibold text-foreground">How an AI agent works</h3>
          <p className="text-xs text-muted-foreground">Every moment below runs this loop.</p>
        </div>
        <div className="grid gap-2 sm:grid-cols-5">
          {STAGES.map((s, i) => (
            <div key={s} className="relative flex flex-col gap-1 rounded-xl border border-border bg-muted/30 px-3 py-2 max-sm:flex-row max-sm:items-baseline max-sm:gap-2 max-sm:py-1.5">
              <span className="text-[11px] text-muted-foreground">{i + 1}</span>
              <span className="text-sm font-medium whitespace-nowrap text-foreground">{STAGE_LABEL[s]}</span>
              <span className="text-[11px] leading-snug text-muted-foreground">{STAGE_LINE[s]}</span>
              {i < STAGES.length - 1 && (
                <ArrowRight className="absolute top-1/2 -right-2.5 z-10 hidden size-3 -translate-y-1/2 text-muted-foreground sm:block" />
              )}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {BAND.map((b, i) => (
            <div key={i} className={cn("rounded-lg border px-3 py-1.5 text-center text-xs", LAYER[b.layer].cls, b.span)}>
              <span className="font-semibold">{LAYER[b.layer].label}</span>
              <span className="opacity-80"> · {LAYER[b.layer].blurb}</span>
            </div>
          ))}
        </div>
        <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <RotateCcw className="size-3" /> What it learns in Evaluate feeds the next Perceive, so it gets better every time.
        </p>
      </div>

      {/* The 8 hallmarks */}
      <div className="flex flex-col gap-3">
        <div>
          <h3 className="text-sm font-semibold text-foreground">8 hallmarks of an agentic app</h3>
          <p className="text-xs text-muted-foreground">The story lights each one up as it appears.</p>
        </div>
        <ul className="grid grid-cols-2 gap-2">
          {PILLARS.map((p) => {
            const { icon: Icon, line } = PILLAR_INFO[p.key];
            return (
              <li key={p.key} className="flex items-start gap-2 rounded-lg border border-sky-500/40 bg-sky-500/5 px-2.5 py-2">
                <Icon className="mt-0.5 size-3.5 shrink-0 text-sky-600 dark:text-sky-400" />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-foreground">{p.label}</p>
                  <p className="hidden text-[11px] leading-snug text-muted-foreground sm:block">{line}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
