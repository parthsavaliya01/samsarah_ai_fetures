// Samsarah AI capability map — adapter over the old demo's data.
//
// The data lives in ./source, copied unchanged from the interactive demo (sacred_souls_ai_features,
// src/data), so both apps show the same agents, sub-areas and capabilities, with the same SOW refs,
// phases, owners, carriers and tiers. Sources behind that data: Samsarah FINAL SOW (M1–M22), the
// AI/ML Engineer Scope Guide (ownership, carrier) and the AI Guru Feature List (examples).
//
// This file only reshapes it for the showcase: AI Guru (orchestrator) → specialists → sub-domains ×
// Retrieve / Compute / Act, with the shared layers (AI Platform, Integrations) underneath.
//
// Like the old demo with "Show proposed" off (its client-demo default), everything marked
// "proposed" (not in the current SOW) is hidden: Numerology, Panchang, Muhurat, Dreams, Pilgrimage,
// Community and booking from chat. Set SHOW_PROPOSED to true to show them, marked "Proposed".

import { agents as SOURCE_AGENTS } from "./source/agents";
import { capabilities as SOURCE_CAPABILITIES } from "./source/capabilities";
import { featureGroups, notMine } from "./source/features";

export { notMine };
import type { Owner, Status } from "./source/types";

export const SHOW_PROPOSED = false;

export type CapabilityGroup = "retrieve" | "compute" | "act";
export type CapabilityType = "service" | "ai";
export type CapabilityTier = 1 | 2 | 3 | 4;
export type Phase = 1 | 2 | 3;
export type AgentKind = "orchestrator" | "specialist" | "layer";
/** A lucide icon name, as the source data gives it (mapped in components/samsarah/agent-icon.tsx). */
export type AgentIcon = string;
export type { Owner, Status };

export interface Capability {
  id: string;
  name: string;
  description: string;
  type: CapabilityType;
  tier: CapabilityTier;
  status: Status;
  /** Who builds it: the AI team, Backend (Node), Flutter, or Shared (AI supplies the API). */
  owner: Owner;
  /** SOW refs, e.g. ["M8.37", "M22-P1"]. Empty only for proposed items. */
  sow: string[];
  /** The primary BRD module (from the first ref), or "Proposed". */
  module: string;
  /** Every BRD module the refs touch. */
  modules: string[];
  /** SOW phase (1–3); undefined for proposed items. */
  phase?: Phase;
  example?: { user: string; guru: string };
  dependsOn?: string[];
}

export interface SubDomain {
  key: string;
  name: string;
  icon: AgentIcon;
  summary: string;
  capabilities: Record<CapabilityGroup, Capability[]>;
}

export interface Agent {
  key: string;
  kind: AgentKind;
  name: string;
  icon: AgentIcon;
  tagline: string;
  /** The modules the agent covers, as the source data lists them. */
  sourceModules: string[];
  subdomains: SubDomain[];
  /** Layers only: an optional, vendor-backed layer. None in the source data. */
  optional?: boolean;
  usedBy?: string[];
}

export const CAPABILITY_GROUPS: CapabilityGroup[] = ["retrieve", "compute", "act"];

export const GROUP_INFO: Record<CapabilityGroup, { label: string; blurb: string }> = {
  retrieve: { label: "Retrieve", blurb: "Obtain context or information" },
  compute: { label: "Compute", blurb: "Analyze, interpret, decide, generate" },
  act: { label: "Act", blurb: "Create, modify, send, trigger" },
};

export const TIER_LABEL: Record<CapabilityTier, string> = {
  1: "Read-only / informational",
  2: "Personalization write",
  3: "Booking action — confirmation required",
  4: "Payment / financial",
};

export const TYPE_LABEL: Record<CapabilityType, string> = {
  service: "Deterministic app service",
  ai: "AI / LLM layer",
};

export const OWNER_LABEL: Record<Owner, string> = {
  ai: "AI team",
  backend: "Backend (Node)",
  flutter: "Flutter",
  shared: "Shared",
};

export const PROPOSED_MODULE = "Proposed";

const PHASE: Record<Status, Phase | undefined> = { p1: 1, p2: 2, p3: 3, proposed: undefined };
const moduleOfRef = (ref: string) => ref.match(/^M\d+/)?.[0] ?? ref;

function toCapability(c: (typeof SOURCE_CAPABILITIES)[number]): Capability {
  const modules = c.status === "proposed" ? [] : [...new Set(c.sowRefs.map(moduleOfRef))];
  return {
    id: c.id,
    name: c.name,
    description: c.description,
    type: c.carrier,
    tier: c.tier,
    status: c.status,
    owner: c.owner,
    sow: c.sowRefs,
    module: modules[0] ?? PROPOSED_MODULE,
    modules,
    phase: PHASE[c.status],
    ...(c.example ? { example: c.example } : {}),
    ...(c.dependsOn ? { dependsOn: c.dependsOn } : {}),
  };
}

const visible = (status: Status | undefined, proposed?: boolean) => SHOW_PROPOSED || (!proposed && status !== "proposed");

/** Every capability in the source data, proposed ones included (for reference checks). */
export const ALL_SOURCE_CAPABILITIES: Capability[] = SOURCE_CAPABILITIES.map(toCapability);

