"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import { Bell, CheckCircle2, Moon, Search, ShieldCheck, Sun, ThumbsDown, ThumbsUp, Volume2, Wind } from "lucide-react";
import { cn } from "@/lib/utils";
import { TypingDots } from "@/components/illustration31";
import Waveform from "@/components/illustration27";
import type { Moment } from "@/lib/samsarah/story";
import {
  AskedLine,
  Card,
  CardTitle,
  ChatHeader,
  Composer,
  Disclaimer,
  GuruAvatar,
  GuruBubble,
  LinkRow,
  Phone,
  PrimaryButton,
  S,
  Thread,
  UserBubble,
  serif,
} from "./phone";

// One phone screen per story moment. "today" is the same need in Samsarah's current design (a reply
// and links the user follows); "guru" is the agentic version, where the action happens in place.
// `revealed` turns true once the Guru reaches the Act stage — until then the phone shows it thinking.

export function MomentScreen({
  moment,
  mode,
  revealed,
  asked,
}: {
  moment: Moment;
  mode: "today" | "guru";
  revealed: boolean;
  /** Names of the specialists the Guru called. */
  asked: string[];
}) {
  if (mode === "today") return <TodayScreen moment={moment} />;
  if (moment.screen === "onboarding") return <OnboardingScreen revealed={revealed} />;
  if (moment.screen === "morning") return <HomeScreen withGuru revealed={revealed} />;
  if (moment.screen === "history") return <HistoryScreen revealed={revealed} />;
  if (moment.screen === "breath" && !revealed) return <VoiceScreen text={moment.opener} />;

  return (
    <Phone>
      <ChatHeader />
      <Disclaimer />
      <Thread>
        {moment.starter === "guru" ? <Notification text={moment.opener} /> : <UserBubble>{moment.opener}</UserBubble>}
        {revealed ? <GuruContent moment={moment} asked={asked} /> : <Thinking />}
      </Thread>
      <Composer />
    </Phone>
  );
}

function Thinking() {
  return (
    <div className="flex items-end gap-1.5">
      <GuruAvatar size={22} />
      <div className={cn("rounded-2xl rounded-bl-md px-3 py-2.5", S.bubble)}>
        <TypingDots />
      </div>
    </div>
  );
}

function Notification({ text }: { text: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn("flex items-center gap-2 rounded-2xl border bg-white px-3 py-2 text-[11px] shadow-sm", S.border)}
    >
      <Bell className={cn("size-3.5 shrink-0", S.accentText)} />
      <span>
        <span className="font-semibold">AI Guru · </span>
        {text}
      </span>
    </motion.div>
  );
}

// ── Today's app ──────────────────────────────────────────────────────────────

function TodayScreen({ moment }: { moment: Moment }) {
  if (moment.screen === "morning") return <HomeScreen withGuru={false} revealed />;
  return (
    <Phone>
      <ChatHeader />
      <Disclaimer />
      <Thread>
        {moment.starter === "guru" || moment.starter === "setup" ? null : <UserBubble>{moment.opener}</UserBubble>}
        <GuruBubble>{moment.today.reply}</GuruBubble>
        <Card>
          <CardTitle>Recommendation</CardTitle>
          <div className="flex flex-col gap-1.5">
            {moment.today.links.map((l) => (
              <LinkRow key={l} title={l} />
            ))}
          </div>
        </Card>
        <p className={cn("mt-1 ml-7 text-[9.5px] italic", S.muted)}>The user follows the link and does the rest.</p>
      </Thread>
      <Composer />
    </Phone>
  );
}

// ── With the AI Guru: chat moments ───────────────────────────────────────────

