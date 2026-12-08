"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signIn, signOut, useSession } from "next-auth/react";
import { motion, useReducedMotion } from "motion/react";
import { LayoutDashboard, LogIn, LogOut, Search } from "lucide-react";
import { Assistant } from "@/components/v2/assistant/assistant";
import { UploadMenu } from "@/components/v2/tenders/toolbar";
import { Menu, MenuItem, MenuSeparator, Tip } from "@/components/v2/ui/overlay";

/** The stages of the new design, in working order. One without href is not built yet. */
const STAGES: { label: string; href?: string; developerOnly?: boolean }[] = [
  { label: "1 Find", href: "/v3/home" },
  { label: "2 Decide", href: "/v3/decide" },
  { label: "3 Prepare", href: "/v3/prepare" },
  { label: "4 Submitted", href: "/v3/submitted" },
  { label: "5 Results", href: "/v3/results" },
  { label: "Master data", href: "/v3/master-data" },
  { label: "Settings", href: "/v3/settings" },
  // proxy.ts turns everyone else away from the page itself.
  { label: "Design system", href: "/v3/design", developerOnly: true },
];

const TAB = "relative flex h-10 items-center px-3 text-md";

// The marker travels between tabs, so it moves on a spring and settles with a slight overshoot.
const SLIDE = { type: "spring", bounce: 0.2, duration: 0.5 } as const;

function StageTabs({ pathname }: { pathname: string }) {
  const reduceMotion = useReducedMotion();
  const isDeveloper = useSession().data?.user?.role === "developer";
  return (
    <nav
      aria-label="Stages"
      className="flex shrink-0 items-center border-b bg-surface px-3"
    >
      {STAGES.filter((s) => !s.developerOnly || isDeveloper).map((stage) => {
        if (!stage.href) {
          return (
            <Tip key={stage.label} label="Not built yet">
              <span aria-disabled className={`${TAB} text-ink-3`}>
                {stage.label}
              </span>
            </Tip>
          );
        }
        const active = pathname === stage.href;
        return (
          <Link
            key={stage.label}
            href={stage.href}
            aria-current={active ? "page" : undefined}
            className={`press ease-move ${TAB} ${
              active
                ? "font-semibold text-accent-ink"
                : "text-ink-2 hover:text-ink"
            }`}
          >
            {stage.label}
            {active && (
              <motion.span
                layoutId="stage-marker"
                transition={reduceMotion ? { duration: 0 } : SLIDE}
                className="absolute inset-x-0 bottom-0 h-0.5 bg-accent"
              />
            )}
          </Link>
        );
      })}
      {/* v2 has its own root layout, so this is a document load, not a client navigation. */}
      <a
        href="/v2/tenders"
        className={`press ease-move ${TAB} ml-auto gap-1.5 text-ink-2 hover:text-ink`}
      >
        <LayoutDashboard className="size-4 text-ink-3" aria-hidden />
        Old dashboard
      </a>
    </nav>
  );
}

const BAR_BUTTON =
  "press ease-move flex h-8 items-center gap-2 rounded-sm px-1.5 not-disabled:hover:bg-on-accent/15";

function Account() {
  const { data: session, status } = useSession();
  if (status === "loading") return null;
  if (status !== "authenticated") {
    return (
      <button type="button" onClick={() => signIn()} className={BAR_BUTTON}>
        <LogIn className="size-4" aria-hidden />
        Sign in
      </button>
    );
  }
  const name = session.user?.name || session.user?.email || "User";
  const initials = name
    .split(" ")
    .map((s) => s[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
  return (
    <Menu
      align="end"
      trigger={
        <button
          type="button"
          aria-label={`Account: ${name}`}
          className={BAR_BUTTON}
        >
          <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-on-accent text-3xs font-semibold text-accent">
            {initials}
          </span>
          <span className="max-w-48 truncate">{name}</span>
        </button>
      }
    >
      <div className="px-2 pb-1.5 pt-1">
        <div className="truncate font-medium">{name}</div>
        <div className="truncate text-xs text-ink-3">{session.user?.email}</div>
      </div>
      <MenuSeparator />
      <MenuItem icon={<LogOut />} onClick={() => signOut()}>
        Sign out
      </MenuItem>
    </Menu>
  );
}

/** Frame of every v3 page: navy bar, stage tabs, then the page. No sidebar. */
export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <header className="flex h-12 shrink-0 items-center gap-2.5 bg-accent px-4 text-on-accent">
        <span className="flex size-7 items-center justify-center rounded-sm bg-on-accent font-display text-3xs font-extrabold text-accent">
          LPIL
        </span>
        <span className="font-display font-extrabold tracking-[0.06em]">
          TENDER EXECUTIVE
        </span>
        {/* The mock's search spans tender no., utility and item; no query does that yet. */}
        <label className="ml-4 flex h-8 max-w-96 flex-1 items-center gap-2 rounded-sm bg-on-accent/15 px-2.5">
          <Search className="size-4 shrink-0" aria-hidden />
          <input
            disabled
            aria-label="Search"
            placeholder="Search: not implemented"
            className="w-full bg-transparent outline-none placeholder:text-on-accent/70"
          />
        </label>
        <div className="ml-auto flex items-center gap-3">
          {/* A light-surface button: it needs ink, not the bar's white. */}
          <span className="text-ink">
            <UploadMenu />
          </span>
          <Account />
        </div>
      </header>
      <StageTabs pathname={pathname} />
      {/* Keyed, so each stage arrives with the enter motion. */}
      <main key={pathname} className="v3-enter min-h-0 min-w-0 flex-1">
        {children}
      </main>
      <Assistant />
    </div>
  );
}
