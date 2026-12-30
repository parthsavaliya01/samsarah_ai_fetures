import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { AgentIcon } from "@/components/samsarah/agent-icon";
import { SplitBar } from "@/components/samsarah/capability-map";
import { OrgTree } from "@/components/samsarah/org-tree";
import { sourceLabel } from "@/components/samsarah/source-label";
import { agentHref } from "@/components/samsarah/stage-board";
import { cn } from "@/lib/utils";
import {
  CORE_LAYERS,
  OPTIONAL_LAYERS,
  ORCHESTRATOR,
  PROPOSED_MODULE,
  SPECIALISTS,
  agentCapabilities,
  capabilitiesOf,
  type Agent,
} from "@/lib/samsarah/capabilities";

export { agentHref };

// The org chart: the Guru on top, the specialists it delegates to, the shared layers underneath.
export function TeamView() {
  return (
    <div className="flex flex-col items-stretch">
      {/* The whole team as one tree; every agent, layer and sub-domain opens that agent's own
          capability map (its sub-domains × Retrieve / Compute / Act). */}
      <div className="mb-4 rounded-2xl border border-border p-4">
        <p className="mb-2 text-center text-xs font-medium tracking-wide text-muted-foreground uppercase">
          The AI Guru, its specialists and what each one covers
        </p>
        <OrgTree />
      </div>

      <div className="mx-auto w-full max-w-md">
        <AgentCard agent={ORCHESTRATOR} featured />
      </div>

      {/* Connector: the Guru → its specialists. */}
      <div className="mx-auto h-6 w-px bg-border" />
      <div className="rounded-2xl border border-border p-4">
        <p className="mb-3 text-center text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Specialists the AI Guru delegates to
        </p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SPECIALISTS.map((a) => (
            <AgentCard key={a.key} agent={a} />
          ))}
        </div>
      </div>

      <div className="mx-auto h-6 w-px bg-border" />
      <div className="rounded-2xl border border-dashed border-border bg-muted/30 p-4">
        <p className="mb-3 text-center text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Core shared layers — every agent above runs on these
        </p>
        <p className="-mt-2 mb-3 text-center text-xs text-muted-foreground">
          <Link href="/samsarah/capability-map/harness" className="text-foreground underline-offset-4 hover:underline">
            What the agent harness does, and why the AI Guru needs one →
          </Link>
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          {CORE_LAYERS.map((a) => (
            <AgentCard key={a.key} agent={a} />
          ))}
        </div>
      </div>

      {/* Optional, vendor-backed layers: kept apart from core architecture. None are in the AI scope. */}
      {OPTIONAL_LAYERS.length > 0 && (
        <div className="mt-4 rounded-2xl border border-dashed border-border p-4 opacity-90">
          <p className="mb-1 text-center text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Optional layers — recommended vendors
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {OPTIONAL_LAYERS.map((a) => (
              <AgentCard key={a.key} agent={a} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function AgentCard({ agent: a, featured = false }: { agent: Agent; featured?: boolean }) {
  const caps = capabilitiesOf(agentCapabilities(a));
  const ai = caps.filter((c) => c.type === "ai").length;
  const sources = sourceLabel(caps).replaceAll(", ", " · ");
  const allProposed = caps.every((c) => c.module === PROPOSED_MODULE);

  return (
    <Link
      id={`agent-${a.key}`}
      href={agentHref(a)}
      className={cn(
        "group flex h-full scroll-mt-6 flex-col gap-3 rounded-xl border border-border bg-card p-4 ring-1 ring-foreground/5 transition-colors hover:border-foreground/30",
        featured && "border-violet-500/50 bg-violet-500/5 ring-violet-500/20",
      )}
    >
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground",
            featured && "bg-violet-500/15 text-violet-700 dark:text-violet-300",
          )}
        >
          <AgentIcon name={a.icon} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <p className="font-semibold text-foreground">{a.name}</p>
            {featured && (
              <Badge variant="outline" className="border-violet-500/50 font-normal">
                Orchestrator
              </Badge>
            )}
            {allProposed && (
              <Badge variant="outline" className="border-amber-500/60 bg-amber-500/10 font-mono text-amber-700 dark:text-amber-400">
                {PROPOSED_MODULE}
              </Badge>
            )}
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">{a.tagline}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-1">
        {a.subdomains.map((s) => (
          <span key={s.key} className="rounded-md bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground">
            {s.name}
          </span>
        ))}
      </div>

      <div className="mt-auto flex flex-col gap-1.5">
        <div className="flex flex-col gap-0.5 text-xs">
          <span className="font-medium text-foreground">{caps.length} capabilities</span>
          <span className="text-muted-foreground">{sources}</span>
        </div>
        <SplitBar service={caps.length - ai} ai={ai} />
        <span className="text-xs text-muted-foreground transition-colors group-hover:text-foreground">
          Open its capability map →
        </span>
      </div>
    </Link>
  );
}
