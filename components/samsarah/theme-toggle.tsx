"use client";

import { useSyncExternalStore } from "react";
import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

const OPTIONS = [
  { value: "light", label: "Light", icon: SunIcon },
  { value: "dark", label: "Dark", icon: MoonIcon },
  { value: "system", label: "System", icon: MonitorIcon },
] as const;

const subscribeNoop = () => () => {};

// Whether this render is happening on the client, past hydration — the server has no notion of
// the stored theme, so the "active" ring below would mismatch if drawn on the server render.
// useSyncExternalStore (not a useEffect + setState) is the React-sanctioned way to read this:
// this project's lint rule flags setState called synchronously inside an effect body.
function useMounted() {
  return useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
}

// Standalone showcase page, so there's no sidebar user-menu (components/nav-user.tsx) to carry
// the usual Light/Dark/System control — this is the same choice, just rendered inline.
export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const mounted = useMounted();

  return (
    <div className="inline-flex items-center gap-0.5 rounded-full border border-border bg-muted/40 p-0.5">
      {OPTIONS.map(({ value, label, icon: Icon }) => (
        <button
          key={value}
          type="button"
          aria-label={label}
          onClick={() => setTheme(value)}
          className={cn(
            "flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground",
            mounted && theme === value && "bg-background text-foreground shadow-sm ring-1 ring-border",
          )}
        >
          <Icon className="size-3.5" />
          <span className="hidden sm:inline">{label}</span>
        </button>
      ))}
    </div>
  );
}
