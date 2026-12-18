"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { AgentIcon } from "@/components/samsarah/agent-icon";
import { LAYERS, ORCHESTRATOR, PROPOSED_MODULE, SPECIALISTS, type Agent, type SubDomain } from "@/lib/samsarah/capabilities";
import { cn } from "@/lib/utils";

// The whole team as one tree: AI Guru → its specialists → what each one covers (sub-domains),
// with the two shared layers beside the Guru (every agent runs on them; they don't report to it).
// Adapted from the NBFC org tree (components/nbfc/org-tree.tsx), same illustration24 language —
// dashed elbows, a travelling streak, pulse rings on the root — copied rather than shared so the
// NBFC pages stay untouched. Unlike NBFC, the bottom level is sub-domains, not agents.
//
// Top band: an SVG stretched to the full width (preserveAspectRatio="none") with y in real pixels,
// so each path ends at the centre of its grid column. Columns: plain CSS lines with a dot that
// travels down each spine.

const W = 1000;
const ROOT_H = 44;
const TOP = 104; // band above the specialist pills
const BUS = ROOT_H + (TOP - ROOT_H) * 0.5;
const ROW = 56; // one sub-domain row
const DROP = 14; // pill → spine connector
const SPINE = 8; // spine distance from the column's left edge, px
const DOT = 28; // sub-domain circle

const SHORT: Record<string, string> = {
  puja: "Puja & Booking",
  temple: "Temple & Events",
  account: "Account & Care",
};
const label = (a: Agent) => SHORT[a.key] ?? a.name;

// Sub-domains that run as their own sub-agent under a specialist. Every other sub-domain is part
// of its specialist, not an agent of its own. Keyed "agent/sub-domain".
const SUB_AGENTS = new Set(["astrology/horoscope", "astrology/kundli"]);
const isSubAgent = (a: Agent, s: SubDomain) => SUB_AGENTS.has(`${a.key}/${s.key}`);


const subProposed = (s: SubDomain) => Object.values(s.capabilities).flat().every((c) => c.module === PROPOSED_MODULE);
const agentProposed = (a: Agent) => a.subdomains.every(subProposed);
const agentHref = (a: Agent) => `/samsarah/capability-map/agents/${a.key}`;

export function OrgTree({ flow = true }: { flow?: boolean }) {
  return (
    <>
      {/* Phones: the same tree, drawn top to bottom so the Guru is always in view. */}
      <div className="md:hidden">
        <OrgTreeVertical />
      </div>
      <div className="hidden md:block">
        <OrgTreeWide flow={flow} />
      </div>
    </>
  );
}

