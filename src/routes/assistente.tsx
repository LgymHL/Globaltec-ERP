import { createFileRoute, Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { KosmusIcon } from "@/components/brand/KosmusIcon";
import { Plus, MessageSquare, Trash2 } from "lucide-react";
import { useAssistant } from "@/context/AssistantContext";
import { cn } from "@/lib/utils";
import { useEffect } from "react";

export const Route = createFileRoute("/assistente")({
  component: AssistantLayout,
});

function AssistantLayout() {
  const { threads, createThread, deleteThread } = useAssistant();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const activeId = pathname.startsWith("/assistente/") ? pathname.split("/")[2] : undefined;

  // Bootstrap: if visiting /assistente without a thread and none exist, create one.
  useEffect(() => {
    if (pathname !== "/assistente") return;
    if (threads.length === 0) {
      const id = createThread();
      navigate({ to: "/assistente/$threadId", params: { threadId: id }, replace: true });
    } else {
      navigate({ to: "/assistente/$threadId", params: { threadId: threads[0].id }, replace: true });
    }
  }, [pathname, threads, createThread, navigate]);

  const handleNew = () => {
    const id = createThread();
    navigate({ to: "/assistente/$threadId", params: { threadId: id } });
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    deleteThread(id);
    if (id === activeId) {
      const remaining = threads.filter((t) => t.id !== id);
      if (remaining.length > 0) {
        navigate({ to: "/assistente/$threadId", params: { threadId: remaining[0].id } });
      } else {
        navigate({ to: "/assistente" });
      }
    }
  };

  return (
    <div className="flex gap-4 h-[calc(100vh-8rem)] min-h-[500px]">
      {/* Thread list */}
      <aside className="hidden md:flex w-64 shrink-0 flex-col rounded-xl border border-border bg-card/40 overflow-hidden">
        <div className="p-3 border-b border-border flex items-center gap-2">
          <div className="size-8 rounded-lg bg-kosmus flex items-center justify-center">
            <KosmusIcon className="w-6" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold text-foreground">Conversas</div>
            <div className="text-[10px] text-muted-foreground">{threads.length} no total</div>
          </div>
        </div>
        <div className="p-2">
          <button
            onClick={handleNew}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-md bg-primary/15 hover:bg-primary/25 text-primary text-sm font-medium transition-colors"
          >
            <Plus className="size-4" />
            Nova conversa
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-2 pb-2 space-y-1">
          {threads.length === 0 && (
            <div className="text-xs text-muted-foreground px-3 py-6 text-center">
              Nenhuma conversa ainda.
            </div>
          )}
          {threads.map((t) => (
            <div
              key={t.id}
              className={cn(
                "group relative flex items-center gap-2 rounded-md transition-colors",
                t.id === activeId
                  ? "bg-primary/10 border border-primary/30"
                  : "border border-transparent hover:bg-muted/40",
              )}
            >
              <Link
                to="/assistente/$threadId"
                params={{ threadId: t.id }}
                className="flex-1 flex items-start gap-2 px-3 py-2 min-w-0"
              >
                <MessageSquare className={cn("size-3.5 mt-0.5 shrink-0", t.id === activeId ? "text-primary" : "text-muted-foreground")} />
                <span className={cn("text-xs leading-snug truncate", t.id === activeId ? "text-foreground font-medium" : "text-foreground/80")}>
                  {t.title}
                </span>
              </Link>
              <button
                onClick={(e) => handleDelete(t.id, e)}
                className="size-7 mr-1 rounded-md flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-opacity"
                aria-label="Excluir conversa"
              >
                <Trash2 className="size-3.5" />
              </button>
            </div>
          ))}
        </div>
      </aside>

      {/* Active thread */}
      <div className="flex-1 min-w-0 rounded-xl border border-border bg-card/40 overflow-hidden">
        <Outlet />
      </div>
    </div>
  );
}
