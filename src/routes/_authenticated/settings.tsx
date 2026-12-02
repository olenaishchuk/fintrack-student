import { createFileRoute } from "@tanstack/react-router";
import { Settings } from "lucide-react";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => ({
    meta: [
      { title: "Налаштування — FinTrack Student" },
      { name: "description", content: "Налаштування застосунку FinTrack Student." },
      { property: "og:title", content: "Налаштування — FinTrack Student" },
      { property: "og:description", content: "Налаштування застосунку FinTrack Student." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
        Налаштування
      </h1>
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-card px-6 py-14 text-center">
        <span className="flex size-11 items-center justify-center rounded-full bg-secondary text-muted-foreground">
          <Settings className="size-5" />
        </span>
        <p className="text-sm text-muted-foreground">Налаштування з'являться тут згодом.</p>
      </div>
    </div>
  );
}
