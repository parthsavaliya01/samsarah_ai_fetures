import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { AgentIcon } from "@/components/samsarah/agent-icon";
import { FEATURE_GROUPS, notMine } from "@/lib/samsarah/capabilities";
import { cn } from "@/lib/utils";

// The module-wise AI feature list (doc 3, "AI Guru Feature List"), each row with the capabilities
// on the map that deliver it. Data: lib/samsarah/source/features.ts; the build fails if any feature
// has no capability (lib/samsarah/capabilities.ts).

export const metadata: Metadata = {
  title: "Samsarah — AI features",
  description: "Every AI / ML feature from the AI Guru Feature List, with the capabilities that deliver it.",
};

export default function SamsarahFeaturesPage() {
  const rows = FEATURE_GROUPS.flatMap((g) => g.rows);
  const parts = [...new Set(FEATURE_GROUPS.map((g) => g.part))];

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-semibold text-foreground">AI features</h2>
        <p className="max-w-3xl text-sm text-muted-foreground">
          The {rows.length} AI / ML features from the <span className="text-foreground">AI Guru Feature List</span>, module by module,
          with the capabilities on the map that deliver each one. Click a capability to open its agent.
        </p>
      </div>

      {parts.map((part) => (
        <div key={part} className="flex flex-col gap-4">
          <h3 className="text-lg font-semibold text-foreground">{part}</h3>
          {FEATURE_GROUPS.filter((g) => g.part === part).map((g) => (
            <div key={g.id} className="overflow-hidden rounded-xl border border-border">
              <div className="flex items-center gap-2 border-b border-border bg-muted/40 px-4 py-2">
                <Badge variant="secondary" className="font-mono">
                  {g.id}
                </Badge>
                <p className="text-sm font-medium text-foreground">{g.title}</p>
              </div>
              <div className="hidden grid-cols-[7rem_minmax(0,1.2fr)_minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1.4fr)] gap-3 border-b border-border px-4 py-1.5 text-[11px] font-medium tracking-wide text-muted-foreground uppercase lg:grid">
                <span>SOW ID</span>
                <span>Feature</span>
                <span>Example</span>
                <span>Flutter / Backend needs</span>
                <span>Delivered by</span>
              </div>
              <ul className="divide-y divide-border">
                {g.rows.map((r, i) => (
                  <li
                    key={`${r.sowId}-${i}`}
                    className="grid gap-1.5 px-4 py-3 text-sm lg:grid-cols-[7rem_minmax(0,1.2fr)_minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-3"
                  >
                    <span className="font-mono text-xs text-muted-foreground">{r.sowId}</span>
                    <span className="font-medium text-foreground">{r.feature}</span>
                    <span className="text-xs text-muted-foreground">{r.example}</span>
                    <span className="text-xs text-muted-foreground">{r.needs}</span>
                    <span className="flex flex-wrap gap-1">
                      {r.capabilities.map(({ capability: c, agent: a }) => (
                        <Link
                          key={c.id}
                          href={`/samsarah/capability-map/agents/${a.key}`}
                          title={`${c.name} · ${a.name}`}
                          className={cn(
                            "inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 font-mono text-[11px] text-foreground hover:bg-muted",
                            c.type === "ai" ? "border-dashed border-violet-500/60 bg-violet-500/10" : "border-sky-500/60 bg-sky-500/10",
                          )}
                        >
                          <AgentIcon name={a.icon} className="size-3" />
                          {c.id}
                        </Link>
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ))}

      <p className="rounded-xl border border-dashed border-border p-4 text-xs text-muted-foreground">{notMine}</p>
    </section>
  );
}
