import type { Metadata } from "next";
import { ScriptureGuardrailsView } from "@/components/samsarah/scripture-guardrails-view";

// How the guardrails and the Scripture agent answer: the expected reply, the five lanes, the risk
// check, retrieval, the "deterministic first" rule and cost tracking. Content:
// lib/samsarah/scripture-guardrails.ts.

export const metadata: Metadata = {
  title: "Samsarah — Scripture & guardrails",
  description: "How the AI Guru answers with care: five lanes, smart guardrails, verses from a curated library, and AI calls only where they are needed.",
};

export default function SamsarahScriptureGuardrailsPage() {
  return <ScriptureGuardrailsView />;
}
