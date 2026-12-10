"use client";

import type { ReactNode } from "react";
import { Playfair_Display } from "next/font/google";
import { ChevronLeft, ChevronRight, Mic, ArrowUpRight, Info } from "lucide-react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

// The phone mockup and its parts, styled after Samsarah's own Figma screens (the AI Guru chat,
// voice mode and Home): cream background with faint stars, terracotta user bubbles, beige Guru
// bubbles, white rounded cards and a Playfair serif for display text. The phone always uses
// Samsarah's palette — it is their app — whatever theme the surrounding page is in.

export const serif = Playfair_Display({ subsets: ["latin"], weight: ["500", "600"] });

// Samsarah palette, read off the Figma screens.
export const S = {
  bg: "bg-[#FBF4EC]",
  ink: "text-[#2B2420]",
  muted: "text-[#8A7A6E]",
  accent: "bg-[#C08B6E]",
  accentText: "text-[#B4785A]",
  bubble: "bg-[#F1E3D3]",
  border: "border-[#EADCCD]",
} as const;

export function Phone({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "relative mx-auto h-[640px] w-[312px] shrink-0 overflow-hidden rounded-[2.75rem] border-[9px] border-[#1C1917] shadow-xl",
        S.bg,
        S.ink,
        className,
      )}
    >
      <Stars />
      <div className="relative flex h-full flex-col">
        <div className="flex items-center justify-between px-6 pt-3 pb-1 text-[13px] font-semibold">
          <span>9:41</span>
          <span className="h-5 w-24 rounded-full bg-[#1C1917]" />
          <span className="text-[10px] tracking-widest">●●● ▮</span>
        </div>
        {children}
      </div>
    </div>
  );
}

// The faint sparkle pattern on Samsarah's backgrounds.
function Stars() {
  const stars = [
    [12, 18], [78, 10], [88, 42], [8, 60], [70, 72], [30, 88], [92, 86], [50, 30],
  ];
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {stars.map(([x, y], i) => (
        <span key={i} className="absolute text-[10px] text-[#D9C2AE]" style={{ left: `${x}%`, top: `${y}%` }}>
          ✦
        </span>
      ))}
    </div>
  );
}

export function GuruAvatar({ size = 28 }: { size?: number }) {
  // Placeholder for Samsarah's sage avatar.
  return (
    <span
      className={cn("flex shrink-0 items-center justify-center rounded-full text-white", S.accent)}
      style={{ width: size, height: size, fontSize: size * 0.5 }}
    >
      ॐ
    </span>
  );
}

export function ChatHeader({ title = "AI Guru" }: { title?: string }) {
  return (
    <div className="flex items-center gap-2 px-4 pt-1 pb-2">
      <span className="flex size-7 items-center justify-center rounded-full bg-white">
        <ChevronLeft className="size-4" />
      </span>
      <span className="text-[15px] font-semibold">{title}</span>
    </div>
  );
}

export function Disclaimer() {
  return (
    <div className={cn("mx-4 mb-2 flex gap-1.5 rounded-xl px-2.5 py-1.5 text-[9.5px] leading-snug", S.bubble, S.muted)}>
      <Info className="mt-px size-3 shrink-0" />
      AI Guru provides general wellness information only. It is not a substitute for professional medical or
      mental health advice.
    </div>
  );
}

/** The scrolling message area. */
export function Thread({ children }: { children: ReactNode }) {
  return <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-hidden px-4 pb-2">{children}</div>;
}

export function UserBubble({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn("ml-auto max-w-[82%] rounded-2xl rounded-br-md px-3 py-2 text-[11.5px] leading-snug text-white", S.accent)}
    >
      {children}
    </motion.div>
  );
}

export function GuruBubble({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="flex items-end gap-1.5"
    >
      <GuruAvatar size={22} />
      <div className={cn("max-w-[86%] rounded-2xl rounded-bl-md px-3 py-2 text-[11.5px] leading-snug", S.bubble)}>
        {children}
      </div>
    </motion.div>
  );
}

/** A white card inside the thread — the shape of the Figma's "Wellness Recommendation" card. */
export function Card({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay, type: "spring", stiffness: 260, damping: 26 }}
      className={cn("ml-7 rounded-2xl border bg-white p-2.5 text-[11px] shadow-sm", S.border, className)}
    >
      {children}
    </motion.div>
  );
}

export function CardTitle({ icon, children }: { icon?: ReactNode; children: ReactNode }) {
  return (
    <p className={cn("mb-1.5 flex items-center gap-1.5 text-[10.5px] font-semibold", S.muted)}>
      {icon}
      {children}
    </p>
  );
}

/** A tappable row with a chevron — today's design: a link the user follows. */
export function LinkRow({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className={cn("flex items-center justify-between rounded-xl border bg-white px-2.5 py-2", S.border)}>
      <div>
        <p className="text-[11px] font-medium">{title}</p>
        {sub && <p className={cn("text-[10px]", S.accentText)}>{sub}</p>}
      </div>
      <ChevronRight className="size-3.5" />
    </div>
  );
}

export function PrimaryButton({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("flex items-center justify-center rounded-xl py-1.5 text-[11px] font-semibold text-white", S.accent, className)}>
      {children}
    </span>
  );
}

export function SecondaryButton({ children }: { children: ReactNode }) {
  return (
    <span className={cn("flex items-center justify-center rounded-xl border bg-white py-1.5 text-[11px] font-medium", S.border)}>
      {children}
    </span>
  );
}

/** "Asked: Astrology · Puja & Booking" — the quiet line showing which specialists contributed. */
export function AskedLine({ names, delay = 0 }: { names: string[]; delay?: number }) {
  if (names.length === 0) return null;
  return (
    <motion.p
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay }}
      className={cn("ml-7 text-[9.5px]", S.muted)}
    >
      ✦ Asked: {names.join(" · ")}
    </motion.p>
  );
}

export function Composer() {
  return (
    <div className="flex items-center gap-2 px-4 pt-1 pb-5">
      <div className={cn("flex flex-1 items-center justify-between rounded-2xl bg-white/80 px-3 py-2 text-[11px]", S.muted)}>
        Write your message…
        <span className={cn("flex size-6 items-center justify-center rounded-full text-white", S.accent)}>
          <Mic className="size-3" />
        </span>
      </div>
      <span className={cn("flex size-8 items-center justify-center rounded-full text-white", S.accent)}>
        <ArrowUpRight className="size-4" />
      </span>
    </div>
  );
}