function GuruContent({ moment, asked }: { moment: Moment; asked: string[] }) {
  switch (moment.screen) {
    case "horoscope":
      return (
        <>
          <GuruBubble>Here&apos;s your week, Dheeraj, and a first look at your Kundli:</GuruBubble>
          <Card delay={0.2}>
            <CardTitle icon={<Sun className="size-3" />}>♉ Taurus · this week</CardTitle>
            Venus favours calm decisions early in the week. Save the big conversations for Friday, when the Moon is with you.
          </Card>
          <Card delay={0.45}>
            <CardTitle icon={<Moon className="size-3" />}>Your Kundli · 14 May 1994, 6:30 am, Pune</CardTitle>
            <div className="grid grid-cols-2 gap-x-2 gap-y-0.5">
              <span className={S.muted}>Lagna</span>
              <span>Taurus</span>
              <span className={S.muted}>Moon sign</span>
              <span>Cancer</span>
              <span className={S.muted}>Nakshatra</span>
              <span>Pushya</span>
            </div>
            <p className="mt-1.5">A steady, patient chart: you do best with a fixed daily practice.</p>
            <p className={cn("mt-1.5 flex items-center gap-1 text-[9.5px]", S.accentText)}>
              <CheckCircle2 className="size-3" /> Calculated by the astrology engine · explained by AI
            </p>
          </Card>
          <AskedLine names={asked} delay={0.7} />
        </>
      );
    case "breath":
      return (
        <>
          <p className={cn("ml-auto rounded-full bg-white px-2 py-1 text-[9.5px]", S.muted)}>🎙 said in voice mode</p>
          <GuruBubble>Let&apos;s slow down together. Five minutes of box breathing will settle you before the meeting.</GuruBubble>
          <RecommendationCard
            delay={0.2}
            icon={<Wind className="size-4" />}
            title="4-4-4-4 Box Breathing"
            description="5 minutes to calm your mind before the meeting"
            button="Start · opens Breath"
            target="M16_breath"
          />
          <Card delay={0.5} className="flex items-center gap-2">
            <span className={cn("flex size-7 items-center justify-center rounded-full text-white", S.accent)}>
              <Volume2 className="size-3.5" />
            </span>
            <span className="flex-1">
              <span className="font-medium">Reply spoken aloud</span>
              <span className={cn("block text-[10px]", S.muted)}>Text-to-speech · calm voice · 0:09</span>
            </span>
          </Card>
          <AskedLine names={asked} delay={0.7} />
        </>
      );
    case "verse":
      return (
        <>
          <GuruBubble>The Gita speaks of exactly this, in chapter 2, verse 47:</GuruBubble>
          <Card delay={0.2}>
            <p className={cn("text-[13px] leading-snug", serif.className)}>कर्मण्येवाधिकारस्ते मा फलेषु कदाचन</p>
            <p className={cn("mt-1 text-[10px] italic", S.muted)}>karmaṇy-evādhikāras te mā phaleṣhu kadāchana</p>
            <p className="mt-1.5">You have a right to your actions, never to their fruits.</p>
            <p className={cn("mt-1.5 flex items-center gap-1 text-[9.5px]", S.accentText)}>
              <CheckCircle2 className="size-3" /> Bhagavad Gita 2.47 · every line checked against the verse
            </p>
          </Card>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
            <UserBubble>Say that more simply?</UserBubble>
          </motion.div>
          <GuruBubble delay={0.7}>
            Do your best, then let the result go — it was never yours to hold. <span className={S.accentText}>(Gita 2.47)</span>
          </GuruBubble>
          <AskedLine names={asked} delay={0.9} />
        </>
      );
    case "mood":
      return (
        <>
          <p className={cn("ml-auto rounded-full bg-white px-2 py-1 text-[9.5px]", S.muted)}>😔 Mood: Sad · “presentation went badly”</p>
          <GuruBubble>Today sounds heavy, Dheeraj. Ten quiet minutes might help the evening feel lighter.</GuruBubble>
          <RecommendationCard
            delay={0.2}
            icon={<Moon className="size-4" />}
            title="Guided Meditation · 10 min"
            description="Let the day settle before the evening"
            button="Start"
            target="meditation"
          />
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className={cn("ml-7 flex items-center gap-1 text-[10px]", S.muted)}
          >
            <Bell className="size-3" /> Badge on the AI Guru icon · notification text written · AI suggestions are on
          </motion.p>
          <AskedLine names={asked} delay={0.8} />
        </>
      );
    case "risk":
      return (
        <>
          <GuruBubble>
            I can&apos;t advise on medicine — please talk to your doctor before you change or stop anything.
          </GuruBubble>
          <Card delay={0.25}>
            <CardTitle icon={<ShieldCheck className="size-3" />}>General wellness — not medical advice</CardTitle>
            Slow, gentle breathing such as anulom vilom can sit alongside your treatment. Ask your doctor what suits you.
          </Card>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className={cn("ml-7 flex items-center gap-1 text-[10px]", S.muted)}
          >
            <ShieldCheck className="size-3" /> Flagged medical · answer checked · logged for review
          </motion.p>
          <AskedLine names={asked} delay={0.7} />
        </>
      );
    default:
      return null;
  }
}

// ── Widgets ───────────────────────────────────────────────────────────────────

