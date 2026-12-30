import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { AgentIcon } from "@/components/samsarah/agent-icon";
import { CapabilityLegend, CapabilityMatrix } from "@/components/samsarah/capability-map";
import { sourceLabel } from "@/components/samsarah/source-label";
import { SubAreaLinks, agentHref } from "@/components/samsarah/stage-board";
import { AGENTS, ORCHESTRATOR, SPECIALISTS, agentCapabilities, capabilitiesOf, layerUsers, layersOf, type Agent } from "@/lib/samsarah/capabilities";

// One agent's own capability map: Retrieve / Compute / Act for the whole agent, all sub-areas together.
// Each sub-area has its own page (./[sub]) with only its capabilities.

export const dynamicParams = false;

export function generateStaticParams() {
  return AGENTS.map((a) => ({ agent: a.key }));
}

export async function generateMetadata({ params }: PageProps<"/samsarah/capability-map/agents/[agent]">): Promise<Metadata> {
  const { agent: key } = await params;
  const a = AGENTS.find((x) => x.key === key);
  return { title: a ? `Samsarah — ${a.name} capability map` : "Samsarah — Capability map" };
}

export default async function SamsarahAgentPage({ params }: PageProps<"/samsarah/capability-map/agents/[agent]">) {
  const { agent: key } = await params;
  const agent = AGENTS.find((a) => a.key === key);
  if (!agent) notFound();

  const caps = agentCapabilities(agent);
  const rows = [{ key: agent.key, name: agent.name, summary: agent.tagline, subtitle: sourceLabel(capabilitiesOf(caps)), capabilities: caps }];

  return (
    <section className="flex flex-col gap-6">
      <Link href="/samsarah/capability-map" className="w-fit text-sm text-muted-foreground hover:text-foreground">
        ← The team
      </Link>

      <div className="flex items-start gap-4">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
          <AgentIcon name={agent.icon} className="size-6" />
        </span>
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-semibold text-foreground">{agent.name}</h2>
            <Badge variant="outline" className="font-normal">
              {agent.kind === "orchestrator"
                ? "Orchestrator"
                : agent.kind === "layer"
                  ? agent.optional
                    ? "Optional layer · recommended vendor"
                    : "Shared layer"
                  : "Specialist agent"}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">{agent.tagline}</p>
          <Relations agent={agent} />
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <CapabilityLegend scope={`${agent.subdomains.length} sub-domains`} capabilities={capabilitiesOf(caps)} />
        <CapabilityMatrix rows={rows} />
      </div>

      <div className="flex flex-col gap-2">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Open one sub-area&apos;s own Retrieve / Compute / Act map
        </p>
        <SubAreaLinks agent={agent} />
      </div>
    </section>
  );
}

// Where the agent sits in the team: who it reports to, who it hands work to, what it runs on.
function Relations({ agent }: { agent: Agent }) {
  const links = (label: string, agents: Agent[]) => (
    <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
      <span>{label}:</span>
      {agents.map((a) => (
        <Link
          key={a.key}
          href={agentHref(a)}
          className="inline-flex items-center gap-1 rounded-md border border-border px-1.5 py-0.5 text-foreground hover:bg-muted"
        >
          <AgentIcon name={a.icon} className="size-3" />
          {a.name}
        </Link>
      ))}
    </div>
  );

  if (agent.kind === "orchestrator") {
    return (
      <div className="flex flex-col gap-1.5">
        {links("Delegates to", SPECIALISTS)}
        {links("Runs on", layersOf(agent))}
      </div>
    );
  }
  if (agent.kind === "layer") return links("Used by", layerUsers(agent));
  return (
    <div className="flex flex-col gap-1.5">
      {links("Reports to", [ORCHESTRATOR])}
      {links("Runs on", layersOf(agent))}
    </div>
  );
}
