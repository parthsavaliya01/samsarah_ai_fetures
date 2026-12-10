"use client";

/**
 * shadcnuikit illustration29 ("Production deploy" steps), made to show real progress: the steps,
 * their states and the footer come from props instead of a timer. Markup and motion are the
 * block's own; additions are a "failed" step state, a detail line under a step, and a close
 * button. Used by the statement upload card (components/fund-flow-position/upload-progress.tsx).
 */
import type { ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckIcon, XIcon } from "lucide-react";

import { cn } from "@/lib/utils";

export type StepState = "pending" | "running" | "done" | "failed";

export interface PipelineStep {
  id: string;
  label: string;
  state: StepState;
  /** Shown on the right once the step is done, e.g. "1.2s". */
  duration?: string;
  /** What the step found, or why it failed. */
  detail?: string;
}

function StepIcon({ state }: { state: StepState }) {
  return (
    <div className="bg-card relative z-10 flex size-4 shrink-0 items-center justify-center">
      {state === "done" && (
        <motion.div
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 420, damping: 24 }}
          className="bg-primary text-primary-foreground flex size-4 items-center justify-center rounded-full"
        >
          <CheckIcon className="size-2.5" strokeWidth={3} />
        </motion.div>
      )}
      {state === "failed" && (
        <motion.div
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 420, damping: 24 }}
          className="bg-destructive flex size-4 items-center justify-center rounded-full text-white"
        >
          <XIcon className="size-2.5" strokeWidth={3} />
        </motion.div>
      )}
      {state === "running" && (
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
          className="border-border border-t-foreground size-4 rounded-full border-2"
        />
      )}
      {state === "pending" && (
        <div className="border-border size-4 rounded-full border-2" />
      )}
    </div>
  );
}

export default function DeployPipeline({
  title,
  subtitle,
  icon,
  status,
  steps,
  footer,
  onDismiss,
  className,
}: {
  title: string;
  subtitle?: string;
  /** Shown before the subtitle (the block uses a branch icon). */
  icon?: ReactNode;
  status: "running" | "done" | "failed";
  steps: PipelineStep[];
  /** The bottom line: what happens / happened. Keyed by `status` for the block's fade. */
  footer?: ReactNode;
  onDismiss?: () => void;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn("bg-card w-full rounded-xl border p-5", className)}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <p className="truncate text-sm font-medium" title={title}>
            {title}
          </p>
          {subtitle && (
            <p className="text-muted-foreground flex min-w-0 items-center gap-1.5 font-mono text-xs">
              {icon}
              <span className="truncate">{subtitle}</span>
            </p>
          )}
        </div>
        <span className="text-muted-foreground flex shrink-0 items-center gap-1.5 text-xs">
          <span
            className={cn(
              "size-1.5 rounded-full",
              status === "done"
                ? "bg-emerald-500"
                : status === "failed"
                  ? "bg-destructive"
                  : "bg-muted-foreground animate-pulse",
            )}
          />
          {status === "done"
            ? "Done"
            : status === "failed"
              ? "Stopped"
              : "Working"}
          {onDismiss && status !== "running" && (
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Close"
              className="hover:text-foreground ms-1 rounded p-0.5"
            >
              <XIcon className="size-3.5" />
            </button>
          )}
        </span>
      </div>

      <ol className="relative mt-6 space-y-4">
        <span className="bg-border absolute top-2 bottom-2 left-[7.5px] w-px" />
        {steps.map((step) => (
          <li key={step.id} className="relative flex items-start gap-3">
            <StepIcon state={step.state} />
            <div className="min-w-0 flex-1 -translate-y-0.5">
              <div className="flex items-baseline gap-3">
                <span
                  className={cn(
                    "min-w-0 flex-1 truncate text-sm transition-colors duration-300",
                    step.state === "pending"
                      ? "text-muted-foreground"
                      : "text-foreground",
                  )}
                >
                  {step.label}
                </span>
                <span className="text-muted-foreground font-mono text-xs">
                  {step.state === "done" ? (step.duration ?? "") : ""}
                </span>
              </div>
              <AnimatePresence initial={false}>
                {step.detail && (
                  <motion.p
                    initial={{ opacity: 0, y: 2 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={cn(
                      "text-xs",
                      step.state === "failed"
                        ? "text-destructive"
                        : "text-muted-foreground",
                    )}
                  >
                    {step.detail}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </li>
        ))}
      </ol>

      {footer && (
        <div className="mt-6 flex min-h-10 items-end border-t text-xs">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={status}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex w-full items-center gap-1.5 pt-2"
            >
              {footer}
            </motion.div>
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
