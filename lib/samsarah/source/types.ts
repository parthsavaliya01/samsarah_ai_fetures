// Shared types for every data file. Generic: nothing here is client-specific.

export type Stage = "retrieve" | "compute" | "act"; // Retrieve = get context, Compute = analyze/generate, Act = create/send/trigger
export type Carrier = "service" | "ai"; // deterministic app service vs AI/LLM layer
export type Tier = 1 | 2 | 3 | 4; // 1 Read-only · 2 Personalization write · 3 Booking action (confirmation) · 4 Payment/financial
export type Status = "p1" | "p2" | "p3" | "proposed"; // SOW Phase 1 / 2 / 3 / not in SOW
export type Owner = "ai" | "backend" | "flutter" | "shared";
export type AgentKind = "orchestrator" | "specialist" | "shared-layer";

export interface Capability {
  id: string;
  name: string;
  description: string;
  agentId: string;
  subAreaId: string; // which sub-area of the agent it belongs to
  domainId: string; // matrix row in "domain" mode
  stage: Stage;
  carrier: Carrier;
  tier: Tier;
  status: Status;
  owner: Owner;
  sowRefs: string[];
  example?: { user: string; guru: string };
  dependsOn?: string[];
}

export interface SubArea {
  id: string;
  label: string;
  icon: string; // lucide icon name
  job: string; // one plain-language sentence: what this sub-agent does (shown on the Agents tab)
  proposed?: boolean;
}

export interface Agent {
  id: string;
  name: string;
  icon: string; // lucide icon name
  kind: AgentKind;
  modules: string[];
  subAreas: SubArea[];
  description: string;
  proposed?: boolean;
}

export interface Domain {
  id: string;
  name: string;
  modules: string[];
}

export type CardKind = "recommendation" | "confirmation" | "disclaimer" | "source" | "audio" | "info";

export interface Card {
  kind: CardKind;
  title: string;
  body?: string;
  meta?: string; // e.g. "M16 · Breathwork" or "Sunday, 10:00 AM"
  actions?: string[];
}

export interface Step {
  label: string;
  agentId: string;
  capabilityId?: string;
  stage: Stage;
  carrier: Carrier;
  tier: Tier;
  detail: string;
  durationMs: number;
  sowRefs?: string[];
  requiresConfirmation?: boolean;
  blocked?: string;
  effect?: "badge"; // UI side-effect in the phone mock once this step completes
}

export interface Scenario {
  id: string;
  title: string;
  channel: "text" | "voice" | "mood-log";
  userMessage: string;
  userMessageTranslation?: string;
  badges?: string[]; // e.g. ["Phase 2"]
  status: Status; // the scenario as a whole: highest phase it needs
  steps: Step[];
  finalResponse: string;
  cards?: Card[];
  sowRefs: string[];
}

export interface FeatureRow {
  sowId: string;
  feature: string;
  example: string;
  needs: string; // what Flutter (F) / Backend (B) must send or show
}

export interface FeatureGroup {
  id: string; // "M8-A"
  module: string; // "M8"
  title: string;
  part: string; // section heading in doc 3
  rows: FeatureRow[];
}

export interface Gap {
  n: number;
  issue: string;
  sowRefs: string[];
  question: string;
  impact: "blocks-p1" | "changes-sprint" | "can-wait";
}

// ---- Taxonomy (generic labels used by every client demo) ----

export const STAGES: { id: Stage; label: string; subtitle: string }[] = [
  { id: "retrieve", label: "Retrieve", subtitle: "Get context: profile, history, sources" },
  { id: "compute", label: "Compute", subtitle: "Analyze, decide or generate" },
  { id: "act", label: "Act", subtitle: "Create, send, save or trigger" },
];

export const TIERS: { id: Tier; label: string; short: string }[] = [
  { id: 1, label: "Read-only / informational", short: "Read-only" },
  { id: 2, label: "Personalization write", short: "Personal write" },
  { id: 3, label: "Booking action (confirmation required)", short: "Booking" },
  { id: 4, label: "Payment / financial", short: "Payment" },
];

export const STATUSES: { id: Status; label: string; short: string }[] = [
  { id: "p1", label: "Phase 1 — MVP", short: "P1" },
  { id: "p2", label: "Phase 2 — Enhanced", short: "P2" },
  { id: "p3", label: "Phase 3 — Advanced", short: "P3" },
  { id: "proposed", label: "Proposed — not in current SOW", short: "Proposed" },
];

export const CARRIERS: { id: Carrier; label: string; subtitle: string }[] = [
  { id: "service", label: "Service", subtitle: "Deterministic app service" },
  { id: "ai", label: "AI / LLM", subtitle: "Model understands, generates, retrieves or speaks" },
];

export const OWNERS: { id: Owner; label: string }[] = [
  { id: "ai", label: "AI team" },
  { id: "backend", label: "Backend (Node)" },
  { id: "flutter", label: "Flutter" },
  { id: "shared", label: "Shared" },
];

/** "M8.37" → "M8", "M22-P1" → "M22", "M5.NEW.1" → "M5" */
export const moduleOf = (ref: string): string => ref.match(/^M\d+/)?.[0] ?? ref;
