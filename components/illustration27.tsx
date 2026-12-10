"use client";

/**
 * shadcnuikit illustration27 (the audio waveform). Two modes:
 * - no `analyser`: the block's own looping animation;
 * - with `analyser` (a live microphone, e.g. Athena's voice input): each bar follows the real
 *   input level, shaped by the block's bar heights, so it shows whether the mic actually hears
 *   you. Bars are set straight on the DOM each frame; nothing re-renders.
 * `height` scales the block down (it is 80px tall as shipped) for use inside an input bar.
 */
import { useEffect, useRef, type RefObject } from "react";
import { motion } from "motion/react";

const MAX_HEIGHT = 80;

const BAR_DATA = [
  { h: 0.3, dur: 0.82, delay: 0.1 },
  { h: 0.44, dur: 0.95, delay: 0.42 },
  { h: 0.57, dur: 0.72, delay: 0.68 },
  { h: 0.69, dur: 1.05, delay: 0.23 },
  { h: 0.79, dur: 0.88, delay: 0.55 },
  { h: 0.88, dur: 0.76, delay: 0.8 },
  { h: 0.94, dur: 0.91, delay: 0.33 },
  { h: 0.98, dur: 0.66, delay: 0.6 },
  { h: 1.0, dur: 0.83, delay: 0.15 },
  { h: 0.98, dur: 0.97, delay: 0.45 },
  { h: 0.94, dur: 0.71, delay: 0.72 },
  { h: 0.87, dur: 0.86, delay: 0.28 },
  { h: 0.77, dur: 0.93, delay: 0.5 },
  { h: 0.63, dur: 0.78, delay: 0.82 },
  { h: 0.49, dur: 0.84, delay: 0.35 },
  { h: 0.33, dur: 0.73, delay: 0.62 },
  { h: 0.19, dur: 0.9, delay: 0.18 },
  { h: 0.1, dur: 0.81, delay: 0.44 },
  { h: 0.07, dur: 0.74, delay: 0.7 },
  { h: 0.04, dur: 0.88, delay: 0.25 },
];

function lerpColor(
  a: [number, number, number],
  b: [number, number, number],
  t: number,
): string {
  const r = Math.round(a[0] + (b[0] - a[0]) * t);
  const g = Math.round(a[1] + (b[1] - a[1]) * t);
  const bl = Math.round(a[2] + (b[2] - a[2]) * t);
  return `rgb(${r},${g},${bl})`;
}

const BLUE: [number, number, number] = [91, 108, 246];
const VIOLET: [number, number, number] = [155, 89, 245];
const PINK: [number, number, number] = [224, 75, 154];

function getColor(index: number): string {
  const t = index / (BAR_DATA.length - 1);
  if (t < 0.5) return lerpColor(BLUE, VIOLET, t * 2);
  return lerpColor(VIOLET, PINK, (t - 0.5) * 2);
}

export default function Waveform({
  analyser,
  height = MAX_HEIGHT,
}: {
  analyser?: RefObject<AnalyserNode | null>;
  height?: number;
}) {
  const scale = height / MAX_HEIGHT;
  const bars = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (!analyser) return;
    let raf = 0;
    let data: Uint8Array<ArrayBuffer> | null = null;
    const draw = () => {
      const node = analyser.current;
      if (node) {
        if (!data || data.length !== node.frequencyBinCount)
          data = new Uint8Array(node.frequencyBinCount);
        node.getByteFrequencyData(data);
        // Speech sits in the lower bins; spread those across the bars.
        const span = Math.max(
          1,
          Math.floor((data.length * 0.4) / BAR_DATA.length),
        );
        for (let i = 0; i < BAR_DATA.length; i++) {
          const el = bars.current[i];
          if (!el) continue;
          let sum = 0;
          for (let j = 0; j < span; j++) sum += data[i * span + j];
          const level = Math.min(1, sum / span / 160);
          el.style.transform = `scaleY(${Math.max(0.15, level)})`;
        }
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [analyser]);

  return (
    <div
      aria-hidden="true"
      className="flex items-center justify-center overflow-hidden"
      style={{ height }}
    >
      <div className="flex items-center" style={{ gap: Math.max(2, 8 * scale) }}>
        {BAR_DATA.map((bar, i) => {
          const naturalH = Math.round(bar.h * MAX_HEIGHT);
          const maxH = Math.max(naturalH, 20) * scale;
          const minH = Math.max(3 * scale, maxH * 0.15);
          const midH = maxH * 0.55;
          const style = {
            width: Math.max(2, 7 * scale),
            height: maxH,
            backgroundColor: getColor(i),
          };
          return analyser ? (
            <div
              key={i}
              ref={(el) => {
                bars.current[i] = el;
              }}
              className="rounded-full transition-transform duration-75"
              style={{ ...style, transform: "scaleY(0.15)" }}
            />
          ) : (
            <motion.div
              key={i}
              className="rounded-full"
              style={style}
              animate={{ scaleY: [1, minH / maxH, midH / maxH, 1] }}
              transition={{
                duration: bar.dur,
                repeat: Infinity,
                ease: "easeInOut",
                delay: bar.delay,
                times: [0, 0.4, 0.7, 1],
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
