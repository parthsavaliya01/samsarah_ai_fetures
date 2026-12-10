import type { FeatureGroup } from "./types";

// Doc 3: "AI Guru Feature List — Module-wise with Examples". Rows copied as written.
export const featureGroups: FeatureGroup[] = [
  {
    id: "M8-A", module: "M8", part: "Module M8 — AI Guru", title: "Chat & Answers",
    rows: [
      { sowId: "M8.7", feature: "AI answers the user's question", example: "User: \"How do I find peace?\" → Guru gives a short, kind answer", needs: "B: send message to AI API, return answer · F: show answer bubble" },
      { sowId: "M8.12", feature: "Spiritual, wellness, meditation Q&A", example: "\"How long should a beginner meditate?\" → \"Start with 5 minutes daily…\"", needs: "B: pass the question" },
      { sowId: "M8.37", feature: "Answers from holy texts with source", example: "\"What is karma yoga?\" → answer + \"(Bhagavad Gita 3.19)\"", needs: "F: show source line under answer" },
      { sowId: "M8.30", feature: "Remembers the current chat", example: "\"Tell me about Hanuman\" → \"What is his famous prayer?\" → knows \"his\" = Hanuman", needs: "B: send the same session_id for one chat" },
    ],
  },
  {
    id: "M8-B", module: "M8", part: "Module M8 — AI Guru", title: "Personalization",
    rows: [
      { sowId: "M8.8", feature: "Greets user by name", example: "\"Namaste Priya, how is your day going?\"", needs: "B: send name from profile" },
      { sowId: "M8.31", feature: "Answers based on user profile", example: "Shiva devotee asks \"morning prayer?\" → suggests Om Namah Shivaya; Vishnu devotee → Vishnu Sahasranama", needs: "B: send name, language, DOB, belief, mood, goal" },
    ],
  },
  {
    id: "M8-C", module: "M8", part: "Module M8 — AI Guru", title: "Recommendations",
    rows: [
      { sowId: "M8.9", feature: "AI gives a recommendation card", example: "\"I feel stressed\" → card: \"Box Breathing — 5 min\"", needs: "F: show card with title, text, button" },
      { sowId: "M8.41", feature: "Mood log creates a recommendation", example: "User logs mood \"Sad\" + note \"exam tension\" → Guru suggests a calming meditation", needs: "B: send mood + note to AI after mood is saved" },
    ],
  },
  {
    id: "M8-D", module: "M8", part: "Module M8 — AI Guru", title: "Horoscope & Kundli",
    rows: [
      { sowId: "M8.11", feature: "Answers horoscope questions", example: "\"What's my horoscope today?\" → reading for user's star sign", needs: "B: send DOB / star sign" },
      { sowId: "M8.39", feature: "Horoscope for a time period", example: "\"My horoscope for this week / 10 days / month / year?\"", needs: "F: optional period chips (Today, Week, Month…)" },
      { sowId: "M8.38", feature: "Kundli-style guidance from birth details", example: "Born 12 Mar 1995, 6:30 AM, Ahmedabad → Kundli reading", needs: "F + B: collect birth time and place (not in onboarding today)" },
    ],
  },
  {
    id: "M8-E", module: "M8", part: "Module M8 — AI Guru", title: "Voice",
    rows: [
      { sowId: "M8.16", feature: "Speech to text", example: "User says \"Mujhe neend nahi aati\" (I can't sleep) → converted to text", needs: "F: record audio and upload" },
      { sowId: "M8.21", feature: "Voice question gets an AI answer", example: "Spoken question → same answer as typed chat", needs: "B: send audio/text to AI API" },
      { sowId: "M8.22", feature: "Text to speech (Guru speaks)", example: "Guru's answer is read aloud in a calm voice", needs: "F: play the returned audio" },
    ],
  },
  {
    id: "M8-F", module: "M8", part: "Module M8 — AI Guru", title: "Chat History (AI part)",
    rows: [
      { sowId: "M8.25", feature: "Auto title + short summary for each chat", example: "Chat about sleep → title \"Better Sleep with Mantras\", summary \"Bedtime chanting tips\"", needs: "B: save title + summary · F: show in history list" },
    ],
  },
  {
    id: "M8-G", module: "M8", part: "Module M8 — AI Guru", title: "Safety & Trust",
    rows: [
      { sowId: "M8.32", feature: "Blocks unsafe questions and answers", example: "Abusive or off-topic message → \"I can only help with spiritual and wellness topics.\"", needs: "F: show the safe message normally" },
      { sowId: "M8.NEW.1", feature: "Disclaimer + risky-topic handling", example: "\"Should I stop my BP medicine?\" → \"Please talk to your doctor. I can share general wellness tips.\"", needs: "F: show disclaimer on AI Guru screen" },
      { sowId: "M8.NEW.2", feature: "User data is not used to train AI", example: "Chats, mood, voice and birth details stay private; provider training is switched off", needs: "B: no extra work" },
    ],
  },
  {
    id: "M8-H", module: "M8", part: "Module M8 — AI Guru", title: "Admin Config & Tuning",
    rows: [
      { sowId: "M8.36", feature: "Admin controls prompts, persona, blocked topics, recommendation links", example: "Admin adds \"politics\" to blocked topics → Guru stops answering it, no code change", needs: "B / Admin panel: screens to edit and save these settings" },
      { sowId: "M8.40", feature: "Prompt and answer tuning", example: "Answers made shorter and warmer after testing", needs: "—" },
      { sowId: "M8.NEW.3", feature: "Prompts and knowledge belong to Samsarah", example: "At handover, all prompts and configs are given to the client", needs: "—" },
      { sowId: "M8.NOTE", feature: "AI provider details shared before use", example: "Provider, region, data retention, cost written and approved by client", needs: "—" },
    ],
  },
  {
    id: "M22-A", module: "M22", part: "Module M22 — AI Virtual Guru", title: "Core Components (behind every AI feature)",
    rows: [
      { sowId: "M22-Core", feature: "LLM Integration Layer — connects to the AI model, with fallback if it fails", example: "Main model is slow → backup model answers", needs: "—" },
      { sowId: "M22-Core", feature: "RAG Pipeline — searches holy texts before answering", example: "Question on duty → finds Gita verses on dharma first", needs: "—" },
      { sowId: "M22-Core", feature: "Knowledge Ingestion Pipeline — loads, cleans and versions texts", example: "Admin uploads Hanuman Chalisa → searchable in minutes", needs: "—" },
      { sowId: "M22-Core", feature: "Conversational Layer — memory, persona, answer format", example: "Yoga Guru answers in a different style from Bhakti Guru", needs: "—" },
      { sowId: "M22-Core", feature: "Evaluation & Tuning Loop — tests answer quality", example: "100 test questions re-checked after every change", needs: "—" },
    ],
  },
  {
    id: "M22-B", module: "M22", part: "Module M22 — AI Virtual Guru", title: "Phase 1 — Foundation (MVP)",
    rows: [
      { sowId: "M22-P1", feature: "RAG setup (vector DB, embeddings, ingestion)", example: "Bhagavad Gita loaded verse by verse", needs: "—" },
      { sowId: "M22-P1", feature: "5 Guru personas: Bhakti, Yoga, Meditation, Karma & Dharma, Healing", example: "User picks \"Yoga Guru\" → gets yoga-focused answers", needs: "F: persona picker (if client confirms) · B: send persona" },
      { sowId: "M22-P1", feature: "First knowledge base", example: "Gita, selected Vedas and Upanishads", needs: "Client: provide rights-cleared texts" },
      { sowId: "M22-P1", feature: "Multi-turn chat", example: "Follow-up questions work", needs: "B: session_id" },
      { sowId: "M22-P1", feature: "Source-backed answers", example: "\"(Gita 2.47)\" shown with answer", needs: "F: show source" },
      { sowId: "M22-P1", feature: "Fast replies (under 2 seconds target)", example: "Words start appearing almost instantly", needs: "F + B: support streaming" },
    ],
  },
  {
    id: "M22-C", module: "M22", part: "Module M22 — AI Virtual Guru", title: "Phase 2 — Enhanced",
    rows: [
      { sowId: "M22-P2", feature: "Bhagavad Gita AI Chat", example: "\"Show verse 2.47\" → Sanskrit + English letters + 2–3 meanings", needs: "F: verse view screen" },
      { sowId: "M22-P2", feature: "Voice input/output", example: "Ask by speaking, hear the answer", needs: "F: mic + audio player" },
      { sowId: "M22-P2", feature: "Multilingual", example: "Ask in Hindi → answer in Hindi", needs: "B: send app language" },
      { sowId: "M22-P2", feature: "Spiritual DNA Profile", example: "\"You lean towards Bhakti; you practise most in the morning\"", needs: "F: profile screen · B: send usage history" },
      { sowId: "M22-P2", feature: "Adaptive Questionnaire", example: "3 AI questions on meditation → unlocks next level", needs: "F: question screen" },
    ],
  },
  {
    id: "M22-D", module: "M22", part: "Module M22 — AI Virtual Guru", title: "Phase 3 — Advanced",
    rows: [
      { sowId: "M22-P3", feature: "More texts: Itihasas, Puranas, Dharma Shastras, Ayurveda", example: "\"What does Ayurveda say about sleep?\" now answerable", needs: "—" },
      { sowId: "M22-P3", feature: "Continuous learning loop", example: "Thumbs-down answers reviewed and fixed every week", needs: "—" },
      { sowId: "M22-P3", feature: "AI yoga pose correction (separate scope)", example: "Camera says \"Straighten your back\" during Tadasana", needs: "—" },
      { sowId: "M22-P3", feature: "Ongoing tuning", example: "Switch to a cheaper model with the same quality", needs: "—" },
    ],
  },
  {
    id: "OTHER", module: "Other", part: "AI Parts in Other Modules", title: "AI parts in other teams' modules",
    rows: [
      { sowId: "M1.20, M1.31", feature: "M1 Onboarding — use AI Guru name + spiritual goal in answers", example: "Goal \"manage stress\" → Guru suggests calming practices more often", needs: "B: save and send name + goal" },
      { sowId: "M5.NEW.1", feature: "M5 Privacy — AI works only after AI-usage consent", example: "No consent → Guru shows \"Please accept AI terms to continue\"", needs: "B: send consent status" },
      { sowId: "M7.7", feature: "M7 Home — daily horoscope + affirmation text", example: "Home card: \"Leo: a good day to start something new\"", needs: "F: show card · B: call AI daily" },
      { sowId: "M15.38", feature: "M15 Mood — mood data shapes AI suggestions", example: "3 sad days in a row → Guru suggests a gratitude practice", needs: "B: send mood history" },
      { sowId: "M8.42", feature: "M8 + M15 — badge on AI Guru icon when a suggestion is ready", example: "Red dot on AI Guru icon after mood log", needs: "F: show badge · B: set flag from AI event" },
      { sowId: "M21.26", feature: "M21 Settings — respect AI recommendation ON/OFF", example: "Toggle OFF → no AI suggestions or badges", needs: "B: send toggle value" },
      { sowId: "M21.37, M21.40", feature: "M21 Notifications — write text for mood and mindfulness notifications", example: "\"Feeling low? Try a 5-minute breathing session.\"", needs: "B: send push notification" },
      { sowId: "M21.20, M5.NEW.2, M21.NOTE", feature: "M21 / M5 Data — delete AI chats and memory when asked or when retention ends", example: "\"Full Wipe Out\" → all AI chat history deleted", needs: "B: call AI delete API" },
    ],
  },
];

export const notMine =
  "Not AI work (screens only, Flutter team): M8.1–M8.6, M8.10, M8.13–M8.15, M8.17–M8.20, M8.23, M8.24, M8.26–M8.29, M8.33–M8.35. Recommendations in M9, M10, M11, M16, M17, M18, M19, M20 are rule-based (Backend team) unless the client asks for AI.";
