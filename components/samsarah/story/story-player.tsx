"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ChevronLeft, ChevronRight, Pause, Play, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import DeployPipeline, { type PipelineStep } from "@/components/illustration29";
import ActivityFeed from "@/components/illustration4";
import { AgentIcon } from "@/components/samsarah/agent-icon";
import { CapabilityItem } from "@/components/samsarah/capability-map";
import { cn } from "@/lib/utils";
import {
  ALL_MODULES,
  DAY_TOTALS,
  MOMENTS,
  PILLARS,
  STAGES,
  STAGE_LABEL,
  momentAgents,
  momentCapabilities,
  momentModules,
  type Moment,
} from "@/lib/samsarah/story";
import { MomentScreen } from "./screens";
import { AgentPrimer } from "./agent-primer";
import { DelegationTree } from "@/components/samsarah/delegation-tree";
import { HARNESS_LABEL, HARNESS_PARTS } from "@/lib/samsarah/harness";

const NONE: ReadonlySet<string> = new Set();

const STEP_MS = 1100;
/** How long autoplay lingers on a finished moment before moving on. */
const LINGER_MS = 4500;
const END = MOMENTS.length; // index of the end-of-day view

export function StoryPlayer() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);

  const go = (i: number) => setIndex(Math.max(0, Math.min(END, i)));

  // Autoplay: move on once the Guru's five steps have played and the result has had time to land.
  useEffect(() => {
    if (!playing || index >= END) return;
    const t = setTimeout(() => setIndex((i) => i + 1), STAGES.length * STEP_MS + LINGER_MS);
    return () => clearTimeout(t);
  }, [playing, index]);

  // Arrow keys step through the day, for presenting.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") setIndex((i) => Math.min(END, i + 1));
      if (e.key === "ArrowLeft") setIndex((i) => Math.max(0, i - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <Link href="/samsarah/capability-map" className="w-fit text-sm text-muted-foreground hover:text-foreground">
            ← Capability map
          </Link>
          <h2 className="text-2xl font-semibold text-foreground">A day with the AI Guru</h2>
          <p className="max-w-2xl text-sm text-muted-foreground">
            One illustrative day for Dheeraj, using only the AI/ML features in scope. Watch how the Guru and its specialists
            understand, route and answer — across the modules with AI scope.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous">
            <ChevronLeft />
          </Button>
          <Button variant="outline" onClick={() => setPlaying((p) => !p)}>
            {playing ? <Pause /> : <Play />}
            {playing ? "Pause" : "Play the day"}
          </Button>
          <Button variant="outline" size="icon" onClick={() => go(index + 1)} disabled={index === END} aria-label="Next">
            <ChevronRight />
          </Button>
        </div>
      </div>

      <AgentPrimer />

      <Timeline index={index} onSelect={go} />

      {index < END ? <MomentStage key={MOMENTS[index].id} moment={MOMENTS[index]} /> : <EndOfDay />}

      <CoverageBoard upTo={index} />
    </div>
  );
}

