import { modulesOf, type Capability } from "@/lib/samsarah/capabilities";

/**
 * The sources a set of capabilities cites, for a row or card summary: BRD modules first (in
 * order), then other tags. "AI Vision · Section N" collapses to "AI Vision" here to keep the
 * summary short — each capability still shows its exact section in the dialog.
 */
export function sourceLabel(caps: Capability[]): string {
  const others = [
    ...new Set(
      caps
        .map((c) => c.module)
        .filter((m) => !/^M\d+$/.test(m))
        .map((m) => (m.startsWith("AI Vision") ? "AI Vision" : m)),
    ),
  ].sort();
  return [...modulesOf(caps), ...others].join(", ");
}
