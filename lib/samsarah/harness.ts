// The AI Guru's agent harness — the 8 parts around the model, as data.
//
// "An agent harness is the runtime software infrastructure and control layer that wraps around an
// AI model to turn it into a reliable, autonomous agent." (Google Cloud, "What is an agent
// harness?", 2026). Ported from the old demo's Harness overview (sacred_souls_ai_features,
// src/data/harness/parts.ts): the same parts, wording, examples and capability IDs. Each ID must
// exist in the capability map (checked at load); proposed ones are hidden with the rest of the map.

import { AGENTS, ALL_SOURCE_CAPABILITIES, capabilitiesOf, agentCapabilities, type Agent, type Capability } from "@/lib/samsarah/capabilities";

export type HarnessPart = "loop" | "tools" | "state" | "context" | "guardrails" | "approval" | "recovery" | "observe";

export interface HarnessPartInfo {
  key: HarnessPart | "model";
  label: string;
  /** What this part does, in one line. */
  does: string;
  /** Where it shows up in Samsarah. */
  example: string;
  capabilityIds: string[];
  /** Shown at the top of the part's dialog. */
  note?: string;
  /** A page that explains this part in depth, linked under its card. */
  more?: { label: string; href: string };
}

export const HARNESS_PARTS: (HarnessPartInfo & { key: HarnessPart })[] = [
  {
    key: "loop",
    label: "The loop",
    does: "Routes the request to the right agent, calls the model and the tools it asks for, and stops when the answer is ready.",
    example: "“What's my horoscope this week?” → Astrology agent → astrology engine → the model writes the reading → one reply.",
    capabilityIds: ["GUR-C1", "PLT-C1", "GUR-C3", "GUR-C7", "GUR-A1"],
  },
  {
    key: "tools",
    label: "Tools",
    does: "One typed way to call app services, so the model's request becomes a real lookup or event, never a guess.",
    example: "Planet positions come from a deterministic astrology engine, not the LLM. Speech and the badge event are tools too.",
    capabilityIds: ["AST-R2", "AST-C1", "AST-C5", "INT-C3", "INT-C5", "INT-C4", "GUR-A4", "WEL-A3", "INT-A1"],
  },
  {
    key: "state",
    label: "State & memory",
    does: "Remembers the chat and the user's history, and forgets it on schedule or on request.",
    example: "“Tell me about Hanuman.” → “What is his famous prayer?” The Guru knows “his” = Hanuman. “Full Wipe Out” deletes it all.",
    capabilityIds: ["GUR-R6", "GUR-A5", "GUR-C10", "GUR-A6", "WEL-R2", "GUR-C9", "PLT-A6", "PLT-A7"],
  },
  {
    key: "context",
    label: "Context",
    does: "Decides what the model sees on each turn: profile, language, persona prompt and approved sources, within a token budget.",
    example: "A Gita answer quotes the retrieved verse (Bhagavad Gita 2.47) from the curated library, never a guess.",
    capabilityIds: [
      "GUR-R1", "GUR-C2", "GUR-R4", "GUR-R5", "GUR-C5", "GUR-C6", "PLT-R1", "PLT-R2", "PLT-C5",
      "SCR-R1", "SCR-R2", "PLT-C6", "PLT-C7", "PLT-A1", "PLT-A2", "PLT-A4",
    ],
  },
  {
    key: "guardrails",
    label: "Guardrails",
    does: "Checks every request before the model and every answer after it: identity, consent, risk, injection, grounding and safe output.",
    example: "“Should I stop my BP medicine?” → classed medical → disclaimer and a nudge to a doctor, never dosage advice.",
    capabilityIds: ["GUR-R2", "GUR-R3", "GUR-A8", "GUR-C11", "GUR-C12", "GUR-C13", "GUR-C14", "WEL-C3", "PLT-A5"],
    more: {
      label: "How guardrails and the Scripture agent answer with care →",
      href: "/samsarah/capability-map/scripture-guardrails",
    },
  },
  {
    key: "approval",
    label: "Human approval",
    does: "Pauses for the user's yes before anything that books (Tier 3) and hands payments (Tier 4) to the app's checkout.",
    example: "A Tier 3 booking shows one confirmation card; nothing is booked until the user taps Confirm. The LLM never touches money.",
    capabilityIds: ["PUJ-A5", "PUJ-A1", "PUJ-A2"],
    note: "In the current SOW the AI Guru only reads and suggests (Tiers 1–2), so this part is mostly a promise: the gate is built in, ready for when chat can book. Booking from chat is a proposed idea.",
  },
  {
    key: "recovery",
    label: "Recovery",
    does: "Handles failures: retries, a backup model, a configured fallback reply, a kill switch and rollback, so the user is never left stuck.",
    example: "The main model times out → the backup model answers. No verse found → “I don't have guidance on that in my sources.”",
    capabilityIds: ["PLT-C2", "SCR-C2"],
  },
  {
    key: "observe",
    label: "Observability & evals",
    does: "Records every step with its time and cost, keeps an audit trail, and tests answers before each release.",
    example: "Every answer has a trace. A new prompt ships only after it scores at least as well on the evaluation set.",
    capabilityIds: ["PLT-R3", "PLT-C8", "PLT-C9", "PLT-C10", "GUR-A7", "GUR-A9"],
  },
];

