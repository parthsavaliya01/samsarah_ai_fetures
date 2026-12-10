import type { Metadata } from "next";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { CapabilityLegend } from "@/components/samsarah/capability-map";
import { TeamView } from "@/components/samsarah/team-view";
import { AGENTS, CORE_LAYERS, SPECIALISTS, agentCapabilities, capabilitiesOf } from "@/lib/samsarah/capabilities";

// Standalone, unauthenticated route — this is a pitch/showcase artifact for a
// different product (Samsarah, a spiritual-wellness app), not an Athena
// treasury feature. It lives outside app/(dashboard) deliberately: no Nhost
// session, no entity scoping, no sidebar nav entry — nothing here reads or
// writes Hasura. See lib/samsarah/capabilities.ts for how the data was built.

export const metadata: Metadata = {
  title: "Samsarah — AI Capability Map",
  description: "The AI Guru, its specialist agents and every capability behind them, grouped into Retrieve / Compute / Act.",
};

export default function SamsarahTeamPage() {
  const all = AGENTS.flatMap((a) => capabilitiesOf(agentCapabilities(a)));
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-foreground">The AI Guru and its team</h2>
        <Link href="/samsarah/capability-map/ai-guru" className={buttonVariants()}>
          <Sparkles />
          See the AI Guru in action →
        </Link>
      </div>
      <p className="max-w-3xl text-sm text-muted-foreground">
        Every capability the AI Guru&apos;s team can use, from the Samsarah FINAL SOW. Purple: a model understands, generates,
        retrieves or speaks (AI / LLM). Blue: normal app logic the agents call (service). Items not in the SOW are hidden.
      </p>
      <CapabilityLegend
        scope={`1 orchestrator · ${SPECIALISTS.length} specialists · ${CORE_LAYERS.length} shared layers`}
        capabilities={all}
      />
      <TeamView />
    </section>
  );
}
