"use client";

import Illustration24, { type TreeFlow } from "@/components/illustration24";
import { AgentIcon } from "@/components/samsarah/agent-icon";
import { ORCHESTRATOR, PROPOSED_MODULE, SPECIALISTS, agentCapabilities, capabilitiesOf } from "@/lib/samsarah/capabilities";

// The AI Guru → its specialists, drawn with illustration24. Used on the Team view (all lit, each
// leaf jumps to its card) and in each story moment (only the agents that moment uses are lit).

const SHORT: Record<string, string> = {
  puja: "Puja & Booking",
  temple: "Temple & Events",
  account: "Account & Care",
};

const PROPOSED = new Set(
  SPECIALISTS.filter((a) => capabilitiesOf(agentCapabilities(a)).every((c) => c.module === PROPOSED_MODULE)).map((a) => a.key),
);

export function DelegationTree({
  active,
  flow = "down",
  withRoot = false,
  pulse = true,
  linkToCards = false,
}: {
  /** Specialist keys to light up; omit to light all of them. */
  active?: ReadonlySet<string>;
  flow?: TreeFlow;
  /** Draw the Guru as the tree's root (the story). On the Team view the Guru card above is the root. */
  withRoot?: boolean;
  pulse?: boolean;
  /** Leaves link to their card on the same page (#agent-<key>). */
  linkToCards?: boolean;
}) {
  return (
    <Illustration24
      root={
        withRoot ? (
          <>
            <AgentIcon name={ORCHESTRATOR.icon} className="size-4" />
            {ORCHESTRATOR.name}
          </>
        ) : undefined
      }
      pulse={pulse}
      flow={flow}
      height={withRoot ? 176 : 132}
      leaves={SPECIALISTS.map((a) => ({
        key: a.key,
        label: SHORT[a.key] ?? a.name,
        icon: <AgentIcon name={a.icon} className="size-4" />,
        active: active ? active.has(a.key) : true,
        proposed: PROPOSED.has(a.key),
        href: linkToCards ? `#agent-${a.key}` : undefined,
      }))}
    />
  );
}
