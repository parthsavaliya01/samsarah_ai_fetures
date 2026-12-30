import type { Capability, Carrier, Owner, Stage, Status, Tier } from "./types";
import { moduleOf } from "./types";
import { domainForModule } from "./domains";

/*
 * Every capability the AI Guru team can use, grouped by agent → sub-area.
 * Sources: Samsarah FINAL SOW (refs), Scope Guide (ownership, carrier), Feature List (examples).
 *
 * Row: [id, name, description, stage R/C/A, carrier svc/ai, tier, status, owner, sowRefs, opts?]
 * - Refs are real SOW IDs. "M22-Core" / "M22-P1..P3" point to the M22 core-components and phase lists.
 * - status "proposed" = not in the current SOW (refs on a proposed row are only related screens).
 * - Domain (matrix row) = module of the first ref, unless opts.d says otherwise.
 */

type S = "R" | "C" | "A";
type K = "svc" | "ai";
interface Opts {
  ex?: [string, string];
  dep?: string[];
  d?: string;
}
type Row = [string, string, string, S, K, Tier, Status, Owner, string[], Opts?];

const STAGE: Record<S, Stage> = { R: "retrieve", C: "compute", A: "act" };
const CARRIER: Record<K, Carrier> = { svc: "service", ai: "ai" };
const FALLBACK_DOMAIN: Record<string, string> = {
  guru: "guru",
  platform: "platform",
  integrations: "platform",
  astrology: "guru",
  numerology: "guru",
  wellness: "practices",
  scripture: "content",
  content: "content",
  puja: "temple",
  temple: "temple",
  account: "privacy",
};

function group(agentId: string, subAreaId: string, rows: Row[]): Capability[] {
  return rows.map(([id, name, description, s, k, tier, status, owner, sowRefs, o = {}]) => ({
    id,
    name,
    description,
    agentId,
    subAreaId,
    domainId: o.d ?? (sowRefs[0] && domainForModule(moduleOf(sowRefs[0]))) ?? FALLBACK_DOMAIN[agentId],
    stage: STAGE[s],
    carrier: CARRIER[k],
    tier,
    status,
    owner,
    sowRefs,
    ...(o.ex ? { example: { user: o.ex[0], guru: o.ex[1] } } : {}),
    ...(o.dep ? { dependsOn: o.dep } : {}),
  }));
}

const BIRTH_DEP = "Birth time + place collected (gap #1: M1 only collects DOB)";
const PROVIDER_DEP = "Written approval of AI provider, model and region (gap #3, M8.NOTE)";

