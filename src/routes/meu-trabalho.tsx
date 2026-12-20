import { createFileRoute } from "@tanstack/react-router";
import { KosmusIcon } from "@/components/brand/KosmusIcon";
import { useMemo, useState } from "react";
import { Plus, Sparkles, AlertCircle, Repeat, Flame } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { ResponsiveDataView } from "@/components/shared/ResponsiveDataView";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { PriorityBar } from "@/components/shared/PriorityBar";
import { TaskFormDialog } from "@/components/shared/TaskFormDialog";
import { myWorkSuggestions, TASK_WEIGHT_VALUES, type Task } from "@/data";
import { cn } from "@/lib/utils";
import { useAiActions } from "@/context/AiActionsContext";
import { mergedTasks } from "@/lib/team-load";
import { useUser } from "@/context/UserContext";

export const Route = createFileRoute("/meu-trabalho")({ component: MeuTrabalho });

const filters = ["Todas", "Não iniciada", "Em andamento", "Atrasada", "Concluída"];

const tagIcon: Record<string, any> = { primary: Sparkles, destructive: AlertCircle, warning: Repeat, orange: Flame };
const tagStyle: Record<string, string> = {
  primary: "border-primary/30 bg-primary/5 text-primary",
  destructive: "border-destructive/30 bg-destructive/5 text-destructive",
  warning: "border-warning/30 bg-warning/5 text-warning",
  orange: "border-orange/30 bg-orange/5 text-orange",
};

function MeuTrabalho() {
  const [filter, setFilter] = useState("Todas");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const { overlays, createTask, setTaskWeight } = useAiActions();
  const { current } = useUser();

  const allTasks = useMemo(() => mergedTasks(overlays), [overlays]);

  // Filter to logged user's tasks; fall back to all when the user has none (demo data).
  const mine = allTasks.filter((t) => t.assignee === current.name);
  const userScope = mine.length > 0 ? mine : allTasks;

  const filtered = userScope.filter((t) => filter === "Todas" || t.status === filter);
  const parseDeadline = (d: string) => {
    // expects DD/MM/AA or DD/MM/AAAA
    const [dd, mm, yy] = d.split("/").map((n) => parseInt(n, 10));
    if (!dd || !mm || !yy) return Number.MAX_SAFE_INTEGER;
    const year = yy < 100 ? 2000 + yy : yy;
    return new Date(year, mm - 1, dd).getTime();
  };
  const rows = useMemo(
    () =>
      [...filtered].sort((a, b) => {
        const dw = (TASK_WEIGHT_VALUES[b.weight] ?? 0) - (TASK_WEIGHT_VALUES[a.weight] ?? 0);
        if (dw !== 0) return dw;
        return parseDeadline(a.deadline) - parseDeadline(b.deadline);
      }),
    [filtered],
  );

  return (
    <>
      <PageHeader title="Meu Trabalho" subtitle="Suas tarefas e responsabilidades ativas"
        help={{ title: "Documentação da tela — Meu Trabalho", body: "Lista as tarefas atribuídas a você, com prazos, prioridades e status. Use os filtros para focar no que está atrasado ou em andamento. As sugestões da IA indicam tarefas críticas e possíveis redistribuições." }}
        action={
        <button onClick={() => { setEditing(null); setOpen(true); }} className="inline-flex items-center gap-2 rounded-lg bg-primary text-primary-foreground px-4 py-2 text-sm font-medium hover:opacity-90"><Plus className="size-4" /> Nova Tarefa</button>
      } />

      <section className="mb-6">
        <div className="flex items-center gap-2 mb-4">
          <KosmusIcon variant="mono" className="w-5 text-primary" />
          <h2 className="text-lg font-bold text-foreground">Sugestões da IA</h2>
          <span className="text-xs text-muted-foreground">· Análise inteligente das suas tarefas e equipe</span>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {myWorkSuggestions.map((s) => {
            const Icon = tagIcon[s.color];
            return (
              <div key={s.title} className={cn("rounded-xl border p-4 bg-card", tagStyle[s.color])}>
                <div className="flex items-center gap-2 mb-1.5 text-xs font-semibold uppercase tracking-wider">
                  <Icon className="size-3.5" /> {s.tag}
                </div>
                <h3 className="text-sm font-semibold text-foreground">{s.title}</h3>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{s.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-6">
        {[
          { v: 9, l: "Total de Projetos", c: "primary" },
          { v: 21, l: "Não Iniciadas", c: "muted" },
          { v: 28, l: "Em Andamento", c: "warning" },
          { v: 39, l: "Atrasadas", c: "destructive" },
          { v: 1, l: "Concluídas", c: "success" },
        ].map((s) => (
          <div key={s.l} className="rounded-xl border border-border bg-card p-4">
            <div className={cn("text-2xl font-bold",
              s.c === "primary" && "text-primary",
              s.c === "warning" && "text-warning",
              s.c === "destructive" && "text-destructive",
              s.c === "success" && "text-success",
              s.c === "muted" && "text-foreground")}>{s.v}</div>
            <div className="text-xs text-muted-foreground mt-0.5">{s.l}</div>
          </div>
        ))}
      </div>

      <ResponsiveDataView
        filters={filters}
        activeFilter={filter}
        onFilterChange={setFilter}
        columns={[
          { key: "t", header: "Tarefa", primary: true, cell: (r) => (
            <span className="font-medium text-foreground">{r.task}</span>
          ) },
          { key: "p", header: "Projeto", cell: (r) => r.project },
          { key: "d", header: "Prazo", cell: (r) => r.deadline },
          { key: "pr", header: "Prioridade", cell: (r) => <PriorityBar value={r.weight} /> },
          { key: "s", header: "Status", cell: (r) => <StatusBadge value={r.status} /> },
          { key: "a", header: "Responsável", cell: (r) => r.assignee },
        ]}
        rows={rows}
        rowKey={(r, i) => `${r.task}-${i}`}
        onRowClick={(r) => { setEditing(r as Task); setOpen(true); }}
      />

      <TaskFormDialog
        open={open}
        onOpenChange={setOpen}
        initial={editing ?? undefined}
        title={editing ? "Editar Tarefa" : "Nova Tarefa"}
        onSubmit={(data) => {
          if (editing) {
            // Only weight edits persist via overlays (demo data is otherwise immutable).
            setTaskWeight(editing.task, data.weight);
          } else {
            createTask(data);
          }
        }}
      />
    </>
  );
}