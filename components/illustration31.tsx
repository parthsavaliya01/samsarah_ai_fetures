"use client";

/**
 * shadcnuikit illustration31 (the AI chat reply), reduced to the part Athena uses: the
 * assistant's reply bubble with the block's typing dots, plus its pulsing "Thinking" status —
 * shown while Athena works on an answer (app/(dashboard)/manager/athena/page.tsx). The block's
 * scripted question-and-answer loop is not kept; Athena's real messages replace it.
 */
import { motion } from "motion/react";

export function TypingDots() {
  return (
    <span className="flex h-4 items-center gap-1">
      {[0, 1, 2].map((index) => (
        <motion.span
          key={index}
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: index * 0.15 }}
          className="bg-muted-foreground size-1.5 rounded-full"
        />
      ))}
    </span>
  );
}

export default function AssistantThinking({
  label = "Thinking",
}: {
  label?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 320, damping: 28 }}
      className="flex items-center gap-3"
    >
      <div className="bg-muted rounded-2xl rounded-bl-md px-3 py-2 text-sm leading-relaxed">
        <TypingDots />
      </div>
      <span className="text-muted-foreground flex items-center gap-1.5 text-xs">
        <span className="bg-muted-foreground size-1.5 animate-pulse rounded-full" />
        {label}
      </span>
    </motion.div>
  );
}
