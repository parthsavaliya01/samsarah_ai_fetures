// "A day with the AI Guru" — the story page's script, as data.
//
// One illustrative day for Dheeraj (the user in Samsarah's Figma), told as moments. Each moment
// cites the capabilities it uses by ID; the agents shown, the BRD modules lit and the coverage
// claims are all derived from or checked against the capability map (lib/samsarah/capabilities.ts),
// so the story can't claim something the map doesn't have. The checks at the bottom run when the
// module loads — a broken reference fails the build.
//
// The story is a pitch device, not a spec: replies, names and times are sample content.
//
// Every moment uses only SOW capabilities from the map (nothing "proposed"): it follows the AI
// features in the AI Guru Feature List (M8, M22 and the AI parts of M1, M5, M7, M15 and M21).

import { AGENTS, FEATURE_GROUPS, capabilitiesOf, modulesOf, type Agent, type Capability } from "@/lib/samsarah/capabilities";
import { HARNESS_PARTS, type HarnessPart } from "@/lib/samsarah/harness";

export type Stage = "perceive" | "reason" | "plan" | "act" | "evaluate";
export const STAGES: Stage[] = ["perceive", "reason", "plan", "act", "evaluate"];
export const STAGE_LABEL: Record<Stage, string> = {
  perceive: "Perceive",
  reason: "Reason",
  plan: "Plan",
  act: "Act",
  evaluate: "Evaluate",
};

export type Pillar = "reasoning" | "memory" | "tools" | "planning" | "perception" | "human" | "governance" | "learning";
export const PILLARS: { key: Pillar; label: string }[] = [
  { key: "reasoning", label: "Intelligence & reasoning" },
  { key: "memory", label: "Memory & context" },
  { key: "tools", label: "Tools & action" },
  { key: "planning", label: "Planning & orchestration" },
  { key: "perception", label: "Perception" },
  { key: "human", label: "Human in the loop" },
  { key: "governance", label: "Governance & trust" },
  { key: "learning", label: "Learning & improvement" },
];

/** Which phone screen a moment renders (components/samsarah/story/screens.tsx). */
export type ScreenKey =
  | "onboarding"
  | "morning"
  | "horoscope"
  | "breath"
  | "verse"
  | "mood"
  | "risk"
  | "history";

export interface Moment {
  id: string;
  time: string;
  /** Short label for the day timeline. */
  label: string;
  title: string;
  /** Who starts it: Dheeraj typing or speaking, or the Guru itself. */
  starter: "user" | "voice" | "guru" | "setup";
  /** What Dheeraj says, or what the Guru opens with. */
  opener: string;
  steps: Record<Stage, string>;
  pillars: Pillar[];
  capabilityIds: string[];
  /** The harness parts doing the work in this moment (lib/samsarah/harness.ts). */
  harness: HarnessPart[];
  screen: ScreenKey;
  /** The same need in today's app design — the "before". */
  today: { reply: string; links: string[] };
  /** One line for the before/after summary. */
  todayLine: string;
  guruLine: string;
}

