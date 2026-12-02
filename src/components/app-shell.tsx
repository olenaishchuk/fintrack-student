import { Link } from "@tanstack/react-router";
import { LayoutDashboard, ListOrdered, Plus } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";

function Logo() {
  return (
    <Link to="/" className="flex min-w-0 items-center gap-2.5">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <svg viewBox="0 0 24 24" className="size-5" fill="none" aria-hidden="true">
          <path
            d="M4 18v-4M9.5 18V6M15 18v-8M20.5 18v-3"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span className="truncate font-display text-sm font-bold tracking-tight">
        FinTrack <span className="text-muted-foreground">Student</span>
      </span>
    </Link>
  );
}

const navLinkClass =
  "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground data-[status=active]:bg-secondary data-[status=active]:text-foreground";

const tabClass =
  "flex flex-1 flex-col items-center gap-1 py-2.5 text-xs font-medium text-muted-foreground data-[status=active]:text-primary";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <Logo />
          <nav className="hidden items-center gap-1 sm:flex" aria-label="Головна навігація">
            <Link to="/" activeOptions={{ exact: true }} className={navLinkClass}>
              <LayoutDashboard className="size-4" />
              Огляд
            </Link>
            <Link to="/transactions" activeOptions={{ exact: true }} className={navLinkClass}>
              <ListOrdered className="size-4" />
              Транзакції
            </Link>
          </nav>
          <Button asChild size="sm" className="shrink-0 font-semibold">
            <Link to="/transactions/new">
              <Plus className="size-4" />
              Додати
            </Link>
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pt-8 pb-28 sm:px-6 sm:pb-16">{children}</main>

      <nav
        className="fixed inset-x-0 bottom-0 z-40 flex border-t border-border bg-background/90 backdrop-blur-md sm:hidden"
        aria-label="Нижня навігація"
      >
        <Link to="/" activeOptions={{ exact: true }} className={tabClass}>
          <LayoutDashboard className="size-5" />
          Огляд
        </Link>
        <Link to="/transactions" activeOptions={{ exact: true }} className={tabClass}>
          <ListOrdered className="size-5" />
          Транзакції
        </Link>
        <Link to="/transactions/new" className={tabClass}>
          <Plus className="size-5" />
          Додати
        </Link>
      </nav>
    </div>
  );
}