function OrgTreeVertical() {
  return (
    <div className="flex flex-col items-stretch">
      <Link
        href={agentHref(ORCHESTRATOR)}
        className="mx-auto flex items-center gap-2 rounded-xl bg-violet-500 px-4 py-2 text-sm font-semibold text-white shadow-sm"
      >
        <AgentIcon name={ORCHESTRATOR.icon} className="size-4" />
        {ORCHESTRATOR.name}
      </Link>
      <div className="mt-2 grid grid-cols-2 gap-1.5">
        {LAYERS.map((layer) => (
          <Link
            key={layer.key}
            href={agentHref(layer)}
            className={cn(
              "flex flex-col rounded-lg border border-dashed bg-background px-2 py-1 text-xs",
              layer.optional ? "border-slate-400/60 opacity-75" : "border-slate-400",
            )}
          >
            <span className="flex items-center gap-1.5 font-medium text-foreground">
              <AgentIcon name={layer.icon} className="size-3.5 shrink-0" />
              <span className="truncate">{layer.name}</span>
            </span>
            <span className="text-[10px] text-muted-foreground">{layer.optional ? "Optional · vendor" : "Shared layer"}</span>
          </Link>
        ))}
      </div>
      <div className="mx-auto h-4 w-0 border-l border-dashed border-violet-400/70" />
      <ul className="ml-3 flex flex-col gap-3 border-l border-dashed border-violet-400/70 pl-4">
        {SPECIALISTS.map((a) => (
          <li key={a.key} className="relative">
            <span className="absolute top-4 -left-4 w-4 border-t border-dashed border-violet-400/70" />
            <Link
              href={agentHref(a)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground",
                agentProposed(a) ? "border-dashed border-amber-500/70" : "border-violet-500/60",
              )}
            >
              <AgentIcon name={a.icon} className="size-3.5" />
              {label(a)}
            </Link>
            <div className="mt-1.5 flex flex-wrap gap-1">
              {a.subdomains.map((s) => {
                const sub = isSubAgent(a, s);
                return (
                  <Link
                    key={s.key}
                    href={agentHref(a)}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] text-foreground",
                      sub
                        ? "border-violet-500 bg-violet-500 font-semibold text-white"
                        : subProposed(s)
                          ? "border-dashed border-amber-500/70"
                          : "border-violet-500/40",
                    )}
                  >
                    <AgentIcon
                      name={s.icon}
                      className={cn(
                        "size-3",
                        sub ? "text-white" : subProposed(s) ? "text-amber-600 dark:text-amber-400" : "text-violet-600 dark:text-violet-300",
                      )}
                    />
                    {s.name}
                    {sub && <span className="font-normal opacity-80">· sub-agent</span>}
                  </Link>
                );
              })}
            </div>
          </li>
        ))}
      </ul>
      <SubAgentLegend className="mt-4" />
    </div>
  );
}

function OrgTreeWide({ flow }: { flow: boolean }) {
  const n = SPECIALISTS.length;
  const colX = (i: number) => ((i + 0.5) * W) / n;
  // Shared layers sit beside the Guru, alternating from the inside out:
  // left gets the 1st (AI Platform), right the 2nd (Integrations).
  const leftLayers = LAYERS.filter((_, i) => i % 2 === 0);
  const rightLayers = LAYERS.filter((_, i) => i % 2 === 1);

  return (
    <div className="overflow-x-auto pb-2">
      <div className="relative mx-auto w-full min-w-[60rem]">
        {/* AI Guru → specialists */}
        <div className="relative" style={{ height: TOP }}>
          <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox={`0 0 ${W} ${TOP}`} preserveAspectRatio="none">
            {SPECIALISTS.map((a, i) => (
              <path
                key={`base-${a.key}`}
                d={elbow(W / 2, ROOT_H, colX(i), BUS, TOP)}
                stroke="#a855f7"
                strokeOpacity={0.45}
                strokeWidth="1.5"
                strokeDasharray="6 6"
                fill="none"
                vectorEffect="non-scaling-stroke"
              />
            ))}
            {flow && SPECIALISTS.map((a, i) => <Streak key={`flow-${a.key}`} path={elbow(W / 2, ROOT_H, colX(i), BUS, TOP)} delay={i * 0.3} />)}
          </svg>

          <div className="absolute top-0 left-1/2 z-10 -translate-x-1/2" style={{ height: ROOT_H }}>
            <PulseRings />
            <Link
              href={agentHref(ORCHESTRATOR)}
              title={ORCHESTRATOR.tagline}
              className="relative flex h-full items-center gap-2 rounded-xl bg-violet-500 px-4 text-sm font-semibold whitespace-nowrap text-white shadow-sm"
            >
              <AgentIcon name={ORCHESTRATOR.icon} className="size-4" />
              {ORCHESTRATOR.name}
            </Link>
          </div>

          {/* The shared layers: beside the Guru, not under it */}
          <LayerGroup layers={leftLayers} side="left" />
          <LayerGroup layers={rightLayers} side="right" />
        </div>

        {/* Specialists and what each covers */}
        <div className="grid" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
          {SPECIALISTS.map((a, i) => (
            <Column key={a.key} agent={a} index={i} flow={flow} />
          ))}
        </div>
        <SubAgentLegend className="mt-2" />
      </div>
    </div>
  );
}

