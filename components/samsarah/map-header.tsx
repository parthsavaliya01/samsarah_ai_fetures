"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/samsarah/theme-toggle";
import { cn } from "@/lib/utils";

const BASE = "/samsarah/capability-map";

// Top of every capability-map page: the eyebrow, the view switch (Team, All capabilities, …), the theme toggle.
// An agent's own page counts as part of the Team view.
export function MapHeader() {
  // The site is served with trailing slashes (next.config.ts), and the pathname keeps them in the browser.
  const pathname = usePathname().replace(/\/$/, "");
  const onAll = pathname === `${BASE}/all`;
  const onHarness = pathname === `${BASE}/harness`;
  const onFeatures = pathname === `${BASE}/features`;
  const onScripture = pathname.startsWith(`${BASE}/scripture-guardrails`); // and its progress page
  const views = [
    { href: BASE, label: "Team", active: !onAll && !onHarness && !onFeatures && !onScripture },
    { href: `${BASE}/all`, label: "All capabilities", short: "All", active: onAll },
    { href: `${BASE}/features`, label: "AI features", short: "Features", active: onFeatures },
    { href: `${BASE}/harness`, label: "Harness", active: onHarness },
    { href: `${BASE}/scripture-guardrails`, label: "Scripture & guardrails", short: "Scripture", active: onScripture },
  ];

  return (
    <header className="flex flex-wrap items-center justify-between gap-4">
      <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        Samsarah · AI vision &amp; enterprise architecture
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <nav className="inline-flex items-center gap-0.5 rounded-full border border-border bg-muted/40 p-0.5">
          {views.map((v) => (
            <Link
              key={v.href}
              href={v.href}
              aria-current={v.active ? "page" : undefined}
              className={cn(
                "rounded-full px-2 py-1 text-xs font-medium whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground sm:px-3",
                v.active && "bg-background text-foreground shadow-sm ring-1 ring-border",
              )}
            >
              {"short" in v && v.short ? (
                <>
                  <span className="sm:hidden">{v.short}</span>
                  <span className="hidden sm:inline">{v.label}</span>
                </>
              ) : (
                v.label
              )}
            </Link>
          ))}
        </nav>
        <ThemeToggle />
      </div>
    </header>
  );
}
