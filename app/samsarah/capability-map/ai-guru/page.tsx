import type { Metadata } from "next";
import { StoryPlayer } from "@/components/samsarah/story/story-player";

// "A day with the AI Guru" — the pitch story built on the capability map. Script and its checks:
// lib/samsarah/story.ts. Phone screens: components/samsarah/story/.

export const metadata: Metadata = {
  title: "Samsarah — A day with the AI Guru",
  description: "One illustrative day showing how the AI Guru and its specialist agents work across Samsarah's modules.",
};

export default function SamsarahAiGuruStoryPage() {
  return <StoryPlayer />;
}
