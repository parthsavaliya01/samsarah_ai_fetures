import Link from "next/link";
import { AgentIcon } from "@/components/samsarah/agent-icon";
import { cn } from "@/lib/utils";
import {
  capabilitiesOf,
  type Agent,
  type CapabilityGroup,
  type SubDomain,
} from "@/lib/samsarah/capabilities";

// Links between an agent's capability map and its sub-areas' own maps.

export const agentHref = (a: Agent) => `/samsarah/capability-map/agents/${a.key}`;
export const subHref = (a: Agent, s: SubDomain) => `${agentHref(a)}/${s.key}`;

// Sub-domains that run as their own sub-agent under a specialist. Every other sub-domain is part
// of its specialist, not an agent of its own. Keyed "agent/sub-domain".
const SUB_AGENTS = new Set(["astrology/horoscope", "astrology/kundli"]);
export const isSubAgent = (a: Agent, s: SubDomain) => SUB_AGENTS.has(`${a.key}/${s.key}`);

/** Links to an agent's sub-areas, each with its Retrieve / Compute / Act counts. `current` marks the open one. */
export function SubAreaLinks({ agent, current }: { agent: Agent; current?: string }) {
  return (
    <div className="flex flex-wrap gap-2">
      {agent.subdomains.map((s) => {
        const n = (g: CapabilityGroup) => s.capabilities[g].length;
        const active = s.key === current;
        return (
          <Link
            key={s.key}
            href={subHref(agent, s)}
            title={s.summary}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors",
              active ? "border-violet-500 bg-violet-500/10 text-foreground" : "border-border text-foreground hover:bg-muted",
            )}
          >
            <AgentIcon name={s.icon} className="size-4 text-violet-600 dark:text-violet-300" />
            <span className="font-medium">{s.name}</span>
            <span className="font-mono text-[11px] text-muted-foreground">
              {capabilitiesOf(s.capabilities).length} · R{n("retrieve")} C{n("compute")} A{n("act")}
            </span>
          </Link>
        );
      })}
    </div>
  );
}
