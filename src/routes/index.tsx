import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, ListTodo, FolderKanban, Users, Sparkles, Activity, AlertCircle, CheckCircle2, Clock, ShieldAlert, CalendarClock } from "lucide-react";
import { useMemo } from "react";
import { MetricCard } from "@/components/shared/MetricCard";
import { PageHeader } from "@/components/shared/PageHeader";
import { ResponsiveDataView } from "@/components/shared/ResponsiveDataView";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { ProgressBar } from "@/components/shared/ProgressBar";
import { PriorityBar } from "@/components/shared/PriorityBar";
import { Recommendations, type Recommendation } from "@/components/dashboard/Recommendations";
import { Panel, PendingRequirements, StatusSummary, TodayClock, UpcomingEvents } from "@/components/dashboard/DashboardBlocks";
import { projects, criticalTasks, recentActivity, today } from "@/data";
import { cn } from "@/lib/utils";
import { useAiActions } from "@/context/AiActionsContext";
import { useUser } from "@/context/UserContext";
import { computeTeamLoad, LOAD_STATUS_HEX, mergedTasks, statusForScore } from "@/lib/team-load";
import { TASK_WEIGHT_VALUES } from "@/data";

export const Route = createFileRoute("/")({ component: Dashboard });


function Dashboard() {
  const { current } = useUser();
  if (current.profile === "Funcionario") return <EmployeeDashboard />;
  if (current.profile === "Gestor") return <ManagerDashboard />;
  return <AdminDashboard />;
}

