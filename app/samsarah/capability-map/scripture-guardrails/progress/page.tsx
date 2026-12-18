import type { Metadata } from "next";
import { ScriptureProgressView } from "@/components/samsarah/scripture-progress-view";

// Phase-by-phase progress of the Scripture agent, opened from "Track progress" on the Scripture &
// guardrails page. Content: lib/samsarah/scripture-progress.ts.

export const metadata: Metadata = {
  title: "Samsarah — Scripture Agent progress",
  description: "What each phase of the Scripture Agent changed, with results before and after.",
};

export default function SamsarahScriptureProgressPage() {
  return <ScriptureProgressView />;
}
