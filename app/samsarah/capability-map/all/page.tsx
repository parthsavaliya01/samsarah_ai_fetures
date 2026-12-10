import type { Metadata } from "next";
import { CapabilityLegend, CapabilityMatrix } from "@/components/samsarah/capability-map";
import { sourceLabel } from "@/components/samsarah/source-label";
import { AGENTS, agentCapabilities, capabilitiesOf } from "@/lib/samsarah/capabilities";

export const metadata: Metadata = {
  title: "Samsarah — All AI capabilities",
  description: "Every capability of the AI Guru's team in one matrix, one row per agent.",
};

export default function SamsarahAllCapabilitiesPage() {
  const rows = AGENTS.map((a) => {
    const capabilities = agentCapabilities(a);
    return { key: a.key, name: a.name, summary: a.tagline, subtitle: sourceLabel(capabilitiesOf(capabilities)), capabilities };
  });
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-xl font-semibold text-foreground">All capabilities</h2>
      <CapabilityLegend
        scope={`${AGENTS.length} agents & layers`}
        capabilities={rows.flatMap((r) => capabilitiesOf(r.capabilities))}
      />
      <CapabilityMatrix rows={rows} />
    </section>
  );
}