function Timeline({ index, onSelect }: { index: number; onSelect: (i: number) => void }) {
  const items = [...MOMENTS.map((m) => ({ time: m.time, label: m.label })), { time: "Night", label: "End of the day" }];
  return (
    <div className="overflow-x-auto pb-1">
      <ol className="flex min-w-max gap-1.5">
        {items.map((it, i) => (
          <li key={i}>
            <button
              type="button"
              onClick={() => onSelect(i)}
              className={cn(
                "flex w-32 flex-col items-start rounded-xl border px-3 py-2 text-left transition-colors",
                i === index
                  ? "border-violet-500/60 bg-violet-500/10"
                  : i < index
                    ? "border-border bg-muted/40 hover:bg-muted"
                    : "border-dashed border-border hover:bg-muted/50",
              )}
            >
              <span className="text-xs font-semibold text-foreground">{it.time}</span>
              <span className="line-clamp-2 text-[11px] text-muted-foreground">{it.label}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

// One moment: the phone on the left, how the Guru handled it on the right. Keyed by moment, so the
// step animation and the Today/With-Guru toggle start fresh each time.
function MomentStage({ moment }: { moment: Moment }) {
  const [stage, setStage] = useState(0);
  const [mode, setMode] = useState<"today" | "guru">("guru");
  const [showCaps, setShowCaps] = useState(false);

  useEffect(() => {
    let s = 0;
    const t = setInterval(() => {
      s += 1;
      setStage(s);
      if (s >= STAGES.length) clearInterval(t);
    }, STEP_MS);
    return () => clearInterval(t);
  }, []);

  const agents = momentAgents(moment);
  const specialists = agents.filter((a) => a.kind !== "orchestrator");
  const asked = specialists.filter((a) => a.kind === "specialist").map((a) => a.name);
  const activeKeys = new Set(specialists.filter((a) => a.kind === "specialist").map((a) => a.key));
  const layers = specialists.filter((a) => a.kind === "layer");
  const caps = momentCapabilities(moment);
  const steps: PipelineStep[] = STAGES.map((st, i) => ({
    id: st,
    label: STAGE_LABEL[st],
    state: i < stage ? "done" : i === stage ? "running" : "pending",
    detail: i <= stage ? moment.steps[st] : undefined,
  }));
  const actReached = stage >= STAGES.indexOf("act");

  return (
    <div className="grid gap-6 rounded-2xl border border-border p-4 sm:p-6 lg:grid-cols-[auto_minmax(0,1fr)]">
      <div className="flex flex-col items-center gap-3">
        <MomentScreen moment={moment} mode={mode} revealed={mode === "today" || actReached} asked={asked} />
        <div className="inline-flex rounded-full border border-border bg-muted/40 p-0.5 text-xs">
          {(["today", "guru"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={cn(
                "rounded-full px-3 py-1 font-medium text-muted-foreground transition-colors",
                mode === m && "bg-background text-foreground shadow-sm ring-1 ring-border",
              )}
            >
              {m === "today" ? "Today's app" : "With the AI Guru"}
            </button>
          ))}
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-4">
        <div>
          <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            {moment.time} ·{" "}
            {moment.starter === "guru"
              ? "The Guru starts it"
              : moment.starter === "voice"
                ? "Dheeraj speaks"
                : moment.starter === "setup"
                  ? "First launch"
                  : "Dheeraj asks"}
          </p>
          <h3 className="mt-1 text-xl font-semibold text-foreground">{moment.title}</h3>
        </div>

        <DeployPipeline
          title="How the AI Guru handled it"
          subtitle={moment.opener}
          icon={<Sparkles className="size-3 shrink-0" />}
          status={stage >= STAGES.length ? "done" : "running"}
          steps={steps}
        />

        {/* Which harness parts did the work — appears once the Act step is reached. */}
        <motion.div
          className="flex flex-wrap items-center gap-1.5 text-xs"
          initial={{ opacity: 0 }}
          animate={{ opacity: stage >= STAGES.indexOf("act") ? 1 : 0.25 }}
        >
          <span className="font-medium text-muted-foreground">Harness at work:</span>
          {moment.harness.map((h) => (
            <span key={h} className="rounded-md border border-emerald-500/50 bg-emerald-500/10 px-2 py-0.5 text-emerald-800 dark:text-emerald-300">
              {HARNESS_LABEL[h]}
            </span>
          ))}
        </motion.div>

        {/* The team on this moment (illustration24): every specialist is drawn, only the ones this
            moment uses light up — from Plan on; the streak goes down at Act and comes back at Evaluate. */}
        <div className="flex flex-col gap-1 rounded-xl border border-border p-3">
          <p className="text-xs font-medium text-muted-foreground">
            The team on this moment
            {activeKeys.size === 0 && " — the Guru handled it itself"}
          </p>
          <DelegationTree
            withRoot
            active={stage >= STAGES.indexOf("plan") ? activeKeys : NONE}
            flow={stage < STAGES.indexOf("act") ? "none" : stage < STAGES.indexOf("evaluate") ? "down" : "both"}
            pulse={stage < STAGES.length}
          />
          {layers.length > 0 && (
            <motion.div
              className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground"
              initial={{ opacity: 0 }}
              animate={{ opacity: stage >= STAGES.indexOf("act") ? 1 : 0 }}
            >
              Also used:
              {layers.map((a) => (
                <AgentChip key={a.key} name={a.name} icon={a.icon} layer />
              ))}
            </motion.div>
          )}
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          <div className="rounded-xl border border-border bg-muted/30 p-3">
            <p className="text-xs font-medium text-muted-foreground">Today&apos;s app</p>
            <p className="mt-0.5 text-sm text-foreground">{moment.todayLine}</p>
          </div>
          <div className="rounded-xl border border-violet-500/40 bg-violet-500/5 p-3">
            <p className="text-xs font-medium text-violet-700 dark:text-violet-300">With the AI Guru</p>
            <p className="mt-0.5 text-sm text-foreground">{moment.guruLine}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1">
            {momentModules(moment).map((m) => (
              <Badge key={m} variant="secondary" className="font-mono">
                {m}
              </Badge>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setShowCaps(true)}
            className="text-sm font-medium text-foreground underline-offset-4 hover:underline"
          >
            See the {caps.length} capabilities behind this →
          </button>
        </div>
      </div>

      <Dialog open={showCaps} onOpenChange={setShowCaps}>
        <DialogContent className="gap-5 p-6 sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>
              {moment.time} · {moment.title}
            </DialogTitle>
            <DialogDescription>The capabilities from the map that this moment uses, grouped by the agent that owns them.</DialogDescription>
          </DialogHeader>
          <div className="flex max-h-[60vh] flex-col gap-4 overflow-y-auto">
            {agents.map((a) => {
              const own = caps.filter((c) => c.agent.key === a.key);
              if (own.length === 0) return null;
              return (
                <div key={a.key} className="flex flex-col gap-1.5">
                  <Link
                    href={`/samsarah/capability-map/agents/${a.key}`}
                    className="flex w-fit items-center gap-1.5 text-sm font-medium text-foreground hover:underline"
                  >
                    <AgentIcon name={a.icon} /> {a.name}
                  </Link>
                  <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border">
                    {own.map((c) => (
                      <CapabilityItem key={c.capability.id} capability={c.capability} />
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function AgentChip({
  name,
  icon,
  lead = false,
  layer = false,
}: {
  name: string;
  icon: Parameters<typeof AgentIcon>[0]["name"];
  lead?: boolean;
  layer?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-xs text-foreground",
        lead ? "border-violet-500/50 bg-violet-500/10" : layer ? "border-dashed border-border bg-muted/40" : "border-border bg-card",
      )}
    >
      <AgentIcon name={icon} className="size-3.5" />
      {name}
    </span>
  );
}

// Modules and pillars light up as the day goes on, and stay lit.
function CoverageBoard({ upTo }: { upTo: number }) {
  const seen = MOMENTS.slice(0, Math.min(upTo + 1, MOMENTS.length));
  const current = upTo < MOMENTS.length ? MOMENTS[upTo] : null;
  const lit = new Set(seen.flatMap(momentModules));
  const now = new Set(current ? momentModules(current) : []);
  const litPillars = new Set(seen.flatMap((m) => m.pillars));
  const nowPillars = new Set(current?.pillars ?? []);
  const litParts = new Set(seen.flatMap((m) => m.harness));
  const nowParts = new Set(current?.harness ?? []);

  return (
    <div className="grid gap-4 rounded-2xl border border-border p-4 lg:grid-cols-[3fr_2fr]">
      <div className="flex flex-col gap-2">
        <p className="text-xs font-medium text-muted-foreground">
          Modules with AI scope covered so far ·{" "}
          <span className="text-foreground">
            {lit.size} of {ALL_MODULES.length}
          </span>
        </p>
        <div className="grid grid-cols-7 gap-1">
          {ALL_MODULES.map((m) => (
            <span
              key={m}
              className={cn(
                "rounded-md border py-1 text-center font-mono text-[11px] transition-colors duration-500",
                now.has(m)
                  ? "border-violet-500 bg-violet-500 text-white"
                  : lit.has(m)
                    ? "border-violet-500/50 bg-violet-500/15 text-foreground"
                    : "border-dashed border-border text-muted-foreground",
              )}
            >
              {m}
            </span>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-xs font-medium text-muted-foreground">
          Hallmarks of an agent shown so far · <span className="text-foreground">{litPillars.size} of 8</span>
        </p>
        <div className="flex flex-wrap gap-1">
          {PILLARS.map((p) => (
            <span
              key={p.key}
              className={cn(
                "rounded-md border px-2 py-1 text-[11px] transition-colors duration-500",
                nowPillars.has(p.key)
                  ? "border-sky-500 bg-sky-500 text-white"
                  : litPillars.has(p.key)
                    ? "border-sky-500/50 bg-sky-500/15 text-foreground"
                    : "border-dashed border-border text-muted-foreground",
              )}
            >
              {p.label}
            </span>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-2 lg:col-span-2">
        <p className="text-xs font-medium text-muted-foreground">
          Agent harness parts shown so far · <span className="text-foreground">{litParts.size} of {HARNESS_PARTS.length}</span>
          <Link href="/samsarah/capability-map/harness" className="ml-2 text-foreground underline-offset-4 hover:underline">
            What&apos;s a harness? →
          </Link>
        </p>
        <div className="flex flex-wrap gap-1">
          {HARNESS_PARTS.map((p) => (
            <span
              key={p.key}
              className={cn(
                "rounded-md border px-2 py-1 text-[11px] transition-colors duration-500",
                nowParts.has(p.key)
                  ? "border-emerald-500 bg-emerald-500 text-white"
                  : litParts.has(p.key)
                    ? "border-emerald-500/50 bg-emerald-500/15 text-foreground"
                    : "border-dashed border-border text-muted-foreground",
              )}
            >
              {p.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function Counter({ to, prefix = "" }: { to: number; prefix?: string }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setN((v) => (v >= to ? to : v + 1)), Math.max(40, 600 / to));
    return () => clearInterval(t);
  }, [to]);
  return (
    <>
      {prefix}
      {n}
    </>
  );
}

function EndOfDay() {
  const feed = [...MOMENTS].reverse().map((m) => ({
    id: m.id,
    icon: <AgentIcon name={momentAgents(m).find((a) => a.kind === "specialist")?.icon ?? "Sparkles"} />,
    title: m.label,
    desc: `${m.time} · ${momentAgents(m).map((a) => a.name).join(", ")}`,
    status: m.pillars.includes("human") ? "Safe handoff" : "Done",
    tone: m.pillars.includes("human") ? ("warning" as const) : ("success" as const),
  }));

  return (
    <div className="flex flex-col gap-6 rounded-2xl border border-border p-4 sm:p-6">
      <div>
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Night</p>
        <h3 className="mt-1 text-xl font-semibold text-foreground">End of Dheeraj&apos;s day</h3>
        <p className="text-sm text-muted-foreground">Not answers — outcomes.</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {DAY_TOTALS.map((t) => (
          <div key={t.label} className="rounded-xl border border-border bg-card p-3">
            <p className="text-2xl font-semibold text-foreground tabular-nums">
              <Counter to={t.value} prefix={t.prefix} />
            </p>
            <p className="text-xs text-muted-foreground">{t.label}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium text-foreground">What the Guru did today</p>
          <ActivityFeed items={feed} />
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium text-foreground">Today&apos;s app vs. the AI Guru</p>
          <div className="overflow-hidden rounded-xl border border-border text-sm">
            <div className="grid grid-cols-[4.5rem_1fr_1fr] gap-2 border-b border-border bg-muted/40 px-3 py-2 text-xs font-medium text-muted-foreground">
              <span />
              <span>Today&apos;s app</span>
              <span className="text-violet-700 dark:text-violet-300">With the AI Guru</span>
            </div>
            {MOMENTS.map((m) => (
              <div key={m.id} className="grid grid-cols-[4.5rem_1fr_1fr] gap-2 border-b border-border px-3 py-2 last:border-b-0">
                <span className="text-xs text-muted-foreground">{m.time}</span>
                <span className="text-muted-foreground">{m.todayLine}</span>
                <span className="text-foreground">{m.guruLine}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 border-t border-border pt-4">
        <p className="text-sm text-muted-foreground">Everything underneath this day:</p>
        <Link href="/samsarah/capability-map" className={buttonVariants({ variant: "outline" })}>
          Meet the team
        </Link>
        <Link href="/samsarah/capability-map/all" className={buttonVariants({ variant: "outline" })}>
          See all capabilities
        </Link>
      </div>
    </div>
  );
}
