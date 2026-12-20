import { Outlet, useRouterState, Navigate } from "@tanstack/react-router";
import { GlobaltecMark } from "@/components/brand/GlobaltecMark";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "./AppSidebar";
import { Topbar } from "./Topbar";
import { BottomNav } from "./BottomNav";
import { AIAssistant } from "@/components/ai/AIAssistant";
import { AssistantPanel } from "@/components/ai/AssistantPanel";
import { UserProvider, useUser } from "@/context/UserContext";
import { AssistantProvider } from "@/context/AssistantContext";
import { AssistantPanelProvider } from "@/context/AssistantPanelContext";
import { PontoProvider } from "@/context/PontoContext";
import { AiActionsProvider } from "@/context/AiActionsContext";
import { ApprovalsProvider } from "@/context/ApprovalsContext";
import { ProjectsProvider } from "@/context/ProjectsContext";
import { RequirementsProvider } from "@/context/RequirementsContext";
import { CalendarProvider } from "@/context/CalendarContext";
import { CurationProvider } from "@/context/CurationContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { Toaster } from "@/components/ui/sonner";
import { RouteGuard } from "@/components/shared/RouteGuard";

function ShellBody() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { isAuthenticated, ready } = useUser();

  // /login is public: render bare (no sidebar/topbar).
  if (pathname === "/login") {
    return (
      <div className="min-h-screen w-full bg-background">
        <Outlet />
        <Toaster />
      </div>
    );
  }

  // A sessão fica no navegador: até lê-la, não dá para saber se está logado.
  // Antes, o sistema redirecionava para /login nesse instante, piscava a tela
  // de login e perdia a página atual a cada recarregamento.
  if (!ready) {
    return <ShellLoading />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" search={{ redirect: pathname } as never} replace />;
  }

  return (
    <SidebarProvider defaultOpen>
      <div className="flex min-h-screen w-full bg-background">
        {/* Menu lateral só no computador; no celular e no tablet fica a barra de baixo. */}
        <div className="hidden lg:block">
          <AppSidebar />
        </div>
        <SidebarInset className="flex flex-col min-w-0 bg-background">
          <Topbar />
          <main className="flex-1 overflow-x-hidden pb-[calc(4rem+env(safe-area-inset-bottom))] lg:pb-0">
            <div className="p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto w-full">
              <RouteGuard />
              <Outlet />
            </div>
          </main>
        </SidebarInset>
        <BottomNav />
        <AIAssistant />
        <AssistantPanel />
        <Toaster mobileOffset={{ bottom: "calc(5rem + env(safe-area-inset-bottom))" }} />
      </div>
    </SidebarProvider>
  );
}

function ShellLoading() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-background">
      <GlobaltecMark className="size-12 animate-pulse opacity-80" />
    </div>
  );
}

export function AppShell() {
  return (
    <ThemeProvider>
    <UserProvider>
      <PontoProvider>
      <AiActionsProvider>
      <ProjectsProvider>
      <ApprovalsProvider>
      <RequirementsProvider>
      <CalendarProvider>
      <CurationProvider>
      <AssistantProvider>
      <AssistantPanelProvider>
      <ShellBody />
      </AssistantPanelProvider>
      </AssistantProvider>
      </CurationProvider>
      </CalendarProvider>
      </RequirementsProvider>
      </ApprovalsProvider>
      </ProjectsProvider>
      </AiActionsProvider>
      </PontoProvider>
    </UserProvider>
    </ThemeProvider>
  );
}