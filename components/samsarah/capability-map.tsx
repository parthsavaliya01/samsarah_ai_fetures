"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import {
  CAPABILITY_GROUPS,
  OWNER_LABEL,
  PROPOSED_MODULE,
  TIER_LABEL,
  TYPE_LABEL,
  type Capability,
  type CapabilityGroup,
  type CapabilityTier,
} from "@/lib/samsarah/capabilities";

const TIERS = Object.keys(TIER_LABEL).map(Number) as CapabilityTier[];

// Same visual language as Athena's tool-guide.tsx (app/(dashboard)/manager/athena/components/tool-guide.tsx):
// rows × Retrieve/Compute/Act, solid-vs-dashed cell highlighting, a selected cell's capability list
// in a Dialog. There "built tool" vs "model handled" was the live distinction; here — nothing is
// built yet — the same two colours mark "service" vs "ai". The matrix is generic over its rows so
// one component serves an agent's own map (rows = its sub-domains) and the all-capabilities view
// (rows = agents).

export interface MatrixRow {
  key: string;
  name: string;
  summary: string;
  /** Shown under the row name, e.g. its BRD modules. */
  subtitle?: string;
  capabilities: Record<CapabilityGroup, Capability[]>;
}

const GROUP_INFO: Record<CapabilityGroup, { label: string; blurb: string }> = {
  retrieve: { label: "Retrieve", blurb: "Obtain context or information" },
  compute: { label: "Compute", blurb: "Analyze, interpret, decide, generate" },
  act: { label: "Act", blurb: "Create, modify, send, trigger" },
};

/** Totals plus the service/AI and tier legend, for whatever scope the page shows. */
export function CapabilityLegend({ scope, capabilities }: { scope: string; capabilities: Capability[] }) {
  const ai = capabilities.filter((c) => c.type === "ai").length;
  return (
    <div className="flex flex-col gap-2 text-xs text-muted-foreground">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-medium text-foreground">
          {scope} · {capabilities.length} capabilities ({ai} AI / LLM, {capabilities.length - ai} deterministic service)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-5 rounded border border-sky-500/60 bg-sky-500/10" /> {TYPE_LABEL.service}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-5 rounded border border-dashed border-violet-500/60 bg-violet-500/10" /> {TYPE_LABEL.ai}
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span>Tiers:</span>
        {TIERS.map((t) => (
          <Badge key={t} variant="outline" className="font-normal">
            {t} · {TIER_LABEL[t]}
          </Badge>
        ))}
        <span className="ml-1">
          Each capability shows its SOW refs, its phase (P1 / P2 / P3) and who builds it (AI team, Backend, Flutter or Shared)
        </span>
      </div>
    </div>
  );
}

