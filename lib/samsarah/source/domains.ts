import type { Domain } from "./types";

// Matrix rows in "domain" mode. A capability's domain comes from the module of its first SOW ref.
export const domains: Domain[] = [
  { id: "identity", name: "Identity, Emotional Intelligence & Personalization", modules: ["M1", "M2", "M6", "M15"] },
  { id: "home", name: "Home Dashboard & Daily Experience", modules: ["M7"] },
  { id: "practices", name: "Core Spiritual Practices", modules: ["M16", "M17"] },
  { id: "content", name: "Sacred Content, E-Learning & Quizzes", modules: ["M9", "M11", "M18", "M19", "M20"] },
  { id: "temple", name: "Temple Discovery, Commerce & Events", modules: ["M3", "M4", "M10", "M12", "M13", "M14"] },
  { id: "guru", name: "Astrological Intelligence & the AI Guru", modules: ["M8"] },
  { id: "privacy", name: "Privacy, Consent, Settings & Billing", modules: ["M5", "M21"] },
  { id: "platform", name: "AI Platform — Model Orchestration, RAG & Governance", modules: ["M22"] },
];

export const domainForModule = (module: string): string | undefined =>
  domains.find((d) => d.modules.includes(module))?.id;