function AdminDashboard() {
  const active = projects.slice(0, 8);
  const statusCounts = { Concluídos: 3, "Em andamento": 8, Atrasados: 2, Pausados: 1 };
  const { overlays } = useAiActions();
  const teamLoad = useMemo(() => computeTeamLoad(overlays), [overlays]);
  const showTeamLoad = true;
  return (
    <>
      <PageHeader title="Dashboard Operacional" subtitle={today}
        help={{ title: "Documentação da tela — Dashboard", body: "Visão geral da operação: métricas principais, recomendações da IA, projetos ativos, tarefas críticas e atividade recente. Use como ponto de partida diário para identificar o que precisa de atenção." }} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        <MetricCard value="161" label="Etapas Atrasadas" sub="Requer atenção imediata" tone="destructive" icon={AlertTriangle} badge="ALERTA" />
        <MetricCard value="29.343" label="Total de Tarefas" sub="+412 esta semana" tone="warning" icon={ListTodo} />
        <MetricCard value="12+" label="Projetos Ativos" sub="3 em fase final" tone="primary" icon={FolderKanban} />
        <MetricCard value="50" label="Pessoas na Operação" sub="47 ativos hoje" tone="success" icon={Users} />
      </div>

      <Recommendations />

      {showTeamLoad && (
        <section className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Users className="size-4 text-primary" />
            <h2 className="text-lg font-bold text-foreground">Carga da Equipe</h2>
            <span className="text-xs text-muted-foreground">· Soma dos pesos das tarefas em aberto por colaborador</span>
          </div>
          <div className="rounded-xl border border-border bg-card divide-y divide-border">
            {teamLoad.length === 0 ? (
              <div className="p-4 text-sm text-muted-foreground">Sem tarefas em aberto.</div>
            ) : teamLoad.map((row) => {
              const hex = LOAD_STATUS_HEX[row.status];
              return (
                <div key={row.assignee} className="flex items-center gap-3 px-4 py-3">
                  <span className="inline-block size-2.5 rounded-full" style={{ background: hex }} />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium text-foreground truncate">{row.assignee}</div>
                    <div className="text-xs text-muted-foreground">{row.openCount} tarefa(s) em aberto</div>
                  </div>
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium"
                    style={{ color: hex, borderColor: `color-mix(in oklch, ${hex} 35%, transparent)`, background: `color-mix(in oklch, ${hex} 13%, transparent)` }}
                  >
                    {row.status === "Crítico" && <ShieldAlert className="size-3.5" />}
                    {row.status} ({row.score})
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-3 items-start">
        <div className="lg:col-span-2 space-y-3 min-w-0">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-foreground">Projetos Ativos</h3>
            <span className="text-xs text-muted-foreground">{active.length} projetos</span>
          </div>
          <ResponsiveDataView
            columns={[
              { key: "name", header: "Nome", primary: true, cell: (r) => <span className="font-medium text-foreground">{r.name}</span> },
              { key: "sup", header: "Supervisor", cell: (r) => r.supervisor },
              { key: "dl", header: "Prazo", cell: (r) => r.deadline },
              { key: "st", header: "Status", cell: (r) => <StatusBadge value={r.status} /> },
              { key: "pr", header: "Progresso", cell: (r) => <ProgressBar value={r.progress} className="w-full max-w-[160px]" /> },
            ]}
            rows={active}
            rowKey={(r) => r.name}
          />
        </div>

        <div className="flex flex-col gap-4">
          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="font-semibold text-foreground mb-4">Resumo de Status</h3>
            <div className="space-y-3">
              {Object.entries(statusCounts).map(([k, v]) => {
                const total = 14;
                const color = k === "Concluídos" ? "success" : k === "Atrasados" ? "destructive" : k === "Pausados" ? "warning" : "primary";
                return (
                  <div key={k}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-muted-foreground">{k}</span>
                      <span className="text-foreground font-semibold">{v}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                      <div className={cn("h-full rounded-full", color === "success" && "bg-success", color === "destructive" && "bg-destructive", color === "warning" && "bg-warning", color === "primary" && "bg-primary")} style={{ width: `${(v / total) * 100}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2"><AlertCircle className="size-4 text-destructive" /> Tarefas Críticas</h3>
            <ul className="space-y-2.5">
              {criticalTasks.map((t) => (
                <li key={t.title} className="text-sm">
                  <div className="text-foreground font-medium">{t.title}</div>
                  <div className="text-xs text-muted-foreground">{t.project} · {t.date}</div>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2"><Activity className="size-4 text-primary" /> Atividade Recente</h3>
            <ul className="space-y-2.5">
              {recentActivity.map((a, i) => (
                <li key={i} className="text-sm flex gap-2.5">
                  <CheckCircle2 className="size-3.5 text-success mt-1 shrink-0" />
                  <div><span className="font-medium text-foreground">{a.who}</span> <span className="text-muted-foreground">{a.what}</span> <span className="text-foreground">{a.target}</span></div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}

/* ====================== GESTOR ====================== */
function ManagerDashboard() {
  const { current } = useUser();
  const { overlays } = useAiActions();
  const myProjects = projects.filter((p) => p.supervisor === current.name || p.supervisor.split(" ")[0] === current.name.split(" ")[0]);
  // Demo fallback: show first 4 if none matched, so the screen is never empty.
  const visible = myProjects.length ? myProjects : projects.slice(0, 4);
  const visibleNames = new Set(visible.map((p) => p.name));

  const tasks = useMemo(() => mergedTasks(overlays).filter((t) => visibleNames.has(t.project)), [overlays, visibleNames]);
  const open = tasks.filter((t) => t.status !== "Concluída");
  const overdue = tasks.filter((t) => t.status === "Atrasada");

  // Team load scoped to people allocated in his projects
  const peopleScores = new Map<string, number>();
  for (const t of open) {
    peopleScores.set(t.assignee, (peopleScores.get(t.assignee) ?? 0) + (TASK_WEIGHT_VALUES[t.weight] ?? 0));
  }
  const teamLoad = Array.from(peopleScores.entries())
    .map(([assignee, score]) => ({ assignee, score, status: statusForScore(score) }))
    .sort((a, b) => b.score - a.score);

  const critical = tasks
    .filter((t) => t.status === "Atrasada" || t.weight === "Crítico")
    .slice(0, 6);

  // Sugestões do Kosmus geradas a partir dos projetos do gestor.
  const lightest = teamLoad[teamLoad.length - 1];
  const recs: Recommendation[] = [
    ...overdue.slice(0, 2).map((t) => ({
      title: `${t.task} está atrasada`,
      text: `${t.assignee} · ${t.project} · prazo ${t.deadline}. Vale combinar um novo prazo ou dividir a tarefa em partes menores.`,
      tag: "Tarefa", color: "destructive",
    })),
    ...teamLoad.filter((r) => r.status !== "Saudável").slice(0, 1).map((r) => ({
      title: `${r.assignee} com carga em "${r.status}"`,
      text: `Soma ${r.score} pontos em tarefas abertas nos seus projetos.${lightest && lightest.assignee !== r.assignee ? ` ${lightest.assignee} está com ${lightest.score} e pode absorver parte do trabalho.` : ""}`,
      tag: "Equipe", color: r.status === "Atenção" ? "warning" : "orange",
    })),
    ...[...visible].filter((p) => p.status !== "Concluído").sort((a, b) => a.progress - b.progress).slice(0, 1).map((p) => ({
      title: `${p.name} está em ${p.progress}%`,
      text: `É o projeto menos avançado entre os seus, com prazo em ${p.deadline}. Revise as dependências na próxima reunião.`,
      tag: "Projeto", color: "primary",
    })),
  ];
  const projectNames = visible.map((p) => p.name);
  const statusOf = (st: string) => visible.filter((p) => p.status === st).length;

  return (
    <>
      <PageHeader title="Dashboard do Gestor" subtitle={today}
        help={{ title: "Documentação — Dashboard Gestor", body: "Visão focada nos projetos que você supervisiona: progresso, equipe alocada, tarefas críticas e alertas direcionados." }} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        <MetricCard value={String(visible.length)} label="Meus Projetos" sub={`${statusOf("Em andamento")} em andamento`} tone="primary" icon={FolderKanban} />
        <MetricCard value={String(open.length)} label="Tarefas em aberto" sub={`${tasks.length - open.length} concluída(s)`} tone="warning" icon={ListTodo} />
        <MetricCard value={String(overdue.length)} label="Atrasadas" sub="Nos seus projetos" tone="destructive" icon={AlertTriangle} badge={overdue.length ? "ATENÇÃO" : undefined} />
        <MetricCard value={String(teamLoad.length)} label="Pessoas na sua equipe" sub="Com tarefas em aberto" tone="success" icon={Users} />
      </div>

      <Recommendations items={recs} />

      <div className="grid gap-6 lg:grid-cols-3 items-start mb-6">
        <div className="lg:col-span-2 space-y-3 min-w-0">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-foreground">Meus projetos</h3>
            <span className="text-xs text-muted-foreground">{visible.length} projetos</span>
          </div>
          <ResponsiveDataView
            columns={[
              { key: "n", header: "Projeto", primary: true, cell: (r) => <span className="font-medium text-foreground">{r.name}</span> },
              { key: "p", header: "Prazo", cell: (r) => r.deadline },
              { key: "s", header: "Status", cell: (r) => <StatusBadge value={r.status} /> },
              { key: "pr", header: "Progresso", cell: (r) => <ProgressBar value={r.progress} className="w-full max-w-[160px]" /> },
            ]}
            rows={visible}
            rowKey={(r) => r.name}
          />
        </div>
        <div className="flex flex-col gap-4">
          <StatusSummary
            title="Status dos meus projetos"
            counts={[
              { label: "Em andamento", value: statusOf("Em andamento"), color: "primary" },
              { label: "Atrasados", value: statusOf("Atrasado"), color: "destructive" },
              { label: "Pausados", value: statusOf("Pausado"), color: "warning" },
              { label: "Concluídos", value: statusOf("Concluído"), color: "success" },
            ]}
          />
        </div>
      </div>

      {/* Três colunas de altura parecida: equipe + tarefas, agenda, requerimentos. */}
      <div className="grid gap-6 lg:grid-cols-3 items-start">
        <div className="flex flex-col gap-6">
        <Panel title="Carga da equipe alocada" icon={Users} to="/rh" linkLabel="RH">
          <div className="divide-y divide-border">
            {teamLoad.length === 0 ? (
              <div className="px-4 py-3 text-sm text-muted-foreground">Sem tarefas em aberto.</div>
            ) : teamLoad.map((row) => {
              const hex = LOAD_STATUS_HEX[row.status];
              return (
                <div key={row.assignee} className="flex items-center gap-3 px-4 py-2.5">
                  <span className="inline-block size-2.5 rounded-full" style={{ background: hex }} />
                  <div className="min-w-0 flex-1 text-sm font-medium text-foreground truncate">{row.assignee}</div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium"
                    style={{ color: hex, borderColor: `color-mix(in oklch, ${hex} 35%, transparent)`, background: `color-mix(in oklch, ${hex} 13%, transparent)` }}>
                    {row.status === "Crítico" && <ShieldAlert className="size-3.5" />}
                    {row.status} ({row.score})
                  </span>
                </div>
              );
            })}
          </div>
        </Panel>

        <Panel title="Tarefas críticas" icon={AlertCircle} iconClass="text-destructive" to="/meu-trabalho" linkLabel="Tarefas">
          <ul className="divide-y divide-border">
            {critical.length === 0 && <li className="px-4 py-3 text-sm text-muted-foreground">Nenhuma tarefa crítica.</li>}
            {critical.map((t) => (
              <li key={t.task} className="px-4 py-2.5 text-sm flex items-center gap-3">
                <PriorityBar value={t.weight} />
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-foreground truncate">{t.task}</div>
                  <div className="text-xs text-muted-foreground truncate">{t.assignee} · {t.deadline}</div>
                </div>
                <StatusBadge value={t.status} />
              </li>
            ))}
          </ul>
        </Panel>
        </div>

        <UpcomingEvents projects={projectNames} />
        <PendingRequirements projects={projectNames} />
      </div>
    </>
  );
}

/* ====================== FUNCIONÁRIO ====================== */
function EmployeeDashboard() {
  const { current } = useUser();
  const { overlays } = useAiActions();
  const allTasks = useMemo(() => mergedTasks(overlays), [overlays]);
  const mine = allTasks.filter((t) => t.assignee === current.name);
  const scope = mine.length ? mine : allTasks.slice(0, 6); // demo fallback

  const open = scope.filter((t) => t.status !== "Concluída");
  const overdue = scope.filter((t) => t.status === "Atrasada");
  const score = open.reduce((acc, t) => acc + (TASK_WEIGHT_VALUES[t.weight] ?? 0), 0);
  const load = statusForScore(score);
  const hex = LOAD_STATUS_HEX[load];

  const projectsNames = Array.from(new Set(scope.map((t) => t.project)));
  const myProjects = projects.filter((p) => projectsNames.includes(p.name));

  const todayTasks = [...open].sort((a, b) =>
    (TASK_WEIGHT_VALUES[b.weight] ?? 0) - (TASK_WEIGHT_VALUES[a.weight] ?? 0),
  );

  // Sugestões do Kosmus para o dia, a partir das tarefas da pessoa.
  const top = todayTasks[0];
  const recs: Recommendation[] = [
    ...(top ? [{
      title: `Comece por: ${top.task}`,
      text: `É a tarefa de maior peso (${top.weight}) em aberto, do projeto ${top.project}.${top.status === "Atrasada" ? ` Ela já está atrasada: o prazo era ${top.deadline}.` : ` Prazo: ${top.deadline}.`}`,
      tag: "Prioridade", color: top.status === "Atrasada" ? "destructive" : "primary",
    }] : []),
    // Atrasadas que não são a tarefa sugerida acima (sem repetir a mesma tarefa).
    ...overdue.filter((t) => t !== top).slice(0, 2).map((t) => ({
      title: `${t.task} está atrasada`,
      text: `Prazo era ${t.deadline} (${t.project}). Se precisar de mais tempo ou ajuda, abra um requerimento para o seu gestor.`,
      tag: "Prazo", color: "destructive",
    })),
    ...(load !== "Saudável" ? [{
      title: `Sua carga está em "${load}"`,
      text: `São ${score} pontos em tarefas abertas. Se algo não couber na semana, converse com o seu gestor para redistribuir.`,
      tag: "Carga", color: "warning",
    }] : []),
  ];
  // Medidor de carga: 19 pontos já é "Sobrecarregado"; 25 enche a barra.
  const loadPct = Math.min(100, Math.round((score / 25) * 100));

  return (
    <>
      <PageHeader title={`Olá, ${current.name.split(" ")[0]}`} subtitle={`${today} · suas tarefas, projetos e prazos`}
        help={{ title: "Documentação — Meu Dashboard", body: "Sua visão pessoal: tarefas do dia ordenadas por prioridade, projetos onde você está alocado e seu nível de carga atual." }} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        <MetricCard value={String(open.length)} label="Tarefas abertas" sub={`${scope.length - open.length} concluída(s)`} tone="primary" icon={ListTodo} />
        <MetricCard value={String(overdue.length)} label="Atrasadas" sub={overdue.length ? "Precisam de atenção" : "Tudo em dia"} tone="destructive" icon={AlertTriangle} badge={overdue.length ? "ATENÇÃO" : undefined} />
        <MetricCard value={String(myProjects.length)} label="Meus projetos" sub="Onde você tem tarefas" tone="warning" icon={FolderKanban} />
        <MetricCard value={`${load}`} label="Carga atual" sub={`${score} pontos em aberto`} tone={load === "Crítico" || load === "Sobrecarregado" ? "destructive" : "success"} icon={Activity} />
      </div>

      <Recommendations items={recs} />

      <div className="grid gap-6 lg:grid-cols-3 items-start">
        <div className="lg:col-span-2 flex flex-col gap-6 min-w-0">
          <Panel title="Suas tarefas, por prioridade" icon={CalendarClock} to="/meu-trabalho" linkLabel="Meu Trabalho">
            <ul className="divide-y divide-border">
              {todayTasks.length === 0 && <li className="px-4 py-3 text-sm text-muted-foreground">Nenhuma tarefa em aberto.</li>}
              {todayTasks.map((t) => (
                <li key={t.task} className="px-4 py-3 text-sm flex items-center gap-3">
                  <PriorityBar value={t.weight} />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-foreground truncate">{t.task}</div>
                    <div className="text-xs text-muted-foreground truncate">{t.project} · {t.deadline}</div>
                  </div>
                  <StatusBadge value={t.status} />
                </li>
              ))}
            </ul>
          </Panel>
          <UpcomingEvents projects={projectsNames} />
        </div>

        <div className="flex flex-col gap-4">
          <TodayClock />

          <section className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-foreground">Sua carga</h3>
              <span className="text-xs font-medium" style={{ color: hex }}>{load}</span>
            </div>
            <div className="mt-3 h-2 rounded-full bg-muted overflow-hidden">
              <div className="h-full rounded-full transition-[width] duration-300 ease-out" style={{ width: `${loadPct}%`, background: hex }} />
            </div>
            <div className="mt-2 flex justify-between text-[11px] text-muted-foreground">
              <span>Saudável</span><span>Atenção</span><span>Sobrecarga</span>
            </div>
            <p className="text-xs text-muted-foreground mt-3">{score} pontos: soma do peso das suas tarefas em aberto.</p>
          </section>

          <Panel title="Seus projetos" icon={FolderKanban} to="/projetos" linkLabel="Projetos">
            <ul className="divide-y divide-border">
              {myProjects.length === 0 && <li className="px-4 py-3 text-xs text-muted-foreground">Nenhum projeto alocado.</li>}
              {myProjects.map((p) => (
                <li key={p.name} className="px-4 py-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-foreground truncate">{p.name}</span>
                    <StatusBadge value={p.status} />
                  </div>
                  <ProgressBar value={p.progress} className="mt-1.5" />
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </>
  );
}