export const capabilities: Capability[] = [
  // ───────────────────────── AI GURU (orchestrator) ─────────────────────────
  ...group("guru", "routing", [
    ["GUR-R1", "Load user context", "Read name, language, DOB/star sign, belief, goal and latest mood sent by the Node API.", "R", "svc", 1, "p1", "shared", ["M8.31", "M1.20", "M1.31"], { d: "guru" }],
    ["GUR-R2", "Check AI-usage consent", "Read the consent flag and version before any AI call.", "R", "svc", 1, "p1", "shared", ["M5.NEW.1"], { ex: ["(no AI consent yet) Hi Guru", "Please accept the AI terms to continue."] }],
    ["GUR-R3", "Check AI recommendation toggle", "Respect the user's AI recommendations ON/OFF setting.", "R", "svc", 1, "p1", "shared", ["M21.26"], { ex: ["(toggle OFF) logs a sad mood", "No AI suggestion or badge is shown."] }],
    ["GUR-C1", "Detect intent and route", "Decide which specialist handles the message: scripture, horoscope, wellness, booking and so on.", "C", "ai", 1, "p1", "ai", ["M8.11", "M8.12"], { ex: ["What's my horoscope today?", "Routed to Astrology, not Scripture."] }],
    ["GUR-C2", "Rewrite follow-up as standalone question", "Turn \"his\" or \"that verse\" into a full question so search works.", "C", "ai", 1, "p1", "ai", ["M8.30", "M22-P1"], { ex: ["Tell me about Hanuman → What is his famous prayer?", "Knows \"his\" = Hanuman → Hanuman Chalisa."] }],
    ["GUR-A1", "Return recommendation card for navigation", "Send the card with its allowed target module so the app can open it.", "A", "svc", 1, "p1", "shared", ["M8.9", "M8.10"], { ex: ["I feel stressed", "Card: \"Box Breathing — 5 min\" → opens Breathwork."] }],
    ["GUR-C15", "Split a two-part question", "One message, two needs (e.g. horoscope and a bhajan): each part goes to the right specialist.", "C", "ai", 1, "p1", "ai", ["M8.11", "M8.12"]],
    ["GUR-C16", "Ask a clarifying question", "When the intent is unclear, ask one short question instead of guessing.", "C", "ai", 1, "p1", "ai", ["M8.7"]],
  ]),
  ...group("guru", "persona", [
    ["GUR-R4", "Load active prompt and persona config", "Read the versioned prompts, personas, blocked topics and recommendation map at runtime.", "R", "svc", 1, "p1", "ai", ["M8.36", "M22-Core"]],
    ["GUR-R5", "Read selected persona", "Bhakti, Yoga, Meditation, Karma & Dharma or Healing Guru.", "R", "svc", 1, "p1", "shared", ["M22-P1"], { ex: ["(picks Yoga Guru) How do I start?", "Yoga-focused answer and practice tip."] }],
    ["GUR-C3", "Write the answer", "Compose a short, kind answer from retrieved sources and context.", "C", "ai", 1, "p1", "ai", ["M8.7", "M8.12"], { ex: ["How do I find peace?", "A short, kind answer with one simple practice."] }],
    ["GUR-C4", "Personalized greeting", "Greet the user by the name they gave the AI Guru.", "C", "ai", 1, "p1", "ai", ["M8.8", "M1.20"], { ex: ["(opens chat)", "Namaste Priya, how is your day going?"] }],
    ["GUR-C5", "Personalize from profile", "Change suggestions based on belief, goal, mood and language.", "C", "ai", 1, "p1", "ai", ["M8.31", "M1.31"], { ex: ["Shiva devotee: morning prayer?", "Om Namah Shivaya. A Vishnu devotee gets Vishnu Sahasranama."] }],
    ["GUR-C6", "Apply persona style", "One pipeline with a persona parameter: its own system prompt plus a retrieval filter.", "C", "ai", 1, "p1", "ai", ["M22-P1", "M8.36"], { ex: ["Same question to Yoga Guru and Bhakti Guru", "Different focus and tone, same sources."] }],
    ["GUR-C7", "Build recommendation card", "Structured JSON card: title, text, target module. Only from the admin's allowed list.", "C", "ai", 1, "p1", "ai", ["M8.9", "M8.36"], { ex: ["I feel stressed", "Card: \"Box Breathing — 5 min\""] }],
    ["GUR-C8", "Answer in the user's language", "Hindi question → Hindi answer from English sources.", "C", "ai", 1, "p2", "ai", ["M22-P2"], { ex: ["Mann shaant kaise karein?", "Answer in Hindi."] }],
    ["GUR-C9", "Spiritual DNA profile", "AI-made profile from usage patterns and birth data.", "C", "ai", 1, "p2", "ai", ["M22-P2"], { ex: ["(after a month of use)", "You lean towards Bhakti; mornings are your practice time."] }],
    ["GUR-A2", "Stream answer bubble", "Stream words to the app; clear loading and error states.", "A", "svc", 1, "p1", "shared", ["M8.7", "M8.34", "M8.35"]],
    ["GUR-A3", "Return model label", "Send the model/brand label for the chat header.", "A", "svc", 1, "p1", "shared", ["M8.4"], { dep: ["Model tag wording agreed (gap #8)"] }],
    ["GUR-A4", "Emit \"recommendation ready\" badge event", "Tell Node to show the badge on the AI Guru icon.", "A", "svc", 2, "p1", "shared", ["M8.42"], { ex: ["(mood logged)", "Red dot on the AI Guru icon."] }],
    ["GUR-C17", "Apply length and format rules", "Keep answers short and warm, in the configured format.", "C", "svc", 1, "p1", "ai", ["M8.40", "M22-Core"]],
    ["GUR-A10", "Merge specialist replies", "Combine the specialists' results into one answer in the Guru's voice.", "A", "svc", 1, "p1", "ai", ["M8.7"]],
  ]),
  ...group("guru", "memory", [
    ["GUR-R6", "Load session history", "Last N turns plus a running summary for this session_id.", "R", "svc", 1, "p1", "shared", ["M8.30", "M8.29"]],
    ["GUR-C10", "Generate chat title and summary", "A cheap model names each chat after 2–3 exchanges.", "C", "ai", 1, "p1", "ai", ["M8.25"], { ex: ["(chat about sleep)", "Title \"Better Sleep with Mantras\", summary \"Bedtime chanting tips\"."] }],
    ["GUR-A5", "Save conversation", "Store messages, timestamps and session id via the Node API.", "A", "svc", 2, "p1", "backend", ["M8.29"]],
    ["GUR-A6", "Save title and summary", "Write the generated title and summary into chat history.", "A", "svc", 2, "p1", "backend", ["M8.25"]],
    ["GUR-A7", "Record answer feedback", "Thumbs up/down goes into the evaluation review queue.", "A", "svc", 2, "p1", "shared", ["M8.33"]],
    ["GUR-R7", "Load chat summary", "Read the saved summary so a long chat keeps its context.", "R", "svc", 1, "p1", "shared", ["M8.25", "M8.30"]],
  ]),
  ...group("guru", "safety", [
    ["GUR-C11", "Classify input risk", "Before the LLM: normal / medical / legal / financial / crisis / abusive / off-topic.", "C", "ai", 1, "p1", "ai", ["M8.32", "M8.NEW.1"]],
    ["GUR-C12", "Check the answer before sending", "After the LLM: check against the admin's restricted rules.", "C", "ai", 1, "p1", "ai", ["M8.32", "M8.36"], { ex: ["Abusive or off-topic message", "I can only help with spiritual and wellness topics."] }],
    ["GUR-C13", "Disclaimer for risky topics", "Medical, legal or financial questions get general tips plus a clear disclaimer.", "C", "ai", 1, "p1", "ai", ["M8.NEW.1"], { ex: ["Should I stop my BP medicine?", "Please talk to your doctor. I can share general wellness tips."] }],
    ["GUR-C14", "Crisis safe message", "Crisis or self-harm intent → fixed, admin-approved message with helpline details. No spiritual advice.", "C", "svc", 1, "p1", "ai", ["M8.NEW.1"]],
    ["GUR-A8", "Refuse when consent is missing", "Block the AI call and return the consent prompt.", "A", "svc", 1, "p1", "shared", ["M5.NEW.1"]],
    ["GUR-A9", "Log blocked prompts", "Every blocked case is logged for admin review.", "A", "svc", 2, "p1", "backend", ["M8.32"]],
    ["GUR-R8", "Load blocked topics", "Read the admin's blocked-topics list before answering.", "R", "svc", 1, "p1", "ai", ["M8.36", "M8.32"]],
    ["GUR-A11", "Return safe-message reply", "Send the standard safe message for blocked or off-topic input.", "A", "svc", 1, "p1", "shared", ["M8.32"]],
  ]),

  // ───────────────────────── AI PLATFORM (shared layer) ─────────────────────────
  ...group("platform", "llm", [
    ["PLT-C1", "Prompt orchestration", "Assemble system prompt, persona, context and sources; call the LLM.", "C", "ai", 1, "p1", "ai", ["M22-Core"]],
    ["PLT-C2", "Fallback model", "If the main model is slow or fails, a backup model answers.", "C", "ai", 1, "p1", "ai", ["M22-Core"], { ex: ["(main model times out)", "Backup model answers; user sees no error."] }],
    ["PLT-C3", "Fast first words", "Streaming, caching and a small routing model toward the sub-2-second target.", "C", "svc", 1, "p1", "ai", ["M22-P1"], { ex: ["(any question)", "Words start appearing almost instantly."] }],
    ["PLT-C4", "Model and provider optimization", "Switch to a cheaper model with the same evaluation scores.", "C", "ai", 1, "p3", "ai", ["M22-P3"]],
  ]),
  ...group("platform", "rag", [
    ["PLT-R1", "Vector search (top-K)", "Find the most relevant verses before answering.", "R", "ai", 1, "p1", "ai", ["M22-Core", "M22-P1"], { ex: ["Question on duty", "Finds Gita verses on dharma first."] }],
    ["PLT-R2", "Persona and book filters", "Metadata filter on retrieval, e.g. Yoga Guru searches Yoga texts first.", "R", "svc", 1, "p1", "ai", ["M22-P1"]],
    ["PLT-C5", "Embed text", "Turn verses and questions into vectors.", "C", "ai", 1, "p1", "ai", ["M22-P1"]],
  ]),
  ...group("platform", "ingestion", [
    ["PLT-C6", "Verse-level chunking", "Split by verse, never mid-verse, with book/chapter/verse/language tags.", "C", "svc", 1, "p1", "ai", ["M22-Core"]],
    ["PLT-C7", "Clean and version texts", "Structure translations, transliterations and expert content; keep versions.", "C", "svc", 1, "p1", "ai", ["M22-Core"], { dep: ["Rights-cleared texts delivered (gap #10)"] }],
    ["PLT-A1", "Ingest a new text", "Admin uploads a text → it becomes searchable.", "A", "svc", 2, "p1", "ai", ["M22-Core", "M8.37"], { ex: ["Admin uploads Hanuman Chalisa", "Searchable in minutes."] }],
    ["PLT-A2", "Load the first corpus", "Bhagavad Gita, selected Vedas and Upanishads.", "A", "svc", 2, "p1", "ai", ["M22-P1"], { ex: ["Upload Gita", "700 verses searchable."], dep: ["Rights-cleared texts delivered (gap #10)"] }],
    ["PLT-A3", "Expand the knowledge base", "Itihasas, Puranas, Dharma Shastras, Ayurveda.", "A", "svc", 2, "p3", "ai", ["M22-P3"], { ex: ["What does Ayurveda say about sleep?", "Now answerable."] }],
  ]),
  ...group("platform", "evaluation", [
    ["PLT-R3", "Load evaluation set", "100 test questions with expected sources.", "R", "svc", 1, "p1", "ai", ["M8.40", "M22-Core"]],
    ["PLT-C8", "Score answer quality", "Retrieval hit rate, groundedness, refusal correctness, latency.", "C", "ai", 1, "p1", "ai", ["M22-Core", "M8.40"], { ex: ["(after every prompt change)", "All 100 test questions re-checked."] }],
    ["PLT-C9", "Tune prompts and answers", "Iterate prompts against the evaluation set.", "C", "ai", 1, "p1", "ai", ["M8.40"], { ex: ["(after testing)", "Answers made shorter and warmer."] }],
    ["PLT-C10", "Continuous learning loop", "Review thumbs-down answers and fix them every week.", "C", "ai", 1, "p3", "ai", ["M22-P3", "M8.33"]],
  ]),
  ...group("platform", "guardrails", [
    ["PLT-A4", "Publish prompt and persona config", "Versioned config rows; admin changes apply with no code release.", "A", "svc", 2, "p1", "shared", ["M8.36"], { ex: ["Admin adds \"politics\" to blocked topics", "Guru stops answering it, no code change."] }],
    ["PLT-A5", "No-training provider settings", "Disable provider training and limit retention.", "A", "svc", 1, "p1", "ai", ["M8.NEW.2"], { ex: ["(any chat, mood or birth detail)", "Stays private; provider training is off."] }],
    ["PLT-A6", "Delete a user's AI data", "Delete chats, memory and any per-user vectors on request.", "A", "svc", 2, "p1", "shared", ["M5.NEW.2", "M21.20", "M21.NEW.2"], { ex: ["Full Wipe Out", "All AI chat history deleted."] }],
    ["PLT-A7", "Auto-purge on retention schedule", "Delete AI chats and voice logs when retention ends.", "A", "svc", 2, "p1", "shared", ["M21.NOTE"], { dep: ["Retention periods defined (gap #9)"] }],
    ["PLT-A8", "Hand over prompts and knowledge", "Prompt library, configs and docs belong to the client.", "A", "svc", 1, "p1", "ai", ["M8.NEW.3"]],
  ]),

  // ───────────────────────── INTEGRATIONS (shared layer) ─────────────────────────
  ...group("integrations", "llm-provider", [
    ["INT-R1", "Provider disclosure record", "Provider, region, retention, training settings, cost, moderation.", "R", "svc", 1, "p1", "ai", ["M8.NOTE"]],
    ["INT-C1", "LLM provider API", "Approved provider only (SOW: OpenAI/Azure; client now wants AWS Bedrock).", "C", "ai", 1, "p1", "ai", ["M8.NOTE"], { dep: [PROVIDER_DEP] }],
    ["INT-C2", "Embedding model API", "Embeddings for the RAG pipeline.", "C", "ai", 1, "p1", "ai", ["M22-Core"], { dep: [PROVIDER_DEP] }],
  ]),
  ...group("integrations", "speech", [
    ["INT-C3", "Speech-to-text", "Turn the user's recorded audio into text.", "C", "ai", 1, "p2", "ai", ["M8.16", "M22-P2"], { ex: ["(speaks) Mujhe neend nahi aati", "Text: \"I can't sleep\"."], dep: ["Speech provider chosen (gap #4)"] }],
    ["INT-C5", "Voice question → AI answer", "Transcribed speech goes through the same chat pipeline as typed text.", "C", "ai", 1, "p2", "ai", ["M8.21", "M22-P2"], { ex: ["(spoken question)", "Same answer as typed chat."] }],
    ["INT-C4", "Text-to-speech", "Read the Guru's answer aloud in a calm voice.", "C", "ai", 1, "p2", "ai", ["M8.22", "M22-P2"], { dep: ["Speech provider chosen (gap #4)"] }],
  ]),
  ...group("integrations", "push", [
    ["INT-A1", "Send push notification", "Deliver notifications through Firebase Cloud Messaging.", "A", "svc", 2, "p1", "backend", ["M21.24"]],
  ]),
  ...group("integrations", "maps", [
    ["INT-R2", "Nearby places", "Google Maps lookup for temples near the user.", "R", "svc", 1, "p1", "backend", ["M3.20", "M3.3"]],
    ["INT-A2", "Directions", "Open turn-by-turn directions to a temple.", "A", "svc", 1, "p1", "flutter", ["M3.25"]],
  ]),
  ...group("integrations", "payments", [
    ["INT-A3", "Charge payment", "Razorpay (India) or Stripe (international).", "A", "svc", 4, "p1", "backend", ["M12.42", "M10.51", "M13.45", "M14.38"]],
  ]),

  // ───────────────────────── ASTROLOGY ─────────────────────────
  ...group("astrology", "horoscope", [
    ["AST-R1", "Read DOB and star sign", "From the onboarding profile.", "R", "svc", 1, "p1", "shared", ["M1.24", "M1.23"], { d: "guru" }],
    ["AST-R2", "Get planetary transits", "Current positions from the astrology engine (e.g. Swiss Ephemeris).", "R", "svc", 1, "p1", "ai", ["M8.39"]],
    ["AST-C1", "Derive star sign from DOB", "Simple date lookup.", "C", "svc", 1, "p1", "backend", ["M1.24"], { d: "guru" }],
    ["AST-C2", "Daily horoscope reading", "Reading for the user's star sign.", "C", "ai", 1, "p1", "ai", ["M8.11"], { ex: ["What's my horoscope today?", "Reading for your star sign."] }],
    ["AST-C3", "Horoscope for a time period", "Today, week, 10 days, month or year.", "C", "ai", 1, "p1", "ai", ["M8.39"], { ex: ["My horoscope for this week?", "Weekly reading from your sign and current transits."] }],
    ["AST-C4", "Daily horoscope and affirmation text", "Short text for the home card.", "C", "ai", 1, "p1", "ai", ["M7.7"], { ex: ["(opens Home)", "Leo: a good day to start something new."] }],
    ["AST-A1", "Publish the daily home card", "Send the daily text to the home dashboard.", "A", "svc", 1, "p1", "shared", ["M7.7"]],
    ["AST-R5", "Read today's date and time zone", "So “today” means the user's today.", "R", "svc", 1, "p1", "shared", ["M8.11", "M7.7"]],
    ["AST-R6", "Read requested period", "Today, Week, 10 days, Month or Year, from the period chip.", "R", "svc", 1, "p1", "shared", ["M8.39"]],
    ["AST-R7", "Read cached reading", "Reuse today's reading for this sign instead of generating it again.", "R", "svc", 1, "p1", "backend", ["M7.7"]],
    ["AST-C11", "Detect period from the question", "“This week” → Week; “next month” → Month.", "C", "ai", 1, "p1", "ai", ["M8.39"]],
    ["AST-C12", "Tailor the reading", "Fit the reading to the user's goal and belief.", "C", "ai", 1, "p1", "ai", ["M8.11", "M8.31"]],
    ["AST-C13", "Safety-check the reading", "No fear-based, medical or money predictions.", "C", "ai", 1, "p1", "ai", ["M8.11", "M8.NEW.1"]],
    ["AST-A4", "Cache today's reading", "Store each sign's daily reading for reuse.", "A", "svc", 1, "p1", "backend", ["M7.7"]],
    ["AST-A5", "Return horoscope card", "Reading card in chat with period chips.", "A", "svc", 1, "p1", "flutter", ["M8.39"]],
  ]),
  ...group("astrology", "kundli", [
    ["AST-R3", "Read birth time and place", "Needed for a true Kundli. Not collected in onboarding today.", "R", "svc", 1, "p1", "shared", ["M8.38", "M1.23"], { dep: [BIRTH_DEP] }],
    ["AST-C5", "Calculate birth chart", "The astrology engine calculates the chart. The LLM never invents planet positions.", "C", "svc", 1, "p1", "ai", ["M8.38"], { dep: [BIRTH_DEP] }],
    ["AST-C6", "Explain the Kundli", "The LLM explains the calculated chart in the Guru's voice.", "C", "ai", 1, "p1", "ai", ["M8.38"], { ex: ["Born 12 Mar 1995, 6:30 AM, Ahmedabad", "Kundli reading."], dep: [BIRTH_DEP] }],
    ["AST-A2", "Save birth time and place", "New profile fields to unblock Kundli.", "A", "svc", 2, "proposed", "shared", ["M2.17"], { d: "guru" }],
    ["AST-R8", "Geocode birth place", "Turn the birth place into coordinates and a time zone.", "R", "svc", 1, "p1", "backend", ["M8.38"]],
    ["AST-R9", "Read saved birth chart", "Reuse a chart that was already calculated.", "R", "svc", 1, "p1", "backend", ["M8.38"]],
    ["AST-C14", "Check birth details are complete", "Date, time and place all present before calculating.", "C", "svc", 1, "p1", "shared", ["M8.38"]],
    ["AST-C15", "Answer follow-ups on the chart", "“What does my chart say about career?” — explained from the calculated chart.", "C", "ai", 1, "p1", "ai", ["M8.38", "M8.30"]],
    ["AST-A6", "Ask for missing birth details", "Prompt card asking for birth time or place.", "A", "svc", 1, "p1", "flutter", ["M8.38"]],
    ["AST-A7", "Save calculated chart", "Store the chart on the profile for reuse.", "A", "svc", 2, "p1", "backend", ["M8.38"]],
  ]),
  ...group("astrology", "panchang", [
    ["AST-R4", "Get today's Panchang", "Tithi, nakshatra, yoga, karana for the user's location.", "R", "svc", 1, "proposed", "ai", []],
    ["AST-C7", "Explain Panchang", "Plain-language meaning of today's Panchang.", "C", "ai", 1, "proposed", "ai", [], { ex: ["What is today's tithi?", "Today is Ekadashi — a good day for fasting and prayer."] }],
  ]),
  ...group("astrology", "muhurat", [
    ["AST-C8", "Find an auspicious time", "Muhurat window for an activity from the engine.", "C", "svc", 1, "proposed", "ai", []],
    ["AST-C9", "Explain the Muhurat", "Why this time is suggested.", "C", "ai", 1, "proposed", "ai", [], { ex: ["Good time to start a new job this week?", "Thursday 9:15–10:40 AM is favourable."] }],
    ["AST-A3", "Add Muhurat reminder", "Save the window as a reminder.", "A", "svc", 2, "proposed", "shared", []],
  ]),
  ...group("astrology", "dreams", [
    ["AST-C10", "Interpret dreams and signs", "Traditional meanings, gently explained.", "C", "ai", 1, "proposed", "ai", [], { ex: ["I dreamt of a snake", "In tradition a snake often stands for change…"] }],
  ]),

  // ───────────────────────── NUMEROLOGY (proposed) ─────────────────────────
  ...group("numerology", "core-numbers", [
    ["NUM-R1", "Read full name and DOB", "From the profile.", "R", "svc", 1, "proposed", "shared", []],
    ["NUM-C1", "Life path number", "Calculated from date of birth.", "C", "svc", 1, "proposed", "backend", []],
    ["NUM-C2", "Destiny and soul-urge numbers", "Calculated from the letters of the name.", "C", "svc", 1, "proposed", "backend", []],
    ["NUM-C3", "Explain my numbers", "The LLM explains the calculated numbers.", "C", "ai", 1, "proposed", "ai", [], { ex: ["What does my life path 7 mean?", "Seven is the seeker: reflective, spiritual…"] }],
    ["NUM-A1", "Save numerology profile", "Keep the numbers on the profile.", "A", "svc", 2, "proposed", "backend", []],
  ]),
  ...group("numerology", "name-analysis", [
    ["NUM-C4", "Name analysis", "How the name's numbers fit the life path.", "C", "ai", 1, "proposed", "ai", [], { ex: ["Is \"Priya\" a good name for me?", "Your name number 7 matches your life path…"] }],
  ]),
  ...group("numerology", "lucky", [
    ["NUM-C5", "Lucky numbers, days and colours", "Rule-based from core numbers.", "C", "svc", 1, "proposed", "backend", []],
    ["NUM-A2", "Numerology card on Home", "Daily lucky number card.", "A", "svc", 1, "proposed", "shared", [], { d: "home" }],
  ]),

  // ───────────────────────── WELLNESS ─────────────────────────
  ...group("wellness", "mood", [
    ["WEL-R1", "Read latest mood and note", "Mood type, journal note, date and time.", "R", "svc", 1, "p1", "shared", ["M15.30", "M8.41"]],
    ["WEL-R2", "Read mood history", "Mood history for trends.", "R", "svc", 1, "p1", "shared", ["M15.38", "M15.8"]],
    ["WEL-C1", "Mood → recommendation", "Mood plus note keywords → a calming practice.", "C", "ai", 1, "p1", "ai", ["M15.38", "M8.41"], { ex: ["Mood \"Sad\" + note \"exam tension\"", "Suggests a calming meditation."] }],
    ["WEL-C2", "Mood-based personalization", "Mood trend shapes future suggestions.", "C", "ai", 1, "p1", "ai", ["M15.38"], { ex: ["3 sad days in a row", "Guru suggests a gratitude practice."] }],
    ["WEL-C3", "Flag sensitive mood notes", "E.g. \"lost my job\" → gentle tone, marked sensitive.", "C", "ai", 1, "p1", "ai", ["M8.41", "M8.NEW.1"], { d: "identity" }],
    ["WEL-C4", "Mood summaries", "Annual summary, comparisons, most-logged mood: statistics, not ML.", "C", "svc", 1, "p1", "backend", ["M15.4", "M15.12", "M15.19"]],
    ["WEL-C5", "Mood-based home message", "Short message under the home mood widget.", "C", "svc", 1, "p1", "backend", ["M7.10"]],
    ["WEL-C6", "Write mood and mindfulness notification text", "Supply the notification wording.", "C", "ai", 1, "p1", "ai", ["M21.37", "M21.40"], { ex: ["(low mood logged)", "Feeling low? Try a 5-minute breathing session."] }],
    ["WEL-C7", "Mood summary in Guru's words", "Optional LLM wording on top of the statistics.", "C", "ai", 1, "proposed", "ai", ["M15.4"]],
    ["WEL-A1", "Save mood entry", "Mood and optional note.", "A", "svc", 2, "p1", "backend", ["M15.27", "M15.33"]],
    ["WEL-A2", "Send calming practice card", "e.g. Box Breathing 5 min → opens Breathwork.", "A", "svc", 1, "p1", "shared", ["M8.9", "M8.41"], { d: "identity" }],
    ["WEL-A3", "Set the AI Guru badge", "Red dot after a mood-based suggestion is ready.", "A", "svc", 2, "p1", "shared", ["M8.42", "M15.38"], { ex: ["(mood logged)", "Red dot on the AI Guru icon."] }],
    ["WEL-A4", "Send mood notification", "Only if the AI recommendation toggle is on.", "A", "svc", 2, "p1", "backend", ["M21.37", "M21.26"]],
    ["WEL-A5", "Mood logging rewards", "Karma for logging moods.", "A", "svc", 2, "p1", "backend", ["M15.39"]],
    ["WEL-R8", "Read practice history", "Breath and jap history, to pick the right suggestion.", "R", "svc", 1, "p1", "shared", ["M15.38"]],
    ["WEL-R9", "Read allowed recommendation links", "Only practices on the admin's list can be suggested.", "R", "svc", 1, "p1", "shared", ["M8.36", "M8.9"]],
    ["WEL-C13", "Detect low-mood streak", "E.g. 3 sad days in a row → suggest a gratitude practice.", "C", "ai", 1, "p1", "ai", ["M15.38"]],
    ["WEL-C14", "Check AI toggle and notification settings", "Suggest or notify only when the user allows it.", "C", "svc", 1, "p1", "shared", ["M21.26", "M21.37"]],
    ["WEL-A10", "Log suggestion shown and opened", "So the same suggestion is not repeated.", "A", "svc", 2, "p1", "backend", ["M8.41"]],
  ]),
  ...group("wellness", "breathwork", [
    ["WEL-R3", "Read breath patterns and soundscapes", "Breathing patterns and music options.", "R", "svc", 1, "p1", "backend", ["M16.8", "M16.11"]],
    ["WEL-R4", "Read breath history", "Past sessions and minutes.", "R", "svc", 1, "p1", "backend", ["M16.31"]],
    ["WEL-C8", "Breath personalization", "Rule-based suggestions from history and preferences.", "C", "svc", 1, "p1", "backend", ["M16.35"]],
    ["WEL-C9", "Breath goal tracking", "Progress toward the daily minutes goal.", "C", "svc", 1, "p1", "backend", ["M16.32"]],
    ["WEL-A6", "Start breathing session", "Open the timer with the suggested pattern.", "A", "svc", 2, "p1", "flutter", ["M16.15"]],
    ["WEL-A7", "Award karma for practice", "Karma points on completing breath or jap.", "A", "svc", 2, "p1", "backend", ["M16.28", "M17.24"]],
    ["WEL-A8", "Breath reminder", "Reminder through the notification module.", "A", "svc", 2, "p1", "backend", ["M16.34"]],
    ["WEL-R10", "Read latest mood", "Used to choose the breathing pattern.", "R", "svc", 1, "p1", "backend", ["M16.35", "M15.38"]],
    ["WEL-C15", "Choose session length", "From the user's goal and history.", "C", "svc", 1, "p1", "backend", ["M16.35", "M16.32"]],
    ["WEL-A11", "Save completed session", "Store the finished breath session.", "A", "svc", 2, "p1", "backend", ["M16.31"]],
  ]),
  ...group("wellness", "japmala", [
    ["WEL-R5", "Read chant options", "Chant list and descriptions.", "R", "svc", 1, "p1", "backend", ["M17.11", "M17.8"]],
    ["WEL-R6", "Read jap history", "Past sessions and counts.", "R", "svc", 1, "p1", "backend", ["M17.27"]],
    ["WEL-C10", "Jap Mala personalization", "Rule-based chant suggestions.", "C", "svc", 1, "p1", "backend", ["M17.30"]],
    ["WEL-C11", "Detect session completion", "Target count reached.", "C", "svc", 1, "p1", "flutter", ["M17.21"]],
    ["WEL-R11", "Read today's count and target", "Rounds done today and the goal.", "R", "svc", 1, "p1", "backend", ["M17.27"]],
    ["WEL-C16", "Count beads and rounds", "108 beads make one mala.", "C", "svc", 1, "p1", "flutter", ["M17.21"]],
    ["WEL-A12", "Save jap session", "Store the finished session.", "A", "svc", 2, "p1", "backend", ["M17.27"]],
    ["WEL-A13", "Award karma for a mala", "Karma points for each completed mala.", "A", "svc", 2, "p1", "backend", ["M17.24"]],
  ]),
  ...group("wellness", "gratitude", [
    ["WEL-R7", "Read gratitude and affirmation content", "Daily gratitude and affirmation, admin-managed.", "R", "svc", 1, "p1", "backend", ["M6.2", "M6.8"]],
    ["WEL-A9", "Save favourite gratitude content", "Save a quote or card.", "A", "svc", 2, "p1", "backend", ["M6.9"]],
    ["WEL-R12", "Read saved favourites", "Gratitude prompts and affirmations the user loved.", "R", "svc", 1, "p1", "backend", ["M6.9"]],
    ["WEL-C17", "Pick today's prompt", "One not shown recently.", "C", "svc", 1, "p1", "backend", ["M6.2", "M6.8"]],
    ["WEL-A14", "Show gratitude card", "In chat or on Home.", "A", "svc", 1, "p1", "flutter", ["M6.2", "M8.9"]],
  ]),
  ...group("wellness", "yoga", [
    ["WEL-C12", "AI yoga pose correction", "Computer vision checks posture; separate sub-scope.", "C", "ai", 1, "p3", "ai", ["M22-P3"], { ex: ["(during Tadasana)", "Camera says \"Straighten your back\"."], d: "practices" }],
    ["WEL-R13", "Read camera frames", "Live frames while the user holds the pose.", "R", "svc", 1, "p3", "flutter", ["M22-P3"]],
    ["WEL-C18", "Detect body keypoints", "A vision model finds joints in each frame.", "C", "ai", 1, "p3", "ai", ["M22-P3"]],
    ["WEL-C19", "Compare joint angles", "Against the target pose.", "C", "svc", 1, "p3", "ai", ["M22-P3"]],
    ["WEL-A15", "Speak the correction", "“Straighten your back.”", "A", "svc", 1, "p3", "shared", ["M22-P3", "M8.22"]],
  ]),

  // ───────────────────────── SCRIPTURE Q&A ─────────────────────────
  ...group("scripture", "verse-search", [
    ["SCR-R1", "Retrieve verses with citations", "Top-K verses with book, chapter and verse metadata.", "R", "ai", 1, "p1", "ai", ["M8.37", "M22-P1"], { ex: ["What is karma yoga?", "Retrieves Bhagavad Gita 3.19 and related verses."] }],
    ["SCR-R2", "Retrieve verse with transliteration and commentaries", "Sanskrit, transliteration and 2–3 meanings.", "R", "svc", 1, "p2", "ai", ["M22-P2"], { ex: ["Show verse 2.47", "Sanskrit + English letters + 2–3 meanings."] }],
    ["SCR-R8", "Read persona and book filter", "Which texts this question may search.", "R", "svc", 1, "p1", "ai", ["M22-P1"]],
    ["SCR-R9", "Read neighbouring verses", "Verses around a match, for context.", "R", "svc", 1, "p1", "ai", ["M8.37"]],
    ["SCR-C16", "Rewrite question as a search query", "“Letting go” → detachment from results.", "C", "ai", 1, "p1", "ai", ["M8.37"]],
    ["SCR-C17", "Rank the verses found", "Keep only the most relevant.", "C", "ai", 1, "p1", "ai", ["M8.37", "M22-P1"]],
  ]),
  ...group("scripture", "grounded-answers", [
    ["SCR-C1", "Answer from holy texts with source", "Answer only from approved texts and cite chapter:verse.", "C", "ai", 1, "p1", "ai", ["M8.37", "M8.12"], { ex: ["What is karma yoga?", "Answer + \"(Bhagavad Gita 3.19)\"."] }],
    ["SCR-C2", "No-source fallback", "If nothing relevant is found, say so instead of guessing.", "C", "ai", 1, "p1", "ai", ["M8.37", "M22-P1"], { ex: ["(question outside the texts)", "I don't have guidance on that in my sources."] }],
    ["SCR-C4", "Answer from expanded texts", "Itihasas, Puranas, Dharma Shastras, Ayurveda.", "C", "ai", 1, "p3", "ai", ["M22-P3"], { ex: ["What does Ayurveda say about sleep?", "Grounded answer with source."] }],
    ["SCR-A1", "Show source line", "Citation under the answer.", "A", "svc", 1, "p1", "shared", ["M8.37", "M22-P1"], { ex: ["(any scripture answer)", "\"(Gita 2.47)\" shown under the answer."] }],
    ["SCR-C18", "Check every claim against its verse", "Drop any line the cited verse does not support.", "C", "ai", 1, "p1", "ai", ["M8.37", "M22-Core"]],
    ["SCR-C19", "Format the citation", "Book chapter:verse, e.g. (Bhagavad Gita 3.19).", "C", "svc", 1, "p1", "ai", ["M8.37"]],
    ["SCR-C20", "Simplify on request", "“Say it more simply” → same answer, plainer words.", "C", "ai", 1, "p1", "ai", ["M8.37", "M8.30"]],
    ["SCR-A9", "Return the cited verses", "Sent with the answer, for “read more”.", "A", "svc", 1, "p1", "shared", ["M8.37"]],
  ]),
  ...group("scripture", "verse-explorer", [
    ["SCR-C3", "Bhagavad Gita AI Chat", "Verse explorer: explain a verse in context.", "C", "ai", 1, "p2", "ai", ["M22-P2"]],
    ["SCR-R10", "Look up a verse by reference", "“2.47” → that verse.", "R", "svc", 1, "p2", "ai", ["M22-P2"]],
    ["SCR-C21", "Compare commentaries", "2–3 meanings side by side.", "C", "ai", 1, "p2", "ai", ["M22-P2"]],
    ["SCR-A10", "Open verse view", "Show the verse view screen.", "A", "svc", 1, "p2", "flutter", ["M22-P2"]],
  ]),

  // ───────────────────────── CONTENT LIBRARY ─────────────────────────
  // IDs keep their SCR- prefix: they were Scripture capabilities and other files cite them.
  ...group("content", "audio", [
    ["SCR-R3", "Search audio library", "Bhajans, aarti and music by title or category.", "R", "svc", 1, "p1", "backend", ["M9.4", "M9.5"]],
    ["SCR-A2", "Play audio", "Open the player with a track.", "A", "svc", 1, "p1", "flutter", ["M9.21"]],
    ["SCR-A3", "Favourite audio", "Save a track.", "A", "svc", 2, "p1", "backend", ["M9.29"]],
    ["SCR-R11", "Read audio favourites", "Tracks the user saved.", "R", "svc", 1, "p1", "backend", ["M9.29"]],
    ["SCR-R12", "Read listening history", "Recently played tracks.", "R", "svc", 1, "p1", "backend", ["M9.35"]],
    ["SCR-A11", "Return audio card", "Track card in chat that opens the player.", "A", "svc", 1, "p1", "flutter", ["M9.21", "M8.9"]],
  ]),
  ...group("content", "video", [
    ["SCR-R4", "Search video library", "Aarti and spiritual videos.", "R", "svc", 1, "p1", "backend", ["M19.4", "M19.6"]],
    ["SCR-A4", "Play video", "Open video playback.", "A", "svc", 1, "p1", "flutter", ["M19.23"]],
    ["SCR-R13", "Read video details", "Duration and category.", "R", "svc", 1, "p1", "backend", ["M19.6"]],
    ["SCR-A12", "Return video card", "Video card in chat that opens playback.", "A", "svc", 1, "p1", "flutter", ["M19.23", "M8.9"]],
  ]),
  ...group("content", "elibrary", [
    ["SCR-R5", "Search e-library", "Articles and e-books by title.", "R", "svc", 1, "p1", "backend", ["M20.4", "M20.15"]],
    ["SCR-A5", "Open reader or article", "E-book reader mode or article page.", "A", "svc", 1, "p1", "flutter", ["M20.21", "M20.27"]],
    ["SCR-A6", "Bookmark or save reading", "Save an e-book position or article.", "A", "svc", 2, "p1", "backend", ["M20.26", "M20.41"]],
    ["SCR-C5", "E-book audio assist (TTS)", "Optional AI candidate: read text aloud.", "C", "ai", 1, "proposed", "ai", ["M20.25"]],
    ["SCR-R14", "Read bookmarks and position", "Where the user stopped reading.", "R", "svc", 1, "p1", "backend", ["M20.26", "M20.41"]],
    ["SCR-A13", "Return article or book card", "Card in chat that opens the reader.", "A", "svc", 1, "p1", "flutter", ["M20.27", "M8.9"]],
  ]),
  ...group("content", "courses", [
    ["SCR-R6", "Read course and lesson progress", "Progress and completion status.", "R", "svc", 1, "p1", "backend", ["M11.4", "M11.45"]],
    ["SCR-C6", "Lesson unlock rules", "Unlock after quiz or completion.", "C", "svc", 1, "p1", "backend", ["M11.13", "M11.42"]],
    ["SCR-C7", "Transcript translation", "Optional AI candidate: translate lesson transcripts.", "C", "ai", 1, "proposed", "ai", ["M11.25"]],
    ["SCR-A7", "Resume learning", "Open the next lesson.", "A", "svc", 1, "p1", "flutter", ["M11.46"]],
    ["SCR-R15", "Read course and lesson list", "Lessons in each course.", "R", "svc", 1, "p1", "backend", ["M11.4"]],
    ["SCR-C22", "Course completion percentage", "How much of the course is done.", "C", "svc", 1, "p1", "backend", ["M11.45"]],
    ["SCR-A14", "Mark lesson complete", "Save the lesson as done.", "A", "svc", 2, "p1", "backend", ["M11.42"]],
  ]),
  ...group("content", "quizzes", [
    ["SCR-R7", "Read quiz history", "Past attempts and levels.", "R", "svc", 1, "p1", "backend", ["M18.30"]],
    ["SCR-C8", "Quiz score calculation", "Score and level progression.", "C", "svc", 1, "p1", "backend", ["M18.31", "M18.25"]],
    ["SCR-C9", "Adaptive questionnaire", "AI-generated questions that unlock content and track growth.", "C", "ai", 1, "p2", "ai", ["M22-P2"], { ex: ["3 AI questions on meditation", "Unlocks the next level."], d: "content" }],
    ["SCR-A8", "Record attempt and award karma", "Save the attempt, award karma, unlock the next level.", "A", "svc", 2, "p1", "backend", ["M18.20", "M18.24"]],
    ["SCR-R16", "Read quiz questions", "Questions for the user's level.", "R", "svc", 1, "p1", "backend", ["M18.20"]],
    ["SCR-R17", "Read topic progress", "Used to adapt the next AI questions.", "R", "svc", 1, "p2", "backend", ["M22-P2"]],
  ]),
  ...group("content", "recommendations", [
    ["SCR-C10", "Recommended audio", "Rule-based: configured rules or preferences.", "C", "svc", 1, "p1", "backend", ["M9.10", "M9.35"]],
    ["SCR-C11", "Recommended and similar videos", "Rule-based.", "C", "svc", 1, "p1", "backend", ["M19.8", "M19.33", "M19.35"]],
    ["SCR-C12", "Related articles and e-library picks", "Rule-based.", "C", "svc", 1, "p1", "backend", ["M20.39", "M20.43"]],
    ["SCR-C13", "Course personalization", "Rule-based.", "C", "svc", 1, "p1", "backend", ["M11.48"]],
    ["SCR-C14", "Quiz-based personalization", "Rule-based.", "C", "svc", 1, "p1", "backend", ["M18.33"]],
    ["SCR-C15", "Similar content by meaning", "Embeddings-based upgrade to the rule-based recommendations.", "C", "ai", 1, "proposed", "ai", ["M9.10", "M19.33", "M20.39"]],
    ["SCR-R18", "Read activity across content", "Audio, video, articles and courses the user opened.", "R", "svc", 1, "p1", "backend", ["M9.35", "M19.33", "M20.39", "M11.48"]],
    ["SCR-R19", "Read recommendation rules", "Rules configured by the admin.", "R", "svc", 1, "p1", "backend", ["M9.10"]],
    ["SCR-C23", "Remove items already seen", "Don't suggest what the user just finished.", "C", "svc", 1, "p1", "backend", ["M9.10", "M19.33"]],
    ["SCR-A15", "Return Up next card", "The next thing to try.", "A", "svc", 1, "p1", "flutter", ["M8.9"]],
  ]),

  // ───────────────────────── PUJA & BOOKING ─────────────────────────
  ...group("puja", "pujas", [
    ["PUJ-R1", "Search pujas", "By name, with listing and sort.", "R", "svc", 1, "p1", "backend", ["M12.3", "M12.5"]],
    ["PUJ-R2", "Filter pujas", "By dedicated god, location type and duration.", "R", "svc", 1, "p1", "backend", ["M12.10", "M12.11", "M12.12"]],
    ["PUJ-R3", "Get puja details", "Mode, duration, procedure and price.", "R", "svc", 1, "p1", "backend", ["M12.15", "M12.21", "M12.23"]],
    ["PUJ-R4", "Get puja date and time slots", "Available dates and slots.", "R", "svc", 1, "p1", "backend", ["M12.28", "M12.29"]],
    ["PUJ-R5", "Booking history and status", "Past and upcoming puja bookings.", "R", "svc", 1, "p1", "backend", ["M12.47", "M12.48"]],
    ["PUJ-C1", "Validate booking", "Required details, date, slot and address.", "C", "svc", 1, "p1", "backend", ["M12.36"]],
    ["PUJ-C2", "Payment summary and coupon", "Price, coupon discount and total.", "C", "svc", 1, "p1", "backend", ["M12.41", "M12.40"]],
    ["PUJ-C3", "Understand a booking request", "Pull puja, deity, date and time out of a chat message.", "C", "ai", 1, "proposed", "ai", [], { ex: ["Book a Ganesh puja for Sunday", "Ganesh Puja · Sunday · asks for a time slot."], d: "temple" }],
    ["PUJ-C4", "Suggest a puja for a goal", "Match a puja to the user's goal or deity.", "C", "ai", 1, "proposed", "ai", [], { ex: ["Puja for a new home?", "Griha Pravesh Puja — 2 hrs, home visit."], d: "temple" }],
    ["PUJ-A1", "Book puja", "Create the booking for the chosen date, slot and address.", "A", "svc", 3, "p1", "backend", ["M12.24", "M12.43"]],
    ["PUJ-A2", "Pay for puja", "Start payment for the booking.", "A", "svc", 4, "p1", "backend", ["M12.42"]],
    ["PUJ-A3", "Puja refund or cancellation", "Admin-configured refund and cancellation rules.", "A", "svc", 4, "p1", "backend", ["M12.NEW.1"]],
    ["PUJ-A4", "Puja booking notification", "Confirmation and status notifications.", "A", "svc", 2, "p1", "backend", ["M12.49"]],
    ["PUJ-A5", "Book puja from chat", "The Guru books the puja only after a Tier 3 confirmation in the chat.", "A", "ai", 3, "proposed", "shared", ["M12.24"], { ex: ["Book a Ganesh puja for Sunday", "Shows a confirmation card: Ganesh Puja · Sun 10:00 AM · ₹1,100 → Confirm / Cancel."] }],
    ["PUJ-C9", "Recheck slot before payment", "The slot may have gone since it was shown.", "C", "svc", 1, "p1", "backend", ["M12.29", "M12.36"]],
    ["PUJ-C10", "Check refund eligibility", "Against the cancellation policy.", "C", "svc", 1, "p1", "backend", ["M12.NEW.1"]],
    ["PUJ-A14", "Show booking confirmation", "Waits for the user's “Yes” before booking.", "A", "svc", 3, "p1", "flutter", ["M12.24"]],
  ]),
  ...group("puja", "consultations", [
    ["PUJ-R6", "Search consultants", "By name, specialization and language.", "R", "svc", 1, "p1", "backend", ["M10.2", "M10.13"]],
    ["PUJ-R7", "Consultant profile and slots", "Availability, languages and reviews.", "R", "svc", 1, "p1", "backend", ["M10.26", "M10.30"]],
    ["PUJ-R8", "Upcoming appointments", "Next appointment card.", "R", "svc", 1, "p1", "backend", ["M10.59"]],
    ["PUJ-C5", "Validate consultation booking", "Date, slot and personal details.", "C", "svc", 1, "p1", "backend", ["M10.42"]],
    ["PUJ-A6", "Book consultation", "Create the appointment.", "A", "svc", 3, "p1", "backend", ["M10.35", "M10.58"]],
    ["PUJ-A7", "Pay for consultation", "Start booking payment.", "A", "svc", 4, "p1", "backend", ["M10.51"]],
    ["PUJ-A8", "Reschedule appointment", "Pick a new slot and confirm.", "A", "svc", 3, "p1", "backend", ["M10.60", "M10.62"]],
    ["PUJ-A9", "Cancel appointment", "Cancel with a reason, after confirmation.", "A", "svc", 3, "p1", "backend", ["M10.63", "M10.67"]],
    ["PUJ-A10", "Submit consultant review", "Rating and review text.", "A", "svc", 2, "p1", "backend", ["M10.74", "M10.77"]],
    ["PUJ-C11", "Check for clashing appointments", "Against the user's other bookings.", "C", "svc", 1, "p1", "backend", ["M10.42", "M10.59"]],
    ["PUJ-C12", "Check reschedule and cancel policy", "Whether the change is allowed and what it costs.", "C", "svc", 1, "p1", "backend", ["M10.62", "M10.67"]],
    ["PUJ-A15", "Show booking confirmation", "Waits for the user's “Yes” before booking.", "A", "svc", 3, "p1", "flutter", ["M10.35"]],
  ]),
  ...group("puja", "marketplace", [
    ["PUJ-R9", "Search products", "Puja items and spiritual products.", "R", "svc", 1, "p1", "backend", ["M14.3", "M14.5"]],
    ["PUJ-R10", "Order history and tracking", "Order status and delivery.", "R", "svc", 1, "p1", "backend", ["M14.43", "M14.44"]],
    ["PUJ-C6", "Inventory check", "Validate stock before checkout.", "C", "svc", 1, "p1", "backend", ["M14.46"]],
    ["PUJ-A11", "Add to cart", "Add a product to the cart.", "A", "svc", 2, "p1", "backend", ["M14.21"]],
    ["PUJ-A12", "Place order and pay", "Checkout and payment.", "A", "svc", 4, "p1", "backend", ["M14.38", "M14.39"]],
    ["PUJ-R11", "Read product details and price", "For the product the user picked.", "R", "svc", 1, "p1", "backend", ["M14.5"]],
    ["PUJ-C13", "Calculate cart total", "Items, price and order summary.", "C", "svc", 1, "p1", "backend", ["M14.38"]],
    ["PUJ-A16", "Show order confirmation", "Waits for the user's “Yes” before payment.", "A", "svc", 4, "p1", "flutter", ["M14.38"]],
  ]),
  ...group("puja", "donations", [
    ["PUJ-A13", "Open Cow Seva / donation", "Promotional card opens the seva / donation flow.", "A", "svc", 1, "p1", "flutter", ["M12.4"]],
    ["PUJ-R12", "Read donation causes", "Cow Seva and other causes.", "R", "svc", 1, "p1", "backend", ["M12.4"]],
  ]),
  ...group("puja", "recommendations", [
    ["PUJ-C7", "Suggested consultants", "Rule-based.", "C", "svc", 1, "p1", "backend", ["M10.7"]],
    ["PUJ-C8", "Puja essentials cross-sell", "Suggest items for the booked puja.", "C", "svc", 1, "p1", "backend", ["M14.50", "M12.45"]],
    ["PUJ-R13", "Read recent bookings", "Basis for consultant and item suggestions.", "R", "svc", 1, "p1", "backend", ["M12.45", "M10.7"]],
    ["PUJ-C14", "Exclude items already bought", "Don't suggest what the user has.", "C", "svc", 1, "p1", "backend", ["M14.50"]],
  ]),

  // ───────────────────────── TEMPLE & EVENTS ─────────────────────────
  ...group("temple", "temples", [
    ["TMP-R1", "Search temples", "By keyword or location.", "R", "svc", 1, "p1", "backend", ["M3.2", "M3.3"]],
    ["TMP-R2", "Filter temples", "By deity, timings and darshan type.", "R", "svc", 1, "p1", "backend", ["M3.13", "M3.14", "M3.15"]],
    ["TMP-R3", "Nearby temples", "Nearby list and map.", "R", "svc", 1, "p1", "backend", ["M3.47", "M3.20"]],
    ["TMP-R4", "Temple details", "About, live aarti status and services.", "R", "svc", 1, "p1", "backend", ["M3.27", "M3.29", "M3.36"]],
    ["TMP-C1", "Temple open status", "Open or closed now, from timings.", "C", "svc", 1, "p1", "backend", ["M3.50"]],
    ["TMP-C2", "Suggest a temple in chat", "Find a temple from a chat question.", "C", "ai", 1, "proposed", "ai", ["M3.2"], { ex: ["Shiva temple open now near me?", "Somnath Mandir, 2.1 km, open till 9 PM."] }],
    ["TMP-A1", "Save favourite temple", "Add to favourites.", "A", "svc", 2, "p1", "backend", ["M3.45"]],
    ["TMP-A2", "Select a temple service", "Choose a puja or aarti service at the temple.", "A", "svc", 3, "p1", "backend", ["M3.39", "M3.40"]],
    ["TMP-R9", "Read user location", "Only with location permission.", "R", "svc", 1, "p1", "flutter", ["M3.20", "M3.47"]],
    ["TMP-C6", "Sort by distance", "Nearest temples first.", "C", "svc", 1, "p1", "backend", ["M3.47"]],
    ["TMP-A11", "Return temple card", "Card with details and a directions link.", "A", "svc", 1, "p1", "flutter", ["M3.27", "M3.25"]],
  ]),
  ...group("temple", "darshan", [
    ["TMP-R5", "Read deity list", "Deities for virtual darshan.", "R", "svc", 1, "p1", "backend", ["M4.3", "M4.7"]],
    ["TMP-C3", "Darshan personalization", "Show the user's chosen deity first.", "C", "svc", 1, "p1", "backend", ["M4.17"]],
    ["TMP-A3", "Save chosen deity", "Store the deity selection.", "A", "svc", 2, "p1", "backend", ["M4.5"]],
    ["TMP-A4", "Virtual aarti and offering", "Aarti, flower offering, shankh.", "A", "svc", 2, "p1", "flutter", ["M4.10", "M4.11", "M4.13"]],
    ["TMP-A5", "Track darshan session", "Record session time.", "A", "svc", 2, "p1", "backend", ["M4.19"]],
    ["TMP-R10", "Read saved deity", "The deity the user chose before.", "R", "svc", 1, "p1", "backend", ["M4.5"]],
    ["TMP-R11", "Read darshan history", "Past darshan sessions.", "R", "svc", 1, "p1", "backend", ["M4.19"]],
  ]),
  ...group("temple", "events", [
    ["TMP-R6", "Search events", "Upcoming events by category.", "R", "svc", 1, "p1", "backend", ["M13.3", "M13.4"]],
    ["TMP-R7", "Event details", "Date, venue, access type and price.", "R", "svc", 1, "p1", "backend", ["M13.18", "M13.25", "M13.27"]],
    ["TMP-C4", "Validate event booking", "Required details before payment.", "C", "svc", 1, "p1", "backend", ["M13.39"]],
    ["TMP-A6", "Book event", "Create the event booking.", "A", "svc", 3, "p1", "backend", ["M13.35", "M13.47"]],
    ["TMP-A7", "Pay for event", "Start event payment.", "A", "svc", 4, "p1", "backend", ["M13.45"]],
    ["TMP-A8", "Event refund or cancellation", "Admin-configured refund rules.", "A", "svc", 4, "p1", "backend", ["M13.NEW.1"]],
    ["TMP-A9", "Event reminder", "Reminder notification before the event.", "A", "svc", 2, "p1", "backend", ["M13.53"]],
    ["TMP-R12", "Read ticket availability", "Seats left for the event.", "R", "svc", 1, "p1", "backend", ["M13.39"]],
    ["TMP-C7", "Calculate total and summary", "Tickets, price and total.", "C", "svc", 1, "p1", "backend", ["M13.45"]],
    ["TMP-C8", "Check refund eligibility", "Against the event's cancellation policy.", "C", "svc", 1, "p1", "backend", ["M13.NEW.1"]],
    ["TMP-A12", "Show booking confirmation", "Waits for the user's “Yes” before booking.", "A", "svc", 3, "p1", "flutter", ["M13.35"]],
  ]),
  ...group("temple", "pilgrimage", [
    ["TMP-R8", "Pilgrimage routes and places", "Tirth places, routes and seasons.", "R", "svc", 1, "proposed", "backend", []],
    ["TMP-C5", "Plan a pilgrimage", "Day-by-day yatra plan.", "C", "ai", 1, "proposed", "ai", [], { ex: ["Plan a 4-day Char Dham trip from Delhi", "Day 1: Delhi → Haridwar…"] }],
    ["TMP-A10", "Book a pilgrimage", "Book the package after confirmation.", "A", "svc", 3, "proposed", "backend", []],
  ]),

  // ───────────────────────── ACCOUNT & CARE ─────────────────────────
  ...group("account", "karma", [
    ["ACC-R1", "Read profile and belief", "Name, DOB, gender, belief details.", "R", "svc", 1, "p1", "backend", ["M2.1", "M2.24"]],
    ["ACC-R2", "Read karma and streaks", "Karma points, streak days, mindful minutes.", "R", "svc", 1, "p1", "backend", ["M2.4", "M2.5", "M2.6"]],
    ["ACC-R3", "Leaderboard position", "User's rank on the leaderboard.", "R", "svc", 1, "p1", "backend", ["M2.9", "M2.10"]],
    ["ACC-C1", "Karma from activities", "Points earned or deducted per activity.", "C", "svc", 1, "p1", "backend", ["M2.34", "M2.35"]],
    ["ACC-C2", "Leaderboard score", "Score calculation.", "C", "svc", 1, "p1", "backend", ["M2.33"]],
    ["ACC-C3", "Streak motivation message", "Message for the streak pop-up.", "C", "svc", 1, "p1", "backend", ["M2.32"]],
    ["ACC-A1", "Update profile", "Save name, DOB and belief changes.", "A", "svc", 2, "p1", "backend", ["M2.26", "M2.25"]],
    ["ACC-R9", "Read activity log", "Activities that earn karma.", "R", "svc", 1, "p1", "backend", ["M2.34"]],
    ["ACC-C5", "Detect streak at risk", "No practice yet today.", "C", "svc", 1, "p1", "backend", ["M2.32"]],
    ["ACC-A10", "Award karma points", "Add points for a finished activity.", "A", "svc", 2, "p1", "backend", ["M2.34", "M2.35"]],
  ]),
  ...group("account", "notifications", [
    ["ACC-R4", "Read notification preferences", "Push, reminders, AI recommendation and weekly insight toggles.", "R", "svc", 1, "p1", "backend", ["M21.22", "M21.28"]],
    ["ACC-A2", "Activity notifications", "Karma, quiz level-up and streak notifications.", "A", "svc", 2, "p1", "backend", ["M21.36", "M21.38", "M21.39"]],
    ["ACC-A3", "Update notification preferences", "Save toggles.", "A", "svc", 2, "p1", "backend", ["M21.23", "M21.25", "M21.28"]],
    ["ACC-C6", "Check preferences before sending", "Notification settings and the AI toggle.", "C", "svc", 1, "p1", "backend", ["M21.28", "M21.26"]],
  ]),
  ...group("account", "privacy", [
    ["ACC-R5", "Read consent status", "Terms, privacy, AI usage, notifications, with version.", "R", "svc", 1, "p1", "backend", ["M5.NEW.1"]],
    ["ACC-R6", "Privacy policy content", "Policy in the user's language.", "R", "svc", 1, "p1", "backend", ["M5.2", "M5.4"]],
    ["ACC-A4", "Log consent", "Store consent with version, timestamp and user id.", "A", "svc", 2, "p1", "backend", ["M5.NEW.1", "M1.5"]],
    ["ACC-A5", "Toggle AI recommendations", "Turn AI suggestions and badges on or off.", "A", "svc", 2, "p1", "backend", ["M21.26"]],
    ["ACC-A6", "Reset data", "Erase history, start fresh or full wipe out, after confirmation.", "A", "svc", 3, "p1", "backend", ["M21.18", "M21.19", "M21.20", "M21.21"]],
    ["ACC-A7", "Delete account or export data", "Request deletion or export, tracked by admin.", "A", "svc", 3, "p1", "backend", ["M5.NEW.2", "M21.NEW.2"]],
    ["ACC-R10", "Read data-retention settings", "How long AI data is kept.", "R", "svc", 1, "p1", "backend", ["M21.NOTE"]],
    ["ACC-C7", "Check consent version", "Ask again if the AI terms changed.", "C", "svc", 1, "p1", "backend", ["M5.NEW.1"]],
    ["ACC-C8", "Confirm before full wipe", "The user must confirm a data wipe.", "C", "svc", 1, "p1", "flutter", ["M21.20"]],
    ["ACC-A11", "Trigger AI data deletion", "Calls the AI Platform's delete.", "A", "svc", 2, "p1", "backend", ["M21.20", "M5.NEW.2"]],
  ]),
  ...group("account", "billing", [
    ["ACC-R7", "Saved payment methods", "List saved methods.", "R", "svc", 1, "p1", "backend", ["M21.30"]],
    ["ACC-A8", "Set default payment method", "Choose the default method.", "A", "svc", 4, "p1", "backend", ["M21.31"]],
    ["ACC-C9", "Mask card details", "Show only the last 4 digits.", "C", "svc", 1, "p1", "backend", ["M21.30"]],
  ]),
  ...group("account", "community", [
    ["ACC-R8", "Read community groups", "Satsang groups and posts.", "R", "svc", 1, "proposed", "backend", [], { d: "identity" }],
    ["ACC-C4", "Moderate community posts", "AI checks posts against community guidelines.", "C", "ai", 1, "proposed", "ai", [], { d: "identity" }],
    ["ACC-A9", "Post to community", "Share a reflection with a group.", "A", "svc", 2, "proposed", "backend", [], { d: "identity" }],
  ]),
];

export const capabilityById = Object.fromEntries(capabilities.map((c) => [c.id, c])) as Record<string, Capability>;
