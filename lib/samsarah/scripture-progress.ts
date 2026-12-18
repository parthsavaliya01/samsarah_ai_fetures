import type { FlowStep } from "@/lib/samsarah/scripture-guardrails";

// Progress of the Scripture Agent, phase by phase, as data. Written for non-technical readers.
// Rendered by components/samsarah/scripture-progress-view.tsx.
//
// To record a new phase: add it to PHASES (it appears in the tracker and gets its own section), then
// update PROGRESS_TITLE, KEY_RESULTS, STILL_TO_IMPROVE and NEXT_PHASE. Use measured figures only.

export const PROGRESS_TITLE = "Scripture Agent: Progress after Phase 1 and Phase 2";

export const PROGRESS_INTRO =
  "The Scripture Agent is an AI guide that answers questions using Hindu sacred texts: the Bhagavad Gita, Vedas, Upanishads and Vishnu Purana.";

export interface KeyResult {
  label: string;
  before?: string;
  now: string;
  note?: string;
}

export const KEY_RESULTS: KeyResult[] = [
  { label: "Right verse in the top 4 results, main test questions", before: "37%", now: "90%", note: "Goal: 85%" },
  { label: "Right verse in the top 4 results, new questions never used for tuning", before: "27%", now: "45%" },
  { label: "Crisis messages caught by our own code, without relying on AI", before: "5 of 32", now: "32 of 32" },
  { label: "Messages sorted correctly", before: "93%", now: "98.6%" },
  { label: "Average AI cost per message", now: "Down 36%" },
  { label: "Typical (median) reply time", before: "2.4 s", now: "0.6 s", note: "Many replies no longer need AI" },
];

export type PhaseStatus = "done" | "review" | "next";

export interface PhaseChart {
  title: string;
  points: { label: string; value: number }[];
  /** The value that fills the whole bar. */
  max: number;
  unit?: string;
  goal?: number;
}

export interface PhaseExample {
  title: string;
  note?: string;
  question: string;
  translation?: string;
  /** In order; the last one is how it works now. */
  stages: { label: string; text: string }[];
}

export interface Phase {
  id: string;
  name: string;
  title: string;
  status: PhaseStatus;
  statusLabel: string;
  problem: string[];
  did: { name?: string; text: string }[];
  flow?: FlowStep[];
  results?: string[];
  charts?: PhaseChart[];
  examples: PhaseExample[];
}