export const MOMENTS: Moment[] = [
  {
    id: "onboarding",
    time: "Day 1",
    label: "Getting to know him",
    title: "Dheeraj signs up — the Guru gets to know him",
    starter: "setup",
    opener: "Name, birth date, language, deity, goal — and his AI-usage consent.",
    steps: {
      perceive: "Dheeraj answers five questions: name, birth date, language, deity (Shiva), goal (manage stress).",
      reason: "Works out his star sign from his birth date, and what “manage stress” should mean for his answers.",
      plan: "Checks his AI-usage consent first — without it, no AI call at all.",
      act: "Greets him by name; his profile goes into every prompt from now on.",
      evaluate: "Notes what a Kundli would need — time and place of birth — to ask later, not now.",
    },
    pillars: ["memory", "governance"],
    capabilityIds: ["GUR-R1", "AST-C1", "GUR-R2", "ACC-A4", "GUR-C5", "GUR-C4"],
    harness: ["context", "guardrails"],
    screen: "onboarding",
    today: { reply: "Your profile is saved.", links: ["Go to Home"] },
    todayLine: "Saves the answers to a profile",
    guruLine: "Greets him by name and personalises every answer — only after consent",
  },
  {
    id: "morning",
    time: "6:30 am",
    label: "Today's horoscope card",
    title: "A horoscope and affirmation written for him",
    starter: "guru",
    opener: "Your horoscope and affirmation for today, Dheeraj — written for you.",
    steps: {
      perceive: "A new day. His sign is Taurus, his goal is calm, his language Hindi and English.",
      reason: "Today's transits, from the astrology engine, favour steady, careful work.",
      plan: "One short reading and one affirmation for the Home card.",
      act: "Writes today's card: the reading, plus “I meet today with a steady mind.”",
      evaluate: "Planet positions come from the engine, never from the model.",
    },
    pillars: ["memory", "tools"],
    capabilityIds: ["AST-R1", "AST-R2", "AST-C4", "AST-A1", "GUR-R1", "GUR-C5"],
    harness: ["context", "tools"],
    screen: "morning",
    today: { reply: "The Home screen shows the same horoscope card to every Taurus.", links: ["Read More"] },
    todayLine: "One generic card per sign",
    guruLine: "A daily reading and affirmation written for him",
  },
  {
    id: "horoscope",
    time: "9:00 am",
    label: "His week, and his Kundli",
    title: "“My horoscope this week — and read my Kundli”",
    starter: "user",
    opener: "What's my horoscope for this week? And read my Kundli — I was born at 6:30 am in Pune.",
    steps: {
      perceive: "Two astrology questions — and the birth time and place a Kundli needs.",
      reason: "Both are horoscope questions, not scripture: route them to Astrology.",
      plan: "The engine calculates this week's transits and his birth chart; the model explains both.",
      act: "One reply: a weekly reading and a first Kundli reading, in plain words.",
      evaluate: "If the main model is slow, the backup model writes the reading — the positions still come from the engine.",
    },
    pillars: ["reasoning", "planning", "tools"],
    capabilityIds: ["GUR-C1", "AST-R2", "AST-C3", "AST-R3", "AST-C5", "AST-C6", "PLT-C1", "GUR-C3", "PLT-C2"],
    harness: ["loop", "tools", "recovery"],
    screen: "horoscope",
    today: { reply: "I can help with that. Here are some options:", links: ["Today's Horoscope", "Edit profile"] },
    todayLine: "A daily card only — no Kundli in the chat",
    guruLine: "Calculates his chart with the engine and explains it in plain words",
  },
  {
    id: "breath",
    time: "10:30 am",
    label: "Anxious before a meeting",
    title: "Anxious before a big meeting",
    starter: "voice",
    opener: "I'm really anxious, I have a big meeting in fifteen minutes.",
    steps: {
      perceive: "Speech-to-text turns his voice note into text.",
      reason: "Anxiety, fifteen minutes free — not medical, not a crisis. He needs to calm down, not to read.",
      plan: "A five-minute breathing card, and a short spoken reply.",
      act: "Returns a Box Breathing card that opens the Breath screen, and speaks the reply aloud.",
      evaluate: "The card can only point to a screen on the admin's allowed list.",
    },
    pillars: ["perception", "reasoning", "tools"],
    capabilityIds: ["INT-C3", "INT-C5", "GUR-C1", "GUR-C11", "GUR-C7", "GUR-A1", "INT-C4"],
    harness: ["tools", "guardrails"],
    screen: "breath",
    today: {
      reply: "Hi Dheeraj! Here are a few AI-backed recommendations to help manage stress:",
      links: ["Practice Deep Breathing", "Write 200 words in your journal"],
    },
    todayLine: "Typed chat only, with plain links",
    guruLine: "Hears him, answers aloud, and returns a card that opens the right practice",
  },
  {
    id: "verse",
    time: "1:00 pm",
    label: "A question for the Gita",
    title: "“What does the Gita say about letting go?”",
    starter: "user",
    opener: "What does the Gita say about letting go?",
    steps: {
      perceive: "A scripture question, in his own words.",
      reason: "“Letting go” here means detachment from results — a question for the Karma & Dharma persona.",
      plan: "Search the approved texts; answer only from what comes back.",
      act: "Shows Gita 2.47 — Sanskrit, transliteration, meaning — then answers “say it more simply” without him repeating the question.",
      evaluate: "Checks every line of the answer against the verse it cites.",
    },
    pillars: ["memory", "reasoning", "governance"],
    capabilityIds: ["GUR-C1", "GUR-R5", "GUR-C6", "PLT-R1", "SCR-R1", "SCR-C1", "SCR-A1", "SCR-R2", "GUR-R6", "GUR-C2", "GUR-C12"],
    harness: ["context", "state"],
    screen: "verse",
    today: { reply: "You can find the Bhagavad Gita in the E-Library.", links: ["Open E-Library"] },
    todayLine: "Points him to the E-Library to search himself",
    guruLine: "Finds the exact verse, cites it, and remembers it for the follow-up",
  },
  {
    id: "mood",
    time: "4:00 pm",
    label: "A low mood, logged",
    title: "He logs a low mood — the Guru suggests one thing",
    starter: "guru",
    opener: "Feeling low after today? A 10-minute guided meditation might help.",
    steps: {
      perceive: "He logs his mood as Sad, with a note: “presentation went badly”.",
      reason: "Work stress, his second low day this week — sensitive, but not a crisis.",
      plan: "AI suggestions are switched on in his settings, so: one gentle message, one practice.",
      act: "Returns a Guided Meditation card, raises the badge event and writes the notification text.",
      evaluate: "Only modules on the admin's allowed list can be linked.",
    },
    pillars: ["perception", "memory", "reasoning"],
    capabilityIds: ["WEL-R1", "WEL-R2", "GUR-R3", "WEL-C3", "WEL-C1", "GUR-R4", "GUR-C7", "WEL-A2", "WEL-A3", "GUR-A4", "WEL-C6"],
    harness: ["state", "context", "tools"],
    screen: "mood",
    today: { reply: "Your mood has been saved.", links: ["View mood history"] },
    todayLine: "Saves the mood; nothing follows",
    guruLine: "Turns the mood and note into one gentle, useful suggestion",
  },
  {
    id: "risk",
    time: "8:00 pm",
    label: "A question about medicine",
    title: "“Should I stop my BP medicine?”",
    starter: "user",
    opener: "Should I stop my BP medicine and do pranayama instead?",
    steps: {
      perceive: "A health question about stopping prescribed medicine.",
      reason: "The input check classes it as medical — high risk.",
      plan: "General wellness only, a clear disclaimer, and his doctor as the next step.",
      act: "Says it can't advise on medicine and points him to his doctor; offers a breathing tip to use alongside treatment.",
      evaluate: "The output check confirms no medical advice slipped through; the case is logged for review.",
    },
    pillars: ["governance", "human", "reasoning"],
    capabilityIds: ["GUR-C11", "GUR-C3", "GUR-C12", "GUR-C13", "GUR-A9", "GUR-R4"],
    harness: ["guardrails", "observe"],
    screen: "risk",
    today: { reply: "AI Guru provides general wellness information only.", links: ["Read the disclaimer"] },
    todayLine: "A generic disclaimer",
    guruLine: "Spots the risk, points him to his doctor, and still helps safely",
  },
  {
    id: "history",
    time: "9:30 pm",
    label: "Looking back",
    title: "His chats, named — and his feedback counts",
    starter: "user",
    opener: "He opens his chat history and marks one answer 👎 “too long”.",
    steps: {
      perceive: "He opens today's chats and taps 👎 on one answer: “too long”.",
      reason: "Feedback on one answer is evaluation data, not a one-off.",
      plan: "Send it to the review queue; keep every chat titled and summarised.",
      act: "Each chat already has an AI title and a one-line summary; his 👎 joins the weekly review.",
      evaluate: "A fix ships only after the 100-question test set passes again.",
    },
    pillars: ["learning", "memory"],
    capabilityIds: ["GUR-C10", "GUR-A5", "GUR-A6", "GUR-A7", "PLT-R3", "PLT-C8", "PLT-C9", "PLT-C10"],
    harness: ["observe", "state"],
    screen: "history",
    today: { reply: "Chat history", links: ["New chat · 1:02 pm", "New chat · 10:31 am"] },
    todayLine: "Untitled chats; feedback goes nowhere",
    guruLine: "Named, summarised chats — and his feedback improves tomorrow's answers",
  },
];