// Team order, as the old demo draws it: the Guru, the shared layers, then the specialists.
export const AGENTS: Agent[] = SOURCE_AGENTS.filter((a) => visible(undefined, a.proposed)).map((a) => ({
  key: a.id,
  kind: a.kind === "shared-layer" ? "layer" : a.kind,
  name: a.name,
  icon: a.icon,
  tagline: a.description,
  sourceModules: a.modules,
  subdomains: a.subAreas
    .filter((s) => visible(undefined, s.proposed))
    .map((s) => {
      const rows = SOURCE_CAPABILITIES.filter((c) => c.agentId === a.id && c.subAreaId === s.id && visible(c.status));
      const stage = (g: CapabilityGroup) => rows.filter((c) => c.stage === g).map(toCapability);
      return {
        key: s.id,
        name: s.label,
        icon: s.icon,
        summary: s.job,
        capabilities: { retrieve: stage("retrieve"), compute: stage("compute"), act: stage("act") },
      };
    })
    .filter((s) => CAPABILITY_GROUPS.some((g) => s.capabilities[g].length > 0)),
}));

// ── Derived helpers ─────────────────────────────────────────────────────────

export function capabilitiesOf(caps: Record<CapabilityGroup, Capability[]>): Capability[] {
  return CAPABILITY_GROUPS.flatMap((g) => caps[g]);
}

/** Every capability an agent owns, across its sub-domains. */
export function agentCapabilities(a: Agent): Record<CapabilityGroup, Capability[]> {
  return {
    retrieve: a.subdomains.flatMap((s) => s.capabilities.retrieve),
    compute: a.subdomains.flatMap((s) => s.capabilities.compute),
    act: a.subdomains.flatMap((s) => s.capabilities.act),
  };
}

/** The BRD modules a set of capabilities touches, through their SOW refs, in M-number order. */
export function modulesOf(caps: Capability[]): string[] {
  return [...new Set(caps.flatMap((c) => c.modules))].sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)));
}

export const ORCHESTRATOR = AGENTS.find((a) => a.kind === "orchestrator")!;
export const SPECIALISTS = AGENTS.filter((a) => a.kind === "specialist");
export const LAYERS = AGENTS.filter((a) => a.kind === "layer");
/** Core architecture every agent runs on (AI Platform, Integrations). */
export const CORE_LAYERS = LAYERS.filter((a) => !a.optional);
/** Optional, vendor-backed layers. None in the source data. */
export const OPTIONAL_LAYERS = LAYERS.filter((a) => a.optional);

/** The agents a layer serves: every agent for a core layer, only its listed users for an optional one. */
export function layerUsers(layer: Agent): Agent[] {
  const all = AGENTS.filter((a) => a.kind !== "layer");
  return layer.optional ? all.filter((a) => layer.usedBy?.includes(a.key)) : all;
}

/** The layers an agent runs on: every core layer, plus the optional ones that list it. */
export function layersOf(agent: Agent): Agent[] {
  return LAYERS.filter((l) => !l.optional || l.usedBy?.includes(agent.key));
}

export const ALL_CAPABILITIES = AGENTS.flatMap((a) => a.subdomains.flatMap((s) => capabilitiesOf(s.capabilities)));
export const TOTAL_CAPABILITIES = ALL_CAPABILITIES.length;
export const AI_CAPABILITY_COUNT = ALL_CAPABILITIES.filter((c) => c.type === "ai").length;
export const SCOPE_MODULES = modulesOf(ALL_CAPABILITIES);

// ── The AI feature list (doc 3), with the capabilities that deliver each feature ──

export interface FeatureRowWithCapabilities {
  sowId: string;
  feature: string;
  example: string;
  needs: string;
  capabilities: { capability: Capability; agent: Agent }[];
}

const OWNER_OF = new Map<string, Agent>();
for (const a of AGENTS) for (const c of capabilitiesOf(agentCapabilities(a))) OWNER_OF.set(c.id, a);


export const FEATURE_GROUPS = featureGroups.map((g) => ({
  ...g,
  rows: g.rows.map(
    (r): FeatureRowWithCapabilities => ({
      ...r,
      capabilities: ALL_CAPABILITIES.filter((c) => r.sowId.split(/,\s*/).some((id) => c.sow.includes(id.trim()))).map((c) => ({
        capability: c,
        agent: OWNER_OF.get(c.id)!,
      })),
    }),
  ),
}));

// ── Checks (run at load; a failure breaks the build) ────────────────────────
{
  const REF = /^(M\d+\.(\d+|NEW\.\d+|NOTE)|M22-(Core|P1|P2|P3|OOS))$/;
  const seen = new Set<string>();
  for (const c of ALL_SOURCE_CAPABILITIES) {
    if (seen.has(c.id)) throw new Error(`capabilities: duplicate capability id ${c.id}`);
    seen.add(c.id);
    if (c.status !== "proposed" && c.sow.length === 0) throw new Error(`capabilities: ${c.id} has no SOW ref and is not proposed`);
    for (const r of c.sow) if (!REF.test(r)) throw new Error(`capabilities: ${c.id} has a bad SOW ref "${r}"`);
  }
  const shown = new Set(ALL_CAPABILITIES.map((c) => c.id));
  const placed = SOURCE_CAPABILITIES.filter((c) => visible(c.status)).filter((c) => !shown.has(c.id));
  if (placed.length) throw new Error(`capabilities: SOW capabilities not shown under any agent: ${placed.map((c) => c.id).join(", ")}`);
  // Every AI feature in the Feature List (doc 3) is delivered by at least one capability on the map.
  const uncovered = FEATURE_GROUPS.flatMap((g) => g.rows).filter((r) => r.capabilities.length === 0);
  if (uncovered.length) throw new Error(`capabilities: AI features with no capability: ${uncovered.map((r) => `${r.sowId} ${r.feature}`).join("; ")}`);
}
