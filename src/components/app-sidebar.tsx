import { useQueryClient } from "@tanstack/react-query";
import { getRouteApi, Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { LayoutDashboard, ListOrdered, LogOut, Settings } from "lucide-react";

import { LogoMark, LogoText } from "@/components/logo";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { supabase } from "@/integrations/supabase/client";

const authRoute = getRouteApi("/_authenticated");

const items = [
  { title: "Dashboard", to: "/", icon: LayoutDashboard },
  { title: "Транзакції", to: "/transactions", icon: ListOrdered },
  { title: "Налаштування", to: "/settings", icon: Settings },
] as const;

export function AppSidebar() {
  const { setOpenMobile } = useSidebar();
  const { user } = authRoute.useRouteContext();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  const isActive = (to: string) =>
    to === "/" ? pathname === "/" : pathname === to || pathname.startsWith(`${to}/`);

  async function handleSignOut() {
    setOpenMobile(false);
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    void navigate({ to: "/auth", replace: true });
  }

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild size="lg" tooltip="FinTrack Student">
              <Link to="/" onClick={() => setOpenMobile(false)}>
                <LogoMark />
                <LogoText />
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <nav aria-label="Головна навігація">
              <SidebarMenu>
                {items.map((item) => (
                  <SidebarMenuItem key={item.to}>
                    <SidebarMenuButton asChild isActive={isActive(item.to)} tooltip={item.title}>
                      <Link to={item.to} onClick={() => setOpenMobile(false)}>
                        <item.icon />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </nav>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <p
          className="truncate px-2 text-xs text-muted-foreground group-data-[collapsible=icon]:hidden"
          data-testid="account-email"
        >
          {user.email}
        </p>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="Вийти" onClick={() => void handleSignOut()}>
              <LogOut />
              <span>Вийти</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