function LayerGroup({ layers, side }: { layers: Agent[]; side: "left" | "right" }) {
  if (layers.length === 0) return null;
  return (
    <div
      className={cn("absolute top-0 z-10 flex items-center gap-2", side === "left" && "flex-row-reverse")}
      style={{ height: ROOT_H, ...(side === "right" ? { left: "calc(50% + 72px)" } : { right: "calc(50% + 72px)" }) }}
    >
      <span className="h-px w-6 shrink-0 border-t border-dashed border-slate-400" />
      {layers.map((layer) => (
        <Link
          key={layer.key}
          href={agentHref(layer)}
          title={layer.tagline}
          className={cn(
            "flex flex-col rounded-lg border border-dashed bg-background px-2.5 py-1 text-xs shadow-sm hover:border-foreground/40",
            layer.optional ? "border-slate-400/60 opacity-75" : "border-slate-400",
          )}
        >
          <span className="flex items-center gap-1.5 font-medium whitespace-nowrap text-foreground">
            <AgentIcon name={layer.icon} className="size-3.5" />
            {layer.name}
          </span>
          <span className="text-[10px] whitespace-nowrap text-muted-foreground">
            {layer.optional ? "Optional · vendor" : "Shared layer"}
          </span>
        </Link>
      ))}
    </div>
  );
}

