"use client";

/**
 * shadcnuikit illustration4 (the KYC / deposit activity carousel), fed real events instead of four
 * demo cards: the list scrolls one card every two seconds with the centre card enlarged, and
 * pauses while the pointer is over it. Markup, spring and the status pill (with the spinner for
 * in-progress items) are the block's own; items, icons and status tones are props. Used for
 * "Recent activity" on the File upload page.
 */
import { useState, useEffect, type ReactNode } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

export interface ActivityItem {
  id: string;
  icon: ReactNode;
  title: string;
  desc: string;
  status: string;
  tone?: "success" | "info" | "warning" | "muted";
  /** Shows the block's spinner in the status pill. */
  inProgress?: boolean;
}

const TONES = {
  success: {
    color: "text-green-600 dark:text-green-400",
    bg: "bg-green-50 dark:bg-green-950",
  },
  info: {
    color: "text-blue-600 dark:text-blue-400",
    bg: "bg-blue-50 dark:bg-blue-950",
  },
  warning: {
    color: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-50 dark:bg-amber-950",
  },
  muted: { color: "text-muted-foreground", bg: "bg-muted" },
} as const;

const CARD_HEIGHT = 96;

export default function ActivityFeed({
  items,
  className,
}: {
  /** Newest first. */
  items: ActivityItem[];
  className?: string;
}) {
  const [index, setIndex] = useState(0);
  const [instant, setInstant] = useState(false);
  const [paused, setPaused] = useState(false);
  const loops = items.length > 2;
  const displayCards = loops ? [...items, ...items] : items;

  useEffect(() => {
    if (!loops || paused) return;
    const timer = setInterval(() => {
      setInstant(false);
      setIndex((prev) => prev + 1);
    }, 2000);
    return () => clearInterval(timer);
  }, [loops, paused]);

  useEffect(() => {
    if (index !== items.length) return;
    const timeout = setTimeout(() => {
      setInstant(true);
      setIndex(0);
    }, 800);
    return () => clearTimeout(timeout);
  }, [index, items.length]);

  const transition = instant
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 100, damping: 20 };

  return (
    <div
      className={cn("relative h-60 w-full overflow-hidden", className)}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <motion.div
        animate={{ y: loops ? -(index * CARD_HEIGHT) - 16 : 0 }}
        transition={transition}
        className="flex flex-col items-center px-1"
      >
        {displayCards.map((item, i) => {
          const isCenter = loops ? i === index + 1 : true;
          const tone = TONES[item.tone ?? "muted"];
          return (
            <motion.div
              key={`${item.id}-${i}`}
              animate={{
                scale: isCenter ? 1.0 : 0.9,
                opacity: isCenter ? 1 : 0.4,
              }}
              transition={transition}
              className="relative mb-4 flex h-20 w-full items-center justify-between gap-3 rounded-2xl border p-4 transition-colors"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border">
                  {item.icon}
                </div>
                <div className="min-w-0">
                  <h3
                    className="truncate text-sm font-semibold"
                    title={item.title}
                  >
                    {item.title}
                  </h3>
                  <p
                    className="text-muted-foreground truncate text-[10px] font-medium tracking-wider uppercase"
                    title={item.desc}
                  >
                    {item.desc}
                  </p>
                </div>
              </div>

              <div
                className={cn(
                  "flex shrink-0 items-center gap-1.5 rounded-full border border-current/10 px-3 py-1 text-[10px] font-bold",
                  tone.bg,
                  tone.color,
                )}
              >
                {item.inProgress && (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{
                      repeat: Infinity,
                      duration: 2,
                      ease: "linear",
                    }}
                    className="h-2.5 w-2.5 rounded-full border-2 border-current border-t-transparent"
                  />
                )}
                {item.status}
              </div>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}
