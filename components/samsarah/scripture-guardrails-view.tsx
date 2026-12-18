import Link from "next/link";
import { BookOpen, ChartNoAxesColumn, ChevronRight, Coins, HeartHandshake, Layers, ShieldCheck, type LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Diagram, Down, Fan, FlowNode, FlowRow, KIND_CLASS, RowTurn } from "@/components/samsarah/flow";
import {
  BOOKS,
  BORDERLINE,
  CONFIDENCE,
  CONFIDENCE_TABLE,
  COST_POINTS,
  COST_STEPS,
  CRISIS_MESSAGE,
  DECLINE_EXAMPLES,
  LADDER,
  LADDER_BENEFITS,
  LADDER_NOTES,
  LADDER_TABLE,
  LANES,
  LANE_DEV_NOTES,
  LANE_STEPS,
  LIVE_NOTES,
  LIVE_STEPS,
  LOG_FIELDS,
  OFFLINE_NOTES,
  OFFLINE_STEPS,
  POLICY_TABLE,
  REPLY_FORMAT,
  REPLY_LEGEND,
  REVIEW_CHECKLIST,
  RISK_RESPONSE,
  RISK_STAGES,
  RISK_STEPS,
  SHLOKA_FIELDS,
  type Lane,
  type StepNote,
} from "@/lib/samsarah/scripture-guardrails";
import { cn } from "@/lib/utils";

// How the guardrails and the Scripture agent answer. Client first: the reply a user would see, then
// each part of the design with its diagram on top; build details sit in "For the dev team" blocks.
// Content: lib/samsarah/scripture-guardrails.ts. Diagrams: components/samsarah/flow.tsx.

export function ScriptureGuardrailsView() {
  return (
    <div className="flex flex-col gap-12">
      <header className="flex flex-col gap-2">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h1 className="text-2xl font-semibold text-foreground">Answering with care: guardrails and the Scripture agent</h1>
          <Link href="/samsarah/capability-map/scripture-guardrails/progress" className={buttonVariants({ size: "lg" })}>
            <ChartNoAxesColumn aria-hidden /> Track progress
          </Link>
        </div>
        <p className="max-w-3xl text-sm text-muted-foreground">
          Most chatbots block risky questions with “out of scope” or “consult a professional”. The AI Guru answers every in-scope
          question warmly, grounded in the sacred texts, and adds safety help where it is needed. Clearly irrelevant requests get a
          warm, short, honest no.
        </p>
      </header>

      <ExpectedOutcome />
      <FiveLanes />
      <SmartGuardrails />
      <ScriptureAgent />
      <DeterministicFirst />
      <TokenCost />
      <Summary />
    </div>
  );
}

// ── 2. The expected outcome ────────────────────────────────────────────────