function Column({ agent, index, flow }: { agent: Agent; index: number; flow: boolean }) {
  const subs = agent.subdomains;
  const line = "border-violet-400/70";
  const centre = (j: number) => DROP + 8 + j * ROW + DOT / 2;
  const spineEnd = centre(subs.length - 1);

  return (
    <div className="flex flex-col items-center px-1">
      <Link
        href={agentHref(agent)}
        title={agent.tagline}
        className={cn(
          "z-10 flex h-8 items-center gap-1.5 rounded-lg border bg-background px-2.5 text-xs font-medium whitespace-nowrap text-foreground shadow-sm transition-transform hover:-translate-y-0.5",
          agentProposed(agent) ? "border-dashed border-amber-500/70" : "border-violet-500/60",
        )}
      >
        <AgentIcon name={agent.icon} className="size-3.5" />
        {label(agent)}
      </Link>

      <div className="relative w-full" style={{ height: spineEnd + DOT / 2 + 26 }}>
        {/* pill → spine: down from the centre, then left to the spine */}
        <span className={cn("absolute top-0 left-1/2 border-l border-dashed", line)} style={{ height: DROP }} />
        <span className={cn("absolute border-t border-dashed", line)} style={{ top: DROP, left: SPINE, right: "50%" }} />
        <span className={cn("absolute border-l border-dashed", line)} style={{ left: SPINE, top: DROP, height: spineEnd - DROP }} />
        {flow && (
          <motion.span
            className="absolute size-1.5 rounded-full bg-violet-500 shadow-[0_0_6px] shadow-violet-500"
            style={{ left: SPINE - 2.5 }}
            initial={{ top: DROP, opacity: 0 }}
            animate={{ top: [DROP, spineEnd], opacity: [0, 1, 1, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 1.2, ease: "easeInOut", delay: 0.8 + index * 0.3 }}
          />
        )}

        {subs.map((s, j) => {
          const proposed = subProposed(s);
          const sub = isSubAgent(agent, s);
          return (
            <div key={s.key} className="absolute flex items-center" style={{ top: centre(j) - DOT / 2, left: SPINE, right: 0 }}>
              <span className={cn("w-2 shrink-0 border-t border-dashed", line)} />
              <Link href={agentHref(agent)} title={s.summary} className="group flex min-w-0 items-center gap-1.5">
                <span
                  className={cn(
                    "flex shrink-0 items-center justify-center rounded-full border bg-background transition-transform group-hover:-translate-y-0.5",
                    sub
                      ? "border-violet-500 bg-violet-500 text-white shadow-[0_0_0_4px] shadow-violet-500/30"
                      : proposed
                        ? "border-dashed border-amber-500/70 text-amber-700 dark:text-amber-400"
                        : "border-violet-500 text-violet-700 shadow-[0_0_0_3px] shadow-violet-500/15 dark:text-violet-300",
                  )}
                  style={{ width: DOT, height: DOT }}
                >
                  <AgentIcon name={s.icon} className="size-3.5" />
                </span>
                <span className="flex min-w-0 flex-col items-start gap-0.5">
                  <span className={cn("line-clamp-2 text-[11px] leading-tight text-foreground", sub ? "font-semibold" : "font-medium")}>
                    {/* a soft hyphen lets the one long word wrap inside its column */}
                    {s.name.replace("Recommendations", "Recommen\u00ADdations")}
                  </span>
                  {sub && <SubAgentTag />}
                </span>
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SubAgentTag() {
  return (
    <span className="rounded-full bg-violet-500/15 px-1.5 py-px text-[9px] leading-none font-semibold tracking-wide text-violet-700 uppercase dark:text-violet-300">
      Sub-agent
    </span>
  );
}

/** Explains the two kinds of item under a specialist. */
function SubAgentLegend({ className }: { className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-[11px] text-muted-foreground", className)}>
      <span className="flex items-center gap-1.5">
        <span className="size-3.5 rounded-full border border-violet-500 bg-violet-500 shadow-[0_0_0_3px] shadow-violet-500/30" />
        <span>
          <span className="font-medium text-foreground">Sub-agent</span>: runs as its own agent under the specialist
        </span>
      </span>
      <span className="flex items-center gap-1.5">
        <span className="size-3.5 rounded-full border border-violet-500 bg-background" />
        <span>
          <span className="font-medium text-foreground">Part of the specialist</span>: an area it covers, not a separate agent
        </span>
      </span>
    </div>
  );
}

/** (x0, y0) → down to the bus → across → down to (x, y1), with the block's rounded corners. */
function elbow(x0: number, y0: number, x: number, busY: number, y1: number) {
  const dx = x - x0;
  if (Math.abs(dx) < 1) return `M ${x0} ${y0} L ${x} ${y1}`;
  const r = Math.min(20, Math.abs(dx) / 2, (busY - y0) / 2);
  const s = Math.sign(dx);
  return [`M ${x0} ${y0}`, `L ${x0} ${busY - r}`, `Q ${x0} ${busY} ${x0 + s * r} ${busY}`, `L ${x - s * r} ${busY}`, `Q ${x} ${busY} ${x} ${busY + r}`, `L ${x} ${y1}`].join(" ");
}

function Streak({ path, delay }: { path: string; delay: number }) {
  return (
    <motion.path
      d={path}
      stroke="#a855f7"
      strokeWidth={3}
      strokeLinecap="round"
      fill="none"
      vectorEffect="non-scaling-stroke"
      initial={{ pathLength: 0.15, pathOffset: -0.15, opacity: 0 }}
      animate={{ pathOffset: 1.15, opacity: [0, 1, 1, 0] }}
      transition={{ duration: 2, repeat: Infinity, repeatDelay: 0.6, ease: "easeInOut", delay }}
    />
  );
}

function PulseRings() {
  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="absolute border border-violet-300 dark:border-violet-800"
          initial={{ width: "100%", height: "100%", opacity: 0 }}
          animate={{ width: ["100%", "180%"], height: ["100%", "260%"], opacity: [0, 0.6, 0], borderRadius: ["12px", "40px"] }}
          transition={{ duration: 3, repeat: Infinity, delay: i * 1, ease: "linear" }}
        />
      ))}
    </div>
  );
}
