import type { Metadata } from "next";
import { HarnessView } from "@/components/samsarah/harness-view";

// "Model + harness" — what turns the AI Guru's model into a safe, reliable agent. Data and checks:
// lib/samsarah/harness.ts (the 8 parts and the capabilities behind each).

export const metadata: Metadata = {
  title: "Samsarah — The AI Guru's agent harness",
  description: "The runtime around the model — loop, tools, state, context, guardrails, approval, recovery and observability — with the capabilities behind each.",
};

export default function SamsarahHarnessPage() {
  return <HarnessView />;
}