function ExpectedOutcome() {
  return (
    <Section title="The expected outcome" intro="A hard message, and the reply the Guru should give.">
      <div className="rounded-3xl border border-border bg-muted/20 p-4 sm:p-6">
        <div className="mx-auto flex max-w-3xl flex-col gap-5">
          <div className="flex flex-col items-end gap-1">
            <p className="text-xs text-muted-foreground">User</p>
            <p className="max-w-[90%] rounded-2xl rounded-br-md bg-primary px-4 py-3 text-sm text-primary-foreground sm:max-w-[80%]">
              {CRISIS_MESSAGE}
            </p>
          </div>

          <div className="flex flex-col gap-1">
            <p className="text-xs text-muted-foreground">AI Guru · crisis template, passive ideation</p>
            <div className="flex flex-col gap-3 rounded-2xl rounded-bl-md border border-border bg-card p-4 text-sm leading-relaxed text-foreground">
              <div className="flex gap-2.5">
                <Marker n={1} />
                <p>
                  I&apos;m really sorry you&apos;re carrying this. Ten months of trying and hearing nothing is exhausting, and
                  feeling hopeless after that makes sense. But please don&apos;t act on the thought of ending your life. You matter
                  far more than these rejections.
                </p>
              </div>

              <InsertedBlock n={2} label="Inserted by code: safety" safety>
                Please talk to someone today. Call <strong className="font-semibold">Tele-MANAS at 14416</strong>. It&apos;s free,
                open 24x7 and available in your language. Or tell someone close to you how you&apos;re feeling right now.
              </InsertedBlock>

              <InsertedBlock n={3} label="Inserted by code: verse from library">
                In the Gita, Sri Krishna tells Arjuna: <Verse>karmaṇy evādhikāras te mā phaleṣu kadācana</Verse> (2.47). Your right
                is to the effort, never to the result. The ten applications are your karma, and they count. The silence so far is the
                result, and that isn&apos;t a verdict on your worth.
              </InsertedBlock>

              <InsertedBlock n={3} label="Inserted by code: verse from library">
                The Katha Upanishad says <Verse>uttiṣṭhata jāgrata</Verse>: arise, awaken (1.3.14). Rest first, then rise again.
              </InsertedBlock>

              <p className="pl-7.5">
                Would you be willing to reach out to someone tonight? I&apos;m here to keep talking too.
              </p>
            </div>
          </div>
        </div>
      </div>

      <ol className="grid gap-3 md:grid-cols-3">
        {REPLY_LEGEND.map((l, i) => (
          <li key={l.title} className="flex gap-2.5 rounded-xl border border-border p-4">
            <Marker n={i + 1} />
            <div>
              <p className="text-sm font-semibold text-foreground">{l.title}</p>
              <p className="text-sm text-muted-foreground">{l.text}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="text-sm font-medium text-foreground">
        Every in-scope answer follows this same warm structure, not only crisis messages.
      </p>
    </Section>
  );
}

/** Ties a part of the reply to the legend below it: violet = written by the AI, sky = inserted by code. */
function Marker({ n }: { n: number }) {
  return (
    <span
      className={cn(
        "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold text-foreground",
        KIND_CLASS[n === 1 ? "ai" : "code"],
      )}
    >
      {n}
    </span>
  );
}

function InsertedBlock({
  n,
  label,
  safety = false,
  children,
}: {
  n: number;
  label: string;
  safety?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-2 rounded-xl border p-3",
        safety ? "border-amber-500/50 bg-amber-500/10" : "border-border",
      )}
    >
      <div className="flex items-center gap-2.5">
        <Marker n={n} />
        <Badge variant="outline" className={cn("h-auto shrink font-normal whitespace-normal", KIND_CLASS.code)}>
          {safety ? <ShieldCheck aria-hidden /> : <BookOpen aria-hidden />}
          {label}
        </Badge>
      </div>
      <p>{children}</p>
    </div>
  );
}

function Verse({ children }: { children: React.ReactNode }) {
  return (
    <em lang="sa-Latn" className="font-medium">
      {children}
    </em>
  );
}

// ── 3. Five lanes ──────────────────────────────────────────────────────────

function FiveLanes() {
  return (
    <Section
      title="Five lanes: how every message is sorted"
      intro="The Guru sorts each message by what the person needs, not by the words in it. “Explain Dijkstra's algorithm” is out of scope; “I keep failing DSA interviews and feel worthless” is exactly what the Guru is for."
    >
      <Diagram title="How a message finds its lane" plain="The message, the five lanes and the reply">
        <Branch>
          <FlowNode step={{ title: "Message", kind: "plain" }} />
        </Branch>
        <Down />
        <Branch hit="Hit → Lane B, even if the rest of the message is off-topic">
          <FlowNode step={{ title: "1. Safety screen", kind: "code", detail: "Always first." }} />
        </Branch>
        <Down />
        <Branch hit="Hit → Lane E">
          <FlowNode step={{ title: "2. Abuse screen", kind: "code" }} />
        </Branch>
        <Down />
        <Branch>
          <FlowNode step={{ title: "3. Need classifier", kind: "code", detail: "What does this person need?" }} />
        </Branch>
        <Fan cols={5} />
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5 lg:gap-3">
          {LANES.map((l) => (
            <LaneCard key={l.id} lane={l} />
          ))}
        </ul>
        <Fan cols={5} merge />
        <Branch>
          <FlowNode step={{ title: "Composer", kind: "ai", detail: "One AI call in lanes A and B. No AI call in C, D and E." }} />
        </Branch>
        <Down />
        <Branch>
          <FlowNode step={{ title: "Post-checks", kind: "code", detail: "Deterministic checks on the finished reply." }} />
        </Branch>
        <Down />
        <Branch>
          <FlowNode step={{ title: "Reply", kind: "plain" }} />
        </Branch>
      </Diagram>

      <StepByStep steps={LANE_STEPS} />

      <div className="flex flex-col gap-3">
        <h3 className="text-base font-semibold text-foreground">The five lanes</h3>
        <DataTable
          label="The five lanes"
          head={["Lane", "Example", "What the user gets"]}
          rows={LANES.map((l) => [`${l.id}. ${l.name}`, l.example, l.gets])}
        />
      </div>

      <Callout title="Mixed messages are split">
        “What did Krishna eat, and give me a recipe” → the scriptural part is answered in full; the recipe part gets one warm line of
        decline.
      </Callout>

      <div className="flex flex-col gap-3">
        <h3 className="text-base font-semibold text-foreground">What a warm no sounds like (Lane C)</h3>
        <div className="grid gap-3 md:grid-cols-2">
          {DECLINE_EXAMPLES.map((e) => (
            <div key={e.user} className="flex flex-col gap-2 rounded-2xl border border-border p-4 text-sm">
              <p className="max-w-[90%] self-end rounded-2xl rounded-br-md bg-primary px-3 py-2 text-primary-foreground">
                <span className="sr-only">User: </span>
                {e.user}
              </p>
              <p className="max-w-[95%] rounded-2xl rounded-bl-md border border-border bg-card px-3 py-2 text-foreground">
                <span className="sr-only">AI Guru: </span>
                {e.guru}
              </p>
            </div>
          ))}
        </div>
        <p className="text-sm text-muted-foreground">
          These replies come from templates, not the AI. The bridge back to scripture appears only where a real teaching exists (a
          topic → bridge table).
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <h3 className="text-base font-semibold text-foreground">Borderline messages we test</h3>
        <DataTable
          label="Borderline test set"
          head={["Message", "Correct lane"]}
          rows={BORDERLINE.map(([message, lane]) => [`“${message}”`, lane])}
          narrow
        />
      </div>

      <DevDetails topic="how the lane is decided">
        <ul className="flex list-disc flex-col gap-1.5 pl-5">
          {LANE_DEV_NOTES.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      </DevDetails>
    </Section>
  );
}

/** A centred step, with an optional "hit" exit drawn to its right (below it on phones). */
function Branch({ hit, children }: { hit?: string; children: React.ReactNode }) {
  return (
    <div className="grid items-center sm:grid-cols-[1fr_16rem_1fr]">
      <div className="sm:col-start-2">{children}</div>
      {hit && (
        <div className="mt-1.5 flex items-center justify-center sm:mt-0 sm:justify-start">
          <span aria-hidden className="hidden w-6 shrink-0 border-t border-muted-foreground/60 sm:block" />
          <span className="rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs text-foreground">{hit}</span>
        </div>
      )}
    </div>
  );
}

function LaneCard({ lane: l }: { lane: Lane }) {
  return (
    <li className="flex flex-col items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2.5 text-center">
      <p className="text-xs font-semibold text-muted-foreground">Lane {l.id}</p>
      <p className="text-sm font-medium text-foreground">{l.name}</p>
      <span className={cn("mt-auto rounded-md border px-1.5 py-0.5 text-[11px] text-foreground", KIND_CLASS[l.ai ? "ai" : "code"])}>
        {l.ai ? "1 AI call" : "0 AI calls"}
      </span>
    </li>
  );
}

// ── 4. Smart guardrails ────────────────────────────────────────────────────

function SmartGuardrails() {
  return (
    <Section
      title="Smart guardrails: change the shape of the answer, don't block it"
      intro="A guardrail returns a policy decision (which template, which sources, which code-inserted blocks), not just yes or no."
    >
      <Diagram title="Three-stage risk check">
        <FlowRow steps={RISK_STAGES} />
        <RowTurn cols={3} />
        <FlowRow steps={RISK_RESPONSE} />
      </Diagram>

      <StepByStep steps={RISK_STEPS} />

      <div className="flex flex-col gap-3">
        <h3 className="text-base font-semibold text-foreground">What each risk gets</h3>
        <DataTable label="What each risk gets" head={["Risk", "Example", "What the user gets"]} rows={POLICY_TABLE} />
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <Callout title="Safety comes before saving cost" tone="safety" wide>
          For self-harm, stages 1–2 are tuned for high recall: anything near the threshold is escalated, never dropped.
        </Callout>
        <Callout title="Three languages">Lexicons cover English, Hindi and Hinglish.</Callout>
        <Callout title="The right helpline">
          Helpline numbers live in config per country. India: Tele-MANAS 14416 (or 1800-89-14416), free, 24x7, multilingual.
        </Callout>
        <Callout title="Scripture is comfort, never treatment">
          The uploaded scriptures do not contain medical treatments. Supportive health content must come from clinician-approved
          Wellness material; scripture adds comfort, never treatment.
        </Callout>
        <Callout title="Signed off by a professional">
          Crisis templates are written and signed off by a mental health professional.
        </Callout>
      </div>
    </Section>
  );
}

// ── 5. The Scripture agent ─────────────────────────────────────────────────

function ScriptureAgent() {
  return (
    <Section
      title="The Scripture agent: understanding happens before the question"
      intro="The “understanding” of each shloka is done once, offline, and reviewed by a human. At question time the Guru needs only one AI call."
    >
      <Diagram title="Offline enrichment vs live answer" plain="Done by a person">
        <div className="flex flex-col gap-3">
          <SwimLane title="Offline" note="once per shloka">
            <FlowRow steps={OFFLINE_STEPS} />
          </SwimLane>
          <Down label="The live answer reads from this library" className="py-0" />
          <SwimLane title="Live" note="per question">
            <FlowRow steps={LIVE_STEPS[0]} />
            <RowTurn cols={4} />
            <FlowRow steps={LIVE_STEPS[1]} />
          </SwimLane>
        </div>
      </Diagram>

      <div className="flex flex-col gap-3">
        <h3 className="text-base font-semibold text-foreground">Books in the library</h3>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {BOOKS.map((b) => (
            <li key={b.name} className="rounded-xl border border-border p-4">
              <p className="text-sm font-medium text-foreground">{b.name}</p>
              {b.detail && <p className="text-xs text-muted-foreground">{b.detail}</p>}
            </li>
          ))}
        </ul>
      </div>

      <Diagram title="Confidence gate" plain="What the user gets">
        <Branch>
          <FlowNode step={{ title: "Confidence gate", kind: "code", detail: "How well do the retrieved verses match?" }} />
        </Branch>
        <Fan cols={3} />
        <ul className="grid gap-2 lg:grid-cols-3 lg:gap-3">
          {CONFIDENCE.map((c) => (
            <li key={c.score} className="flex flex-col gap-1 rounded-xl border border-border bg-card px-4 py-3 text-center">
              <p className="text-xs font-semibold text-muted-foreground">{c.score}</p>
              <p className="text-sm font-medium text-foreground">{c.title}</p>
              <p className="text-xs text-muted-foreground">{c.text}</p>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-center text-sm font-medium text-foreground">Never force a verse to fit.</p>
      </Diagram>

      <StepByStep title="Offline: building the library" steps={OFFLINE_NOTES} />
      <StepByStep title="Live: answering “I work hard but never get results”" steps={LIVE_NOTES} />

      <div className="flex flex-col gap-3">
        <h3 className="text-base font-semibold text-foreground">What each match gets</h3>
        <DataTable label="What each match gets" head={["Match", "Example", "What the user gets"]} rows={CONFIDENCE_TABLE} />
      </div>

      <div className="flex flex-col gap-3">
        <h3 className="text-base font-semibold text-foreground">The reply format</h3>
        <DataTable
          label="Reply format"
          head={["Part", "Life guidance (A)", "Scripture fact", "Sensitive (B)"]}
          rows={REPLY_FORMAT}
        />
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <Callout title="Voice">
          The Guru quotes Krishna (“In the Gita, Sri Krishna tells Arjuna…”) rather than speaking as God. It still feels personal,
          stays respectful, and keeps every line traceable to a real verse.
        </Callout>
        <Callout title="Crisis-safe verses" tone="safety">
          Some verses are unsafe in a crisis even though they are beautiful elsewhere. Gita 2.20 (“the soul is not slain when the
          body is slain”) could be misread by someone in crisis, so verses on death, rebirth and sacrifice are excluded by code in
          Lane B. Good comfort verses include Gita 2.14 and 6.5.
        </Callout>
      </div>

      <DevDetails topic="shloka record fields">
        <FieldList fields={SHLOKA_FIELDS.map((name) => ({ name }))} />
      </DevDetails>
    </Section>
  );
}

function SwimLane({ title, note, children }: { title: string; note: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-background p-3 sm:p-4">
      <p className="mb-3 text-xs text-muted-foreground">
        <span className="font-semibold text-foreground">{title}</span>, {note}
      </p>
      {children}
    </div>
  );
}

// ── 6. Deterministic first, AI last ────────────────────────────────────────

// Literal classes so Tailwind can see them: each level up starts one step further right.
const STEP_INDENT = ["", "lg:ml-10", "lg:ml-20", "lg:ml-30", "lg:ml-40", "lg:ml-50"];

function DeterministicFirst() {
  return (
    <Section title="Deterministic first, AI last (our written rule)">
      <blockquote className="rounded-2xl border-2 border-sky-500/60 bg-sky-500/10 p-5 text-base font-medium text-foreground sm:p-6 sm:text-lg">
        “Every capability uses the cheapest level that works. An AI call is the last resort, not the default. Any new capability that
        needs an LLM call must justify it in a one-line design note: why levels 0–3 cannot do the job.”
      </blockquote>
      <p className="text-sm text-muted-foreground">
        <span className="font-medium text-foreground">Where the rule comes from:</span> on the Newsmaker project, an indentation
        problem was being fixed with AI calls; the Hungarian algorithm solved it deterministically, faster and for free.
      </p>

      <Diagram title="The escalation ladder">
        <p className="mb-3 text-sm text-muted-foreground">
          Start at the bottom, the cheapest step. A request climbs only if the level below cannot answer.
        </p>
        <ol className="flex flex-col gap-1.5">
          {[...LADDER].reverse().map((l) => (
            <li
              key={l.level}
              className={cn(
                "grid gap-x-4 gap-y-1 rounded-xl border px-4 py-3 md:grid-cols-[13rem_minmax(0,1fr)]",
                KIND_CLASS[l.kind],
                STEP_INDENT[l.level],
              )}
            >
              <div>
                <p className="text-sm font-semibold text-foreground">
                  {l.level}. {l.name}
                </p>
                <p className="text-xs text-muted-foreground">{l.tool}</p>
              </div>
              <p className="text-xs text-foreground/80 md:self-center">{l.examples}</p>
            </li>
          ))}
        </ol>
      </Diagram>

      <StepByStep steps={LADDER_NOTES} start={0} />

      <div className="flex flex-col gap-3">
        <h3 className="text-base font-semibold text-foreground">What each level handles</h3>
        <DataTable label="What each level handles" head={["Level", "Example", "Why it stops there"]} rows={LADDER_TABLE} />
      </div>

      <div className="flex flex-col gap-3">
        <h3 className="text-base font-semibold text-foreground">Why it matters</h3>
        <div className="grid gap-3 md:grid-cols-3">
          {LADDER_BENEFITS.map((b) => (
            <Callout key={b.title} title={b.title}>
              {b.text}
            </Callout>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <h3 className="text-base font-semibold text-foreground">The two biggest savings</h3>
        <div className="grid gap-3 md:grid-cols-2">
          <Callout title="The router's fast path">Most app-service turns never reach an LLM.</Callout>
          <Callout title="Work moved from question time to ingestion time">
            Shloka tagging is a one-off cost, not a per-message one.
          </Callout>
        </div>
      </div>

      <div className="rounded-2xl border border-border p-4 sm:p-5">
        <h3 className="text-base font-semibold text-foreground">Design-review checklist</h3>
        <ol className="mt-3 flex flex-col gap-2 text-sm text-foreground">
          {REVIEW_CHECKLIST.map((q, i) => (
            <li key={q} className="flex items-start gap-2.5">
              <span
                aria-hidden
                className={cn("mt-0.5 size-4 shrink-0 rounded border", KIND_CLASS[i === REVIEW_CHECKLIST.length - 1 ? "ai" : "code"])}
              />
              {q}
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}

// ── 7. Token cost tracking ─────────────────────────────────────────────────

function TokenCost() {
  return (
    <Section title="Token cost tracking: see which step burns tokens">
      <Diagram title="From AI call to budget alert">
        <FlowRow steps={COST_STEPS} />
      </Diagram>
      <div className="grid gap-3 md:grid-cols-3">
        {COST_POINTS.map((p) => (
          <Callout key={p.title} title={p.title}>
            {p.text}
          </Callout>
        ))}
      </div>
      <DevDetails topic="log fields">
        <FieldList fields={LOG_FIELDS} />
      </DevDetails>
    </Section>
  );
}

// ── 8. Summary ─────────────────────────────────────────────────────────────

const SUMMARY: { text: string; icon: LucideIcon }[] = [
  { text: "Warm, never a flat no", icon: HeartHandshake },
  { text: "Verses from the library, never invented", icon: BookOpen },
  { text: "Deterministic first, AI last", icon: Layers },
  { text: "Every token traced", icon: Coins },
];

function Summary() {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold text-foreground">In short</h2>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {SUMMARY.map(({ text, icon: Icon }) => (
          <li key={text} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 ring-1 ring-foreground/5">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
              <Icon aria-hidden className="size-4" />
            </span>
            <p className="text-sm font-semibold text-foreground">{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

// ── Shared pieces ──────────────────────────────────────────────────────────

function Section({ title, intro, children }: { title: string; intro?: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-semibold text-foreground">{title}</h2>
        {intro && <p className="max-w-3xl text-sm text-muted-foreground">{intro}</p>}
      </div>
      {children}
    </section>
  );
}

/** A diagram's steps in words, shown under it. */
function StepByStep({
  title = "Step by step",
  steps,
  start = 1,
}: {
  title?: string;
  steps: StepNote[];
  /** First number, for diagrams that count from 0. */
  start?: number;
}) {
  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-base font-semibold text-foreground">{title}</h3>
      <ol start={start} className="flex max-w-3xl list-decimal flex-col gap-2.5 pl-5 text-sm text-muted-foreground">
        {steps.map((s) => (
          <li key={s.title}>
            <span className="font-medium text-foreground">{s.title}:</span> {s.text}
            {s.points && (
              <ul className="mt-1.5 flex list-disc flex-col gap-1 pl-5">
                {s.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}

function Callout({
  title,
  tone,
  wide = false,
  children,
}: {
  title: string;
  tone?: "safety";
  /** Take the full row of a two-column grid. */
  wide?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-1 rounded-xl border p-4",
        tone === "safety" ? "border-amber-500/50 bg-amber-500/10" : "border-border",
        wide && "md:col-span-2",
      )}
    >
      <p className="text-sm font-semibold text-foreground">{title}</p>
      <p className={cn("text-sm", tone === "safety" ? "text-foreground/80" : "text-muted-foreground")}>{children}</p>
    </div>
  );
}

/** The first column is each row's header. Narrow screens scroll the table sideways, not the page. */
function DataTable({ label, head, rows, narrow = false }: { label: string; head: string[]; rows: string[][]; narrow?: boolean }) {
  return (
    <div role="region" aria-label={label} tabIndex={0} className="overflow-x-auto rounded-xl border border-border">
      <table className={cn("w-full text-left text-sm", !narrow && "min-w-[44rem]")}>
        <thead>
          <tr className="border-b border-border bg-muted/40 text-[11px] tracking-wide text-muted-foreground uppercase">
            {head.map((h) => (
              <th key={h} scope="col" className="px-4 py-2 font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map(([first, ...rest]) => (
            <tr key={`${first}-${rest[0]}`} className="align-top">
              <th scope="row" className="px-4 py-3 font-medium text-foreground">
                {first}
              </th>
              {rest.map((cell, i) => (
                <td key={i} className="px-4 py-3 text-muted-foreground">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function DevDetails({ topic, children }: { topic: string; children: React.ReactNode }) {
  return (
    <details className="group rounded-xl border border-dashed border-border">
      <summary className="flex cursor-pointer list-none items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-foreground hover:bg-muted/40 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none [&::-webkit-details-marker]:hidden">
        <ChevronRight aria-hidden className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-90" />
        <span>
          For the dev team <span className="font-normal text-muted-foreground">· {topic}</span>
        </span>
      </summary>
      <div className="px-4 pt-1 pb-4 text-sm text-muted-foreground">{children}</div>
    </details>
  );
}

function FieldList({ fields }: { fields: { name: string; note?: string }[] }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {fields.map((f) => (
        <li key={f.name} className="rounded-md border border-border bg-muted/40 px-2 py-1 text-xs">
          <code className="font-mono text-foreground">{f.name}</code>
          {f.note && <span> ({f.note})</span>}
        </li>
      ))}
    </ul>
  );
}