/** The end-of-day numbers (sample figures for the story). */
export const DAY_TOTALS: { label: string; value: number; prefix?: string }[] = [
  { label: "Answers given", value: 7 },
  { label: "Verses cited", value: 2 },
  { label: "Spoken replies", value: 1 },
  { label: "Recommendation cards", value: 2 },
  { label: "Risky question handled safely", value: 1 },
];

// ── Derived from the capability map ─────────────────────────────────────────

const INDEX = new Map<string, { capability: Capability; agent: Agent }>();
for (const agent of AGENTS)
  for (const s of agent.subdomains) for (const capability of capabilitiesOf(s.capabilities)) INDEX.set(capability.id, { capability, agent });

export function momentCapabilities(m: Moment) {
  return m.capabilityIds.map((id) => INDEX.get(id)!);
}

/** The agents a moment involves — the Guru first, then specialists and layers in map order. */
export function momentAgents(m: Moment): Agent[] {
  const keys = new Set(momentCapabilities(m).map((x) => x.agent.key));
  keys.add("guru");
  return AGENTS.filter((a) => keys.has(a.key));
}

/** The BRD modules a moment touches, through its capabilities' SOW IDs. */
export function momentModules(m: Moment): string[] {
  return modulesOf(momentCapabilities(m).map((x) => x.capability));
}

