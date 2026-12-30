import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { AgentIcon } from "@/components/samsarah/agent-icon";
import { CapabilityLegend, CapabilityMatrix } from "@/components/samsarah/capability-map";
import { sourceLabel } from "@/components/samsarah/source-label";
import { SubAreaLinks, agentHref, isSubAgent } from "@/components/samsarah/stage-board";
import { AGENTS, capabilitiesOf } from "@/lib/samsarah/capabilities";

// One sub-area's own capability map: Retrieve / Compute / Act for that sub-area only,
// e.g. Astrology → Horoscope shows Horoscope's capabilities and nothing from Kundli.

export const dynamicParams = false;

export function generateStaticParams() {
  return AGENTS.flatMap((a) => a.subdomains.map((s) => ({ agent: a.key, sub: s.key })));
}

function find(agentKey: string, subKey: string) {
  const agent = AGENTS.find((a) => a.key === agentKey);
  const sub = agent?.subdomains.find((s) => s.key === subKey);
  return agent && sub ? { agent, sub } : null;
}

export async function generateMetadata({ params }: PageProps<"/samsarah/capability-map/agents/[agent]/[sub]">): Promise<Metadata> {
  const { agent, sub } = await params;
  const found = find(agent, sub);
  return { title: found ? `Samsarah — ${found.agent.name} · ${found.sub.name} capability map` : "Samsarah — Capability map" };
}

export default async function SamsarahSubAreaPage({ params }: PageProps<"/samsarah/capability-map/agents/[agent]/[sub]">) {
  const { agent: agentKey, sub: subKey } = await params;
  const found = find(agentKey, subKey);
  if (!found) notFound();
  const { agent, sub } = found;
  const rows = [{ key: sub.key, name: sub.name, summary: sub.summary, subtitle: sourceLabel(capabilitiesOf(sub.capabilities)), capabilities: sub.capabilities }];

  return (
    <section className="flex flex-col gap-6">
      <nav className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
        <Link href="/samsarah/capability-map" className="hover:text-foreground">
          ← The team
        </Link>
        <span>/</span>
        <Link href={agentHref(agent)} className="hover:text-foreground">
          {agent.name}
        </Link>
        <span>/</span>
        <span className="text-foreground">{sub.name}</span>
      </nav>

      <div className="flex items-start gap-4">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
          <AgentIcon name={sub.icon} className="size-6" />
        </span>
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-semibold text-foreground">{sub.name}</h2>
            <Badge variant="outline" className="font-normal">
              {isSubAgent(agent, sub) ? "Sub-agent" : "Sub-area"} of{" "}
              <Link href={agentHref(agent)} className="ml-1 inline-flex items-center gap-1 underline-offset-4 hover:underline">
                <AgentIcon name={agent.icon} className="size-3" />
                {agent.name}
              </Link>
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">{sub.summary}</p>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <CapabilityLegend scope={`${agent.name} · ${sub.name}`} capabilities={capabilitiesOf(sub.capabilities)} />
        <CapabilityMatrix rows={rows} />
      </div>

      {agent.subdomains.length > 1 && (
        <div className="flex flex-col gap-2">
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Other parts of {agent.name}</p>
          <SubAreaLinks agent={agent} current={sub.key} />
        </div>
      )}
    </section>
  );
}