export function CapabilityMatrix({ rows }: { rows: MatrixRow[] }) {
  const [selected, setSelected] = useState<{ row: string; group: CapabilityGroup } | null>(null);
  const selectedRow = selected ? rows.find((r) => r.key === selected.row) ?? null : null;

  return (
    <>
      {/* Phones: one card per row, with Retrieve / Compute / Act side by side, so no column is hidden off-screen. */}
      <div className="flex flex-col gap-2 md:hidden">
        {rows.map((r) => (
          <div key={r.key} className="rounded-xl border border-border p-3">
            <p className="text-sm font-medium text-foreground">{r.name}</p>
            {r.subtitle && <p className="text-xs text-muted-foreground">{r.subtitle}</p>}
            <div className="mt-2 grid grid-cols-3 gap-1.5">
              {CAPABILITY_GROUPS.map((g) => (
                <Cell key={g} caps={r.capabilities[g]} label={GROUP_INFO[g].label} compact onClick={() => setSelected({ row: r.key, group: g })} />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Matrix: rows × Retrieve / Compute / Act. Click a cell to open its capability list. */}
      <div className="hidden overflow-x-auto rounded-xl border border-border p-4 md:block">
        <div className="grid min-w-[52rem] grid-cols-[minmax(15rem,1fr)_repeat(3,minmax(0,2fr))] gap-2 text-sm">
          <div />
          {CAPABILITY_GROUPS.map((g) => (
            <div key={g} className="px-1">
              <p className="font-semibold text-foreground">{GROUP_INFO[g].label}</p>
              <p className="text-xs text-muted-foreground">{GROUP_INFO[g].blurb}</p>
            </div>
          ))}
          {rows.map((r) => (
            <Row key={r.key} row={r} onSelect={(group) => setSelected({ row: r.key, group })} />
          ))}
        </div>
      </div>

      <Dialog open={selectedRow !== null} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="gap-5 p-6 sm:max-w-3xl">
          {selectedRow && selected && (
            <>
              <DialogHeader>
                <DialogTitle className="flex flex-wrap items-center gap-2">
                  {selectedRow.name} · {GROUP_INFO[selected.group].label}
                  {selectedRow.subtitle && (
                    <Badge variant="secondary" className="font-mono">
                      {selectedRow.subtitle}
                    </Badge>
                  )}
                </DialogTitle>
                <DialogDescription>{selectedRow.summary}</DialogDescription>
              </DialogHeader>

              {/* A bordered, rounded box of its own — sitting inside the dialog's padding — rather
                  than bleeding the tinted rows out to the dialog's own edges with a negative margin. */}
              <ul className="max-h-[60vh] divide-y divide-border overflow-y-auto rounded-xl border border-border">
                {selectedRow.capabilities[selected.group].map((c) => (
                  <CapabilityItem key={c.id} capability={c} />
                ))}
              </ul>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

export function CapabilityItem({ capability: c }: { capability: Capability }) {
  return (
    <li className={cn("flex items-start gap-3 px-4 py-3 text-sm", c.type === "ai" ? "bg-violet-500/10" : "bg-sky-500/10")}>
      <span className="w-16 shrink-0 font-mono text-xs text-muted-foreground">{c.id}</span>
      <div className="min-w-0 flex-1">
        <p className="font-medium text-foreground">{c.name}</p>
        <p className="text-xs text-muted-foreground">{c.description}</p>
        {c.example && (
          <p className="mt-1 text-xs text-muted-foreground">
            <span className="text-foreground">“{c.example.user}”</span> → {c.example.guru}
          </p>
        )}
        {c.dependsOn?.map((d) => (
          <p key={d} className="mt-1 text-xs text-amber-700 dark:text-amber-400">
            Needs: {d}
          </p>
        ))}
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1">
        <div className="flex max-w-[16rem] flex-wrap items-center justify-end gap-1">
          {c.sow.map((id) => (
            <Badge key={id} variant="outline" className="font-mono">
              {id}
            </Badge>
          ))}
          {c.phase ? (
            <Badge variant="outline" className="border-emerald-500/60 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
              P{c.phase}
            </Badge>
          ) : (
            <Badge variant="outline" className="border-amber-500/60 bg-amber-500/10 text-amber-700 dark:text-amber-400">
              {PROPOSED_MODULE}
            </Badge>
          )}
          <Badge variant="outline" className={cn(c.type === "ai" && "border-dashed border-violet-500/60")}>
            {c.type === "ai" ? "AI" : "Service"}
          </Badge>
        </div>
        <span className="text-right text-[11px] text-muted-foreground">
          {OWNER_LABEL[c.owner]} · Tier {c.tier} · {TIER_LABEL[c.tier]}
        </span>
      </div>
    </li>
  );
}

function Row({ row, onSelect }: { row: MatrixRow; onSelect: (group: CapabilityGroup) => void }) {
  return (
    <>
      <div className="flex flex-col justify-center px-1">
        <p className="font-medium text-foreground">{row.name}</p>
        {row.subtitle && <p className="text-xs text-muted-foreground">{row.subtitle}</p>}
      </div>
      {CAPABILITY_GROUPS.map((g) => (
        <Cell key={g} caps={row.capabilities[g]} onClick={() => onSelect(g)} />
      ))}
    </>
  );
}

function Cell({
  caps,
  onClick,
  label,
  compact = false,
}: {
  caps: Capability[];
  onClick: () => void;
  /** Shown inside the cell on phones, where there is no column header. */
  label?: string;
  compact?: boolean;
}) {
  if (caps.length === 0) {
    // Not every sub-domain has something in every column — say so, don't offer an empty dialog.
    return (
      <div className="flex flex-col justify-center rounded-xl border border-dashed border-border px-3 py-2 text-xs text-muted-foreground">
        {label && <span className="text-[10px] font-medium tracking-wide uppercase">{label}</span>}
        None
      </div>
    );
  }
  const aiCount = caps.filter((c) => c.type === "ai").length;
  const serviceCount = caps.length - aiCount;
  // Most cells mix both types, so the cell takes the majority's color and the bar
  // underneath shows the exact split — otherwise every mixed cell looked "service".
  const aiLed = aiCount > serviceCount;
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex flex-col gap-1.5 rounded-xl border px-3 py-2 text-left transition-colors",
        aiLed
          ? "border-dashed border-violet-500/60 bg-violet-500/10 hover:bg-violet-500/15"
          : "border-sky-500/60 bg-sky-500/10 hover:bg-sky-500/15",
      )}
    >
      <div>
        {label && <p className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">{label}</p>}
        <p className="text-sm font-semibold text-foreground">{caps.length}</p>
        {!compact && (
          <p className="truncate text-xs text-muted-foreground">
            {serviceCount > 0 && aiCount > 0
              ? `${serviceCount} service · ${aiCount} AI`
              : aiCount > 0
                ? "AI / LLM"
                : "deterministic service"}
          </p>
        )}
      </div>
      <SplitBar service={serviceCount} ai={aiCount} />
    </button>
  );
}

export function SplitBar({ service, ai }: { service: number; ai: number }) {
  const total = service + ai;
  if (total === 0) return null;
  return (
    <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-muted">
      <div className="bg-sky-500" style={{ width: `${(service / total) * 100}%` }} />
      <div className="bg-violet-500" style={{ width: `${(ai / total) * 100}%` }} />
    </div>
  );
}