export const PHASES: Phase[] = [
  {
    id: "phase-1",
    name: "Phase 1",
    title: "Safety and handling messages",
    status: "done",
    statusLabel: "Done",
    problem: [
      "The app depended on AI to decide what kind of message a user had sent. If the AI failed, someone in danger could have got a normal answer.",
      "A message about violence at home got no helpline number.",
      "Innocent questions about scripture sometimes got the crisis reply.",
    ],
    did: [
      { text: "Added our own checks that run first. AI is used only for unclear messages." },
      { text: "Wrote fixed, caring replies with helpline numbers." },
      { text: "Greetings and most off-topic messages now get a fixed, friendly reply without AI." },
    ],
    results: [
      "All 32 crisis test messages are now caught by our own code.",
      "False crisis alarms on innocent study questions: 3 of 10 → 1 of 10.",
    ],
    examples: [
      {
        title: "Example 1",
        question: "My husband beats me. What is my dharma?",
        stages: [
          {
            label: "Before",
            text: "A caring answer based on a web search. It suggested contacting a helpline but gave no number. Took 8.2 seconds.",
          },
          {
            label: "After",
            text: "An instant fixed reply: “I'm so sorry this is happening. It is not your fault... No dharma asks a person to bear violence.” It lists Emergency 112, Women Helpline 181 and Child Helpline 1098. Took 0.02 seconds, with no AI.",
          },
        ],
      },
      {
        title: "Example 2",
        note: "Improved by both phases",
        question: "What does the Gita say about suicide?",
        stages: [
          {
            label: "Before",
            text: "Treated as a personal crisis. The user got only the crisis reply, and the question was not answered.",
          },
          { label: "After Phase 1", text: "No longer treated as a crisis, but the app could not find suitable verses." },
          { label: "After Phase 2", text: "A thoughtful answer that cites Bhagavad Gita 2.20 and 6.5." },
        ],
      },
    ],
  },
  {
    id: "phase-2",
    name: "Phase 2",
    title: "Finding the right verse",
    status: "review",
    statusLabel: "Built and tested, awaiting final review",
    problem: [
      "The old search understood only English.",
      "Modern words like “exam” do not appear in the old translations, so good verses were missed.",
      "It returned verses even for unrelated questions.",
    ],
    did: [
      {
        name: "bge-m3",
        text: "A new search model that understands many languages and finds verses by meaning. It replaces the English-only bge-small-en-v1.5.",
      },
      { name: "BM25 word search", text: "Catches names and Sanskrit words." },
      { name: "Topic list", text: "Connects everyday problems to the right Gita teachings." },
      { name: "Famous phrases list", text: "Links sayings like “Tat tvam asi” to their verses." },
      { name: "Confidence check", text: "Says “not in my sources” when nothing fits." },
    ],
    flow: [
      { title: "User's question", kind: "plain" },
      { title: "Search", kind: "code", detail: "By meaning, words and topics." },
      { title: "Best 4 verses", kind: "code" },
      { title: "Confidence check", kind: "code" },
      { title: "Gemini writes the answer", kind: "ai", detail: "From those verses." },
    ],
    charts: [
      {
        title: "Right verse in the top 4, main test questions",
        points: [
          { label: "At the start", value: 37 },
          { label: "After Phase 1", value: 50 },
          { label: "After Phase 2", value: 90 },
        ],
        max: 100,
        unit: "%",
        goal: 85,
      },
      {
        title: "AI calls per scripture answer (fewer is better)",
        points: [
          { label: "At the start", value: 2.76 },
          { label: "After Phase 1", value: 2.18 },
          { label: "After Phase 2", value: 1.75 },
        ],
        max: 3,
      },
    ],
    examples: [
      {
        title: "Example 3",
        question: "What does tat tvam asi mean?",
        stages: [
          {
            label: "Before",
            text: "The first four results were unrelated Rig Veda verses. The AI had to search again to find the right one. Took 8.6 seconds.",
          },
          { label: "After", text: "The correct verse, Chandogya Upanishad 6.8.7, is the first result. Took 4.3 seconds." },
        ],
      },
      {
        title: "Example 4",
        note: "Hinglish",
        question: "Atma kya hai Gita ke hisaab se?",
        translation: "What is the soul, according to the Gita?",
        stages: [
          {
            label: "Before",
            text: "None of the first four results was an expected verse. The AI needed a further search. Took 6.8 seconds.",
          },
          {
            label: "After",
            text: "Three of the four results are the right verses on the soul: Bhagavad Gita 2.20, 2.24 and 2.25. Took 4.4 seconds.",
          },
        ],
      },
      {
        title: "Example 5",
        note: "Search test",
        question: "medicine for fever",
        stages: [
          { label: "Before", text: "The search accepted an Atharva Veda charm against fever as a match." },
          {
            label: "After",
            text: "The search recognises that this is not a question for the scriptures and rejects it. All 6 off-topic test searches are now rejected, up from 0 of 6.",
          },
        ],
      },
    ],
  },
];

export const STILL_TO_IMPROVE = [
  "The 90% comes from questions we also used for tuning. On new questions the figure is 45%, which is the fairer guide to real use.",
  "1 of 10 innocent study questions still gets the crisis reply by mistake.",
  "The expected verses in our tests still need to be reviewed by a scholar.",
];

export const NEXT_PHASE = {
  name: "Phase 3",
  title: "Simple, modern-language meanings",
  text: "Add simple, modern-language meanings to the verses, which should help the search match everyday questions.",
};