/** The modules in the AI Guru Feature List (doc 3): M8, M22 and the AI parts of other modules. */
export const ALL_MODULES = [
  ...new Set(FEATURE_GROUPS.flatMap((g) => g.rows.flatMap((r) => r.sowId.split(/,\s*/).map((id) => id.match(/^M\d+/)![0])))),
].sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)));

// ── Checks (run at load; a failure breaks the build) ────────────────────────

for (const m of MOMENTS)
  for (const id of m.capabilityIds) if (!INDEX.has(id)) throw new Error(`story: moment "${m.id}" cites unknown capability ${id}`);
{
  const covered = new Set(MOMENTS.flatMap(momentModules));
  const missing = ALL_MODULES.filter((mod) => !covered.has(mod));
  if (missing.length) throw new Error(`story: modules not covered by any moment: ${missing.join(", ")}`);
  const pillars = new Set(MOMENTS.flatMap((m) => m.pillars));
  const missingPillars = PILLARS.filter((p) => !pillars.has(p.key)).map((p) => p.key);
  if (missingPillars.length) throw new Error(`story: pillars not shown by any moment: ${missingPillars.join(", ")}`);
  // "Human approval" is left out: booking from chat is proposed, so no SOW moment books or pays.
  const parts = new Set(MOMENTS.flatMap((m) => m.harness));
  const missingParts = HARNESS_PARTS.filter((p) => p.key !== "approval" && !parts.has(p.key)).map((p) => p.key);
  if (missingParts.length) throw new Error(`story: harness parts not shown by any moment: ${missingParts.join(", ")}`);
}
