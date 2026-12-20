import { Link, useRouterState } from "@tanstack/react-router";
import { GlobaltecMark } from "@/components/brand/GlobaltecMark";
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { useUser } from "@/context/UserContext";
import { canAccess, PROFILE_LABEL } from "@/lib/permissions";
import { NAV_GROUPS, isActivePath } from "./navigation";

export function AppSidebar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { current } = useUser();
  const profile = current.profile;

  return (
    <Sidebar collapsible="offcanvas" className="border-r border-sidebar-border">
      <SidebarHeader className="h-14 justify-center py-0 border-b border-sidebar-border">
        {/* Logo real da Globaltec (o mesmo do login) no lugar do globo genérico.
            O cartão do usuário saiu daqui: nome e foto já ficam no topo. */}
        <Link to="/" className="flex h-11 items-center gap-2.5 px-2">
          <GlobaltecMark className="size-8" />
          <div className="leading-tight">
            <div className="text-sm font-semibold text-foreground">Globaltec</div>
            <div className="text-[11px] text-muted-foreground">ERP · {PROFILE_LABEL[profile]}</div>
          </div>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        {NAV_GROUPS
          .map((g) => ({ ...g, items: g.items.filter((i) => canAccess(i.to, profile)) }))
          .filter((g) => g.items.length > 0)
          .map((g) => (
          <SidebarGroup key={g.label}>
            <SidebarGroupLabel className="text-[11px] font-medium text-muted-foreground">{g.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {g.items.map((item) => {
                  const active = isActivePath(pathname, item.to);
                  return (
                    <SidebarMenuItem key={item.to}>
                      <SidebarMenuButton asChild isActive={active} className={cn(
                        "h-9 rounded-md",
                        active && "bg-primary/10 text-primary font-medium hover:bg-primary/15 hover:text-primary"
                      )}>
                        <Link to={item.to} className="flex items-center gap-3">
                          <item.icon className={cn("size-4", active ? "text-primary" : "text-muted-foreground")} />
                          <span className="flex-1">{item.title}</span>
                          {item.badge !== undefined && (
                            <span className={cn("ml-auto text-[10px] font-semibold rounded-full px-1.5 py-0.5 min-w-[20px] text-center",
                              active ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground")}>{item.badge}</span>
                          )}
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border">
        <div className="px-3 py-2 text-[10px] text-muted-foreground">v2.4.1 · Globaltec © 2026</div>
      </SidebarFooter>
    </Sidebar>
  );
}