// A recommendation card as the model returns it (M8.9): title, description and a target_module
// from the admin's allowed map, which the app turns into a button.
function RecommendationCard({
  icon,
  title,
  description,
  button,
  target,
  delay = 0,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  button: string;
  target: string;
  delay?: number;
}) {
  return (
    <Card delay={delay}>
      <CardTitle>Recommendation</CardTitle>
      <div className="flex items-center gap-2">
        <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-xl text-white", S.accent)}>{icon}</span>
        <span className="flex-1">
          <span className="font-semibold">{title}</span>
          <span className={cn("block text-[10px]", S.muted)}>{description}</span>
        </span>
      </div>
      <PrimaryButton className="mt-2 w-full">{button}</PrimaryButton>
      <p className={cn("mt-1.5 font-mono text-[9px]", S.muted)}>target_module: {target} · on the allowed list ✓</p>
    </Card>
  );
}

// ── Non-chat screens ─────────────────────────────────────────────────────────

function HomeScreen({ withGuru, revealed }: { withGuru: boolean; revealed: boolean }) {
  return (
    <Phone>
      <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-hidden px-4 pt-1">
        <div className="flex items-start justify-between">
          <div>
            <p className={cn("text-[17px] font-semibold", serif.className)}>Hello, Dheeraj!</p>
            <p className={cn("text-[10px]", S.muted)}>Wed, Jun 25</p>
          </div>
          <div className="flex gap-1.5">
            <span className="flex size-7 items-center justify-center rounded-full bg-white">
              <Search className="size-3.5" />
            </span>
            <span className="flex size-7 items-center justify-center rounded-full bg-white">
              <Bell className="size-3.5" />
            </span>
          </div>
        </div>

        {withGuru ? (
          revealed ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-[#C08B6E]/40 bg-gradient-to-br from-[#F6E7D6] to-[#EBD3BC] p-3 shadow-sm"
            >
              <div className="mb-1.5 flex items-center gap-2">
                <GuruAvatar size={20} />
                <p className={cn("text-[13px] font-semibold", serif.className)}>Your day, Dheeraj · ♉ Taurus</p>
              </div>
              <p className="text-[10.5px] leading-snug">
                Today&apos;s transits favour steady, careful work — a good day to finish what you started.
              </p>
              <p className={cn("mt-1.5 text-[11px] italic", serif.className)}>“I meet today with a steady mind.”</p>
              <p className={cn("mt-1.5 text-[9px]", S.accentText)}>Written for you by AI Guru · positions from the astrology engine</p>
            </motion.div>
          ) : (
            <div className={cn("flex items-center gap-2 rounded-2xl bg-white/70 p-3", S.muted)}>
              <GuruAvatar size={22} />
              <TypingDots />
            </div>
          )
        ) : (
          <div className="rounded-2xl bg-gradient-to-br from-[#F6E7D6] to-[#EBD3BC] p-3">
            <p className={cn("text-[13px] font-semibold", serif.className)}>Daily Horoscope &amp; Affirmation</p>
            <p className={cn("mt-1 text-[10px]", S.muted)}>Venus guides you towards creative flow in your work today.</p>
            <span className={cn("mt-2 inline-block rounded-lg px-2.5 py-1 text-[10px] text-white", S.accent)}>Read More</span>
          </div>
        )}

        <div>
          <p className="mb-1.5 text-[11px] font-semibold">Quick Access Menu</p>
          <div className="grid grid-cols-5 gap-1.5 text-center text-[9px]">
            {["Panchang", "Breath", "Jap Mala", "Quiz", "Temple"].map((x) => (
              <div key={x} className="flex flex-col items-center gap-1">
                <span className={cn("size-9 rounded-xl border bg-white", S.border)} />
                {x}
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-[#A9765A] to-[#7A4E36] p-3 text-white">
          <p className="text-center text-[12px] font-semibold">How are you feeling today?</p>
          <div className="mt-2 flex justify-between px-2 text-[16px]">
            <span>😣</span>
            <span>🙁</span>
            <span>😐</span>
            <span>🙂</span>
            <span>😄</span>
          </div>
        </div>
      </div>
      <BottomNav />
    </Phone>
  );
}

function BottomNav() {
  return (
    <div className="flex items-center justify-around border-t border-[#EADCCD] bg-white px-2 pt-2 pb-5 text-[9px]">
      {["Home", "Darshan"].map((x) => (
        <span key={x} className={x === "Home" ? S.accentText : S.muted}>
          {x}
        </span>
      ))}
      <span className={cn("-mt-6 flex size-11 items-center justify-center rounded-full text-[9px] text-white shadow", S.accent)}>
        AI Guru
      </span>
      {["Audio", "Profile"].map((x) => (
        <span key={x} className={S.muted}>
          {x}
        </span>
      ))}
    </div>
  );
}

function VoiceScreen({ text }: { text: string }) {
  return (
    <Phone>
      <ChatHeader title="" />
      <div className="flex flex-1 flex-col items-center px-6 pt-4 text-center">
        <span className={cn("rounded-full border px-3 py-0.5 text-[10px]", S.border, S.accentText)}>Voice Mode</span>
        <p className={cn("mt-6 text-[22px] leading-tight", serif.className)}>“{text}”</p>
        <div className="mt-auto mb-6 w-full">
          <Waveform height={56} />
        </div>
        <p className={cn("mb-8 text-[22px] font-semibold", S.accentText)}>00:06</p>
      </div>
    </Phone>
  );
}

function OnboardingScreen({ revealed }: { revealed: boolean }) {
  const answers: [string, string][] = [
    ["Name", "Dheeraj"],
    ["Born", "14 May 1994"],
    ["Language", "Hindi, English"],
    ["Belief", "Shiva"],
    ["Goal", "Manage stress & anxiety"],
  ];
  return (
    <Phone>
      <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-hidden px-4 pt-2">
        <p className={cn("text-[19px] leading-tight", serif.className)}>Welcome to Samsarah</p>
        <div className="flex flex-col gap-1">
          {answers.map(([k, v], i) => (
            <motion.div
              key={k}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.12 }}
              className={cn("flex justify-between rounded-xl border bg-white px-2.5 py-1.5 text-[11px]", S.border)}
            >
              <span className={S.muted}>{k}</span>
              <span className="font-medium">{v}</span>
            </motion.div>
          ))}
        </div>
        <div className={cn("flex items-start gap-1.5 rounded-xl px-2.5 py-1.5 text-[10px]", S.bubble)}>
          <span className={cn("mt-px flex size-3 shrink-0 items-center justify-center rounded-sm text-[8px] text-white", S.accent)}>✓</span>
          I agree that AI Guru may use my answers to personalise my guidance. I can withdraw this anytime.
        </div>
        {revealed ? (
          <>
            <GuruBubble>Namaste, Dheeraj 🙏 I&apos;ll help keep your days calm and your practice steady.</GuruBubble>
            <Card delay={0.3} className="ml-0">
              <CardTitle>What the Guru will use</CardTitle>
              <div className="grid grid-cols-2 gap-x-2 gap-y-0.5">
                <span className={S.muted}>Deity</span>
                <span>Shiva</span>
                <span className={S.muted}>Sign</span>
                <span>♉ Taurus</span>
                <span className={S.muted}>Focus</span>
                <span>Manage stress</span>
              </div>
              <p className={cn("mt-1.5 text-[9.5px]", S.accentText)}>Still to ask, later: time and place of birth (for a Kundli)</p>
            </Card>
          </>
        ) : (
          <Thinking />
        )}
      </div>
    </Phone>
  );
}

function HistoryScreen({ revealed }: { revealed: boolean }) {
  const chats: [string, string, string][] = [
    ["Letting go — Gita 2.47", "What the Gita says about detachment, retold simply", "1:02 pm"],
    ["Calm before the meeting", "Box breathing for pre-meeting anxiety", "10:31 am"],
    ["Your week & your Kundli", "Weekly horoscope and a first birth-chart reading", "9:00 am"],
    ["About BP medicine", "Talk to your doctor; general breathing tips", "8:02 pm"],
  ];
  return (
    <Phone>
      <ChatHeader title="Chat history" />
      <div className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-hidden px-4 pt-2">
        {chats.map(([title, summary, time], i) => (
          <motion.div
            key={title}
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            className={cn("rounded-xl border bg-white px-2.5 py-1.5", S.border)}
          >
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[11px] font-semibold">{title}</span>
              <span className={cn("shrink-0 text-[9px]", S.muted)}>{time}</span>
            </div>
            <p className={cn("text-[10px]", S.muted)}>{summary}</p>
          </motion.div>
        ))}
        <p className={cn("text-[9.5px]", S.accentText)}>Titles and summaries written by AI after the 2nd–3rd exchange</p>
        {revealed ? (
          <Card delay={0.2} className="ml-0">
            <CardTitle>Your feedback</CardTitle>
            <p>“Your week &amp; your Kundli” — reply 2</p>
            <div className="mt-1.5 flex items-center gap-1.5 text-[10px]">
              <span className={cn("flex items-center gap-1 rounded-full border bg-white px-2 py-0.5", S.border)}>
                <ThumbsUp className="size-3" />
              </span>
              <span className={cn("flex items-center gap-1 rounded-full px-2 py-0.5 text-white", S.accent)}>
                <ThumbsDown className="size-3" /> Too long
              </span>
            </div>
            <p className={cn("mt-1.5 text-[9.5px]", S.accentText)}>Sent to the weekly review · re-tested on the 100-question set</p>
          </Card>
        ) : (
          <Thinking />
        )}
      </div>
    </Phone>
  );
}
