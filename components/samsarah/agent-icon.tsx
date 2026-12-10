import {
  Bell, BellRing, Binary, BookOpen, BrainCircuit, Cable, CalendarCheck, CalendarDays, CircleDot, Clock, CloudMoon, Clover, Cpu, CreditCard, Database, Eye, Flame, Gauge, GitBranch, GraduationCap, HandHeart, Hash, Heart, HeartPulse, History, Landmark, Library, ListChecks, Lock, MapPin, MessagesSquare, Mic, Moon, Music, Orbit, PersonStanding, Plug, Route, ScrollText, Search, ShieldCheck, ShoppingBag, Smile, Sparkles, Star, ThumbsUp, Trophy, Type, UserCog, UserRound, Users, Video, Wallet, Wind,
  CircleHelp,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

// The data names icons as strings (lucide names) so it stays free of React; this maps them.
// Covers every agent and sub-area icon in lib/samsarah/source/agents.ts; an unknown name falls back.
const ICONS: Record<string, LucideIcon> = {
  Bell, BellRing, Binary, BookOpen, BrainCircuit, Cable, CalendarCheck, CalendarDays, CircleDot, Clock, CloudMoon, Clover, Cpu, CreditCard, Database, Eye, Flame, Gauge, GitBranch, GraduationCap, HandHeart, Hash, Heart, HeartPulse, History, Landmark, Library, ListChecks, Lock, MapPin, MessagesSquare, Mic, Moon, Music, Orbit, PersonStanding, Plug, Route, ScrollText, Search, ShieldCheck, ShoppingBag, Smile, Sparkles, Star, ThumbsUp, Trophy, Type, UserCog, UserRound, Users, Video, Wallet, Wind,
};

export function AgentIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICONS[name] ?? CircleHelp;
  return <Icon className={cn("size-4", className)} />;
}