/** The centre of the grid: the model itself. */
export const MODEL_PART: HarnessPartInfo = {
  key: "model",
  label: "The model",
  does: "Reasons and writes. Reached only through the model gateway, which picks the model per task and streams the first words.",
  example: "SOW: OpenAI / Azure OpenAI. The client now asks for AWS Bedrock; written approval is needed first (open question #3).",
  capabilityIds: ["INT-R1", "INT-C1", "INT-C2", "PLT-C3", "GUR-A2", "GUR-A3", "PLT-C4"],
};

export const HARNESS_LABEL: Record<HarnessPart | "model", string> = Object.fromEntries(
  [...HARNESS_PARTS, MODEL_PART].map((p) => [p.key, p.label]),
) as Record<HarnessPart | "model", string>;

// ── When does the AI Guru need the full harness? ───────────────────────────

export interface NeedExample {
  kind: "light" | "full";
  title: string;
  message: string;
  summary: string;
  steps: { part: HarnessPart | "model"; text: string }[];
}

export const NEED_EXAMPLES: NeedExample[] = [
  {
    kind: "light",
    title: "A plain question: a thin slice of the harness",
    message: "What does Krishna say about work without attachment?",
    summary:
      "General knowledge from approved texts. Nothing about the user is changed, no tool acts, nothing waits for a yes. The checks still run: every AI Guru message passes the guardrails.",
    steps: [
      { part: "guardrails", text: "Token, consent and risk check before the model" },
      { part: "context", text: "Retrieve the top verses from the approved library" },
      { part: "model", text: "Answer only from those verses and cite them" },
      { part: "guardrails", text: "Grounding and safety check on the answer" },
      { part: "observe", text: "Trace and cost recorded" },
    ],
  },
  {
    kind: "full",
    title: "The Guru acts on the user's data: the full harness",
    message: "Mood: Sad · Note: “exam tension”",
    summary:
      "A mood log becomes a recommendation card and a badge. That needs the user's history, a typed tool call, output rules and a fallback.",
    steps: [
      { part: "guardrails", text: "Consent and AI-recommendation toggle checked; note is not a crisis" },
      { part: "state", text: "Three low days this week, from mood history" },
      { part: "context", text: "Profile goal “manage stress” and the allowed-screens map" },
      { part: "loop", text: "Mood event routed to the Wellness agent" },
      { part: "tools", text: "recommend_card(mood, note) → card JSON from the model" },
      { part: "guardrails", text: "Card must be valid and point to an allowed module (M16 Breathwork)" },
      { part: "recovery", text: "Invalid card → regenerate once, else send the message without it" },
      { part: "tools", text: "“recommendation_ready” event → Node sets the badge" },
      { part: "observe", text: "Trace, cost and the user's thumbs up / down" },
    ],
  },
];

// ── We don't build the harness from scratch ────────────────────────────────

export interface StackOption {
  area: string;
  choice: string;
  source: string;
  state: "in-sow" | "template" | "open" | "to-choose";
  gap?: number;
}

export const STACK_OPTIONS: StackOption[] = [
  {
    area: "Agent loop & memory",
    choice: "FastAPI + LangGraph, our existing RAG template. Chat memory in a LangGraph checkpointer on PostgreSQL.",
    source: "Scope Guide · architecture, capability 2",
    state: "template",
  },
  {
    area: "Models",
    choice: "OpenAI GPT / Azure OpenAI in the SOW. The client now asks for AWS Bedrock.",
    source: "SOW third-party table · M8.NOTE",
    state: "open",
    gap: 3,
  },
  {
    area: "Knowledge (RAG)",
    choice:
      "Vector database, embedding pipeline and ingestion tooling are in scope; the product is not named. LLM and vector DB fees are billed to the client.",
    source: "SOW M22 core components",
    state: "to-choose",
  },
  {
    area: "Speech (Phase 2)",
    choice: "Google Cloud speech in the SOW; AWS Transcribe / Polly if the stack stays on AWS.",
    source: "SOW third-party table · Scope Guide",
    state: "open",
    gap: 4,
  },
  {
    area: "Hosting & data",
    choice: "AWS EC2 with auto scaling, RDS PostgreSQL, S3 and CloudFront. The Node API calls the AI service.",
    source: "SOW server deployment",
    state: "in-sow",
  },
];

// ── Lookups ────────────────────────────────────────────────────────────────

const INDEX = new Map<string, { capability: Capability; agent: Agent }>();
for (const a of AGENTS) for (const c of capabilitiesOf(agentCapabilities(a))) INDEX.set(c.id, { capability: c, agent: a });

/** A part's visible capabilities with the agent that owns each, in the order listed (proposed ones hidden). */
export function partCapabilities(p: HarnessPartInfo) {
  return p.capabilityIds.flatMap((id) => INDEX.get(id) ?? []);
}

// ── Checks (run at load; a failure breaks the build) ────────────────────────
{
  const known = new Set(ALL_SOURCE_CAPABILITIES.map((c) => c.id));
  for (const p of [...HARNESS_PARTS, MODEL_PART])
    for (const id of p.capabilityIds) if (!known.has(id)) throw new Error(`harness: part "${p.key}" cites unknown capability ${id}`);
}
