"use client";

import Link from "next/link";
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

// shadcnuikit illustration24, adapted: the block's dashed elbow paths, travelling streak and pulse
// rings, flipped so the root sits on top and the leaves hang below, with the three hard-coded
// paths replaced by paths computed for any number of leaves. Demo data and copy replaced by props.
// Installed by hand (the CLI wanted to overwrite components/ui/button.tsx and pin lucide-react@0).
//
// The SVG stretches horizontally (preserveAspectRatio="none") while the container keeps a fixed
// pixel height, so y is in real pixels at every width; strokes don't scale (non-scaling-stroke).

export interface TreeLeaf {
  key: string;
  label: string;
  icon: ReactNode;
  /** Lit: its line is highlighted and, with `flow`, carries the streak. */
  active?: boolean;
  /** Amber dashed ring — a leaf that isn't in the BRD yet. */
  proposed?: boolean;
  href?: string;
}

export type TreeFlow = "none" | "down" | "both";

const W = 1000;
const LEAF = 44; // leaf circle, px
const ROOT_H = 44;

export default function Illustration24({
  root,
  leaves,
  flow = "down",
  pulse = true,
  height = 168,
  className,
}: {
  /** Omit when the root is drawn above the tree (e.g. a card) — the lines then start at the top edge. */
  root?: ReactNode;
  leaves: TreeLeaf[];
  flow?: TreeFlow;
  pulse?: boolean;
  height?: number;
  className?: string;
}) {
  const startY = root ? ROOT_H : 0;
  const leafTop = height - LEAF - 22; // room for the label under each circle
  const busY = startY + (leafTop - startY) * 0.45;
  const xs = leaves.map((_, i) => ((i + 0.5) * W) / leaves.length);
  const paths = xs.map((x) => elbow(W / 2, startY, x, busY, leafTop));

  return (
    <div aria-hidden={leaves.every((l) => !l.href)} className={cn("relative w-full", className)} style={{ height }}>
      <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox={`0 0 ${W} ${height}`} preserveAspectRatio="none">
        {paths.map((d, i) => (
          <path
            key={`base-${leaves[i].key}`}
            d={d}
            stroke={leaves[i].active ? "#a855f7" : "var(--border)"}
            strokeOpacity={leaves[i].active ? 0.45 : 1}
            strokeWidth="1.5"
            strokeDasharray="6 6"
            fill="none"
            vectorEffect="non-scaling-stroke"
          />
        ))}
        {flow !== "none" &&
          paths.map((d, i) =>
            leaves[i].active ? <AnimatedLine key={`down-${leaves[i].key}`} path={d} delay={i * 0.35} /> : null,
          )}
        {flow === "both" &&
          paths.map((d, i) =>
            leaves[i].active ? <AnimatedLine key={`up-${leaves[i].key}`} path={d} delay={1 + i * 0.35} reverse /> : null,
          )}
      </svg>

      {root && (
        <div className="absolute top-0 left-1/2 z-10 -translate-x-1/2" style={{ height: ROOT_H }}>
          {pulse && <PulseRings />}
          <div className="relative flex h-full items-center gap-2 rounded-xl bg-violet-500 px-4 text-sm font-semibold whitespace-nowrap text-white shadow-sm">
            {root}
          </div>
        </div>
      )}

      {leaves.map((l, i) => (
        <Leaf key={l.key} leaf={l} style={{ left: `${(xs[i] / W) * 100}%`, top: leafTop }} />
      ))}
    </div>
  );
}

/** Root (x0, y0) → down to the bus → across → down to the leaf, with the block's rounded corners. */
function elbow(x0: number, y0: number, x: number, busY: number, y1: number) {
  const dx = x - x0;
  if (Math.abs(dx) < 1) return `M ${x0} ${y0} L ${x} ${y1}`;
  const r = Math.min(20, Math.abs(dx) / 2, (busY - y0) / 2);
  const s = Math.sign(dx);
  return [
    `M ${x0} ${y0}`,
    `L ${x0} ${busY - r}`,
    `Q ${x0} ${busY} ${x0 + s * r} ${busY}`,
    `L ${x - s * r} ${busY}`,
    `Q ${x} ${busY} ${x} ${busY + r}`,
    `L ${x} ${y1}`,
  ].join(" ");
}

function Leaf({ leaf: l, style }: { leaf: TreeLeaf; style: React.CSSProperties }) {
  const body = (
    <>
      <span
        className={cn(
          "flex items-center justify-center rounded-full border bg-background transition-all",
          l.proposed
            ? cn("border-dashed border-amber-500/70", l.active ? "text-amber-700 dark:text-amber-400" : "text-muted-foreground")
            : l.active
              ? "border-violet-500 text-violet-700 shadow-[0_0_0_4px] shadow-violet-500/15 dark:text-violet-300"
              : "border-border text-muted-foreground",
          l.href && "group-hover:-translate-y-1 group-hover:border-foreground/40",
        )}
        style={{ width: LEAF, height: LEAF }}
      >
        {l.icon}
      </span>
      <span
        className={cn(
          "mt-1 hidden max-w-26 truncate text-center text-[11px] sm:block",
          l.active ? "font-medium text-foreground" : "text-muted-foreground",
        )}
      >
        {l.label}
      </span>
    </>
  );
  const cls = "group absolute z-10 flex -translate-x-1/2 flex-col items-center";
  return l.href ? (
    <Link href={l.href} title={l.label} className={cls} style={style}>
      {body}
    </Link>
  ) : (
    <div title={l.label} className={cls} style={style}>
      {body}
    </div>
  );
}

function AnimatedLine({ path, delay, reverse = false }: { path: string; delay: number; reverse?: boolean }) {
  return (
    <motion.path
      d={path}
      stroke="#a855f7"
      strokeWidth={reverse ? 2 : 3}
      strokeOpacity={reverse ? 0.5 : 1}
      strokeLinecap="round"
      fill="none"
      vectorEffect="non-scaling-stroke"
      initial={{ pathLength: 0.15, pathOffset: reverse ? 1.15 : -0.15, opacity: 0 }}
      animate={{ pathOffset: reverse ? -0.15 : 1.15, opacity: [0, 1, 1, 0] }}
      transition={{ duration: 2, repeat: Infinity, repeatDelay: 0.6, ease: "easeInOut", delay }}
    />
  );
}

function PulseRings() {
  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="absolute border border-violet-300 dark:border-violet-800"
          initial={{ width: "100%", height: "100%", opacity: 0 }}
          animate={{
            width: ["100%", "180%"],
            height: ["100%", "260%"],
            opacity: [0, 0.6, 0],
            borderRadius: ["12px", "40px"],
          }}
          transition={{ duration: 3, repeat: Infinity, delay: i * 1, ease: "linear" }}
        />
      ))}
    </div>
  );
}
