import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

import { AppShell } from "@/components/app-shell";
import { RouteLoading } from "@/components/route-states";
import { supabase } from "@/integrations/supabase/client";

// The session lives in the browser, so this subtree never renders on the server.
export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/auth" });
    return { user: { id: data.user.id, email: data.user.email ?? "" } };
  },
  pendingComponent: GatePending,
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
}

function GatePending() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <RouteLoading />
    </div>
  );
}
