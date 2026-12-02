import { Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import type { ReactNode } from "react";

import { AppSidebar } from "@/components/app-sidebar";
import { Button } from "@/components/ui/button";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background text-foreground">
        <AppSidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-border bg-background/80 px-4 backdrop-blur-md sm:px-6">
            <SidebarTrigger aria-label="Згорнути або розгорнути меню" />
            <Button asChild size="sm" className="shrink-0 font-semibold">
              <Link to="/transactions/new">
                <Plus className="size-4" />
                Додати
              </Link>
            </Button>
          </header>
          <main className="mx-auto w-full max-w-5xl px-4 pt-8 pb-16 sm:px-6">{children}</main>
        </div>
      </div>
    </SidebarProvider>
  );
}
