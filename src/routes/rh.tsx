import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AlertTriangle, FolderKanban, ListChecks, Mail, Building2, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { ResponsiveDataView } from "@/components/shared/ResponsiveDataView";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { ProgressBar } from "@/components/shared/ProgressBar";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { hr, projects, TASK_WEIGHT_VALUES } from "@/data";
import { useAiActions } from "@/context/AiActionsContext";
import { mergedTasks, statusForScore, LOAD_STATUS_HEX } from "@/lib/team-load";
import { useUser } from "@/context/UserContext";
import { PROFILES, PROFILE_LABEL, type Profile } from "@/lib/permissions";

export const Route = createFileRoute("/rh")({ component: RH });

function RH() {
  const [selected, setSelected] = useState<string | null>(null);
  const { accounts, setProfile } = useUser();

  return (
    <>
      <PageHeader title="Recursos Humanos" subtitle="Gestão de colaboradores, equipes e perfis de acesso"
        help={{ title: "Documentação — RH", body: "Lista de colaboradores com cargo, carga e perfil de acesso. Clique em um colaborador para ver alocações em projetos, tarefas e o porquê do nível de carga." }} />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <Stat v={hr.length} l="Total" cls="text-primary" />
        <Stat v={hr.filter((h) => h.status === "Ativo").length} l="Ativos" cls="text-success" />
        <Stat v={hr.filter((h) => h.status !== "Ativo").length} l="Afastados/Férias" cls="text-warning" />
        <Stat v={hr.filter((h) => h.load >= 85).length} l="Sobrecarregados" cls="text-destructive" />
      </div>

      <section className="mb-6 rounded-xl border border-border bg-card p-4">
        <div className="flex items-center gap-2 mb-3">
          <ShieldCheck className="size-4 text-primary" />
          <h2 className="font-semibold text-foreground">Perfis de acesso do sistema</h2>
        </div>
        <p className="text-xs text-muted-foreground mb-3">Defina o perfil de cada usuário cadastrado no ERP. Gabriel Paiva permanece como Administrador.</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {accounts.map((a) => (
            <div key={a.id} className="rounded-lg border border-border bg-card/60 p-3 flex items-center gap-3">
              <div className="size-9 rounded-full bg-primary/15 text-primary flex items-center justify-center text-sm font-semibold">
                {a.name.split(" ").map((n) => n[0]).slice(0,2).join("")}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium text-foreground truncate">{a.name}</div>
                <div className="text-[11px] text-muted-foreground truncate">{a.role}</div>
              </div>
              <div className="w-[140px]">
                <Select
                  value={a.profile}
                  onValueChange={(v) => setProfile(a.id, v as Profile)}
                  disabled={a.id === "gabriel"}
                >
                  <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {PROFILES.map((p) => <SelectItem key={p} value={p}>{PROFILE_LABEL[p]}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
          ))}
        </div>
      </section>

      <ResponsiveDataView
        columns={[
          { key: "n", header: "Nome", primary: true, cell: (r) => <span className="font-medium text-foreground">{r.name}</span> },
          { key: "r", header: "Cargo", cell: (r) => r.role },
          { key: "d", header: "Departamento", cell: (r) => r.dept },
          { key: "e", header: "Email", cell: (r) => <span className="text-muted-foreground">{r.email}</span> },
          { key: "l", header: "Carga", cell: (r) => <ProgressBar value={r.load} color={r.load >= 90 ? "destructive" : r.load >= 75 ? "warning" : "success"} className="w-32" /> },
          { key: "s", header: "Status", cell: (r) => <StatusBadge value={r.status} /> },
        ]}
        rows={hr}
        rowKey={(r) => r.email}
        onRowClick={(r) => setSelected(r.name)}
      />

      <EmployeeDetail name={selected} onClose={() => setSelected(null)} />
    </>
  );
}

function Stat({ v, l, cls }: { v: number; l: string; cls: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className={`text-2xl font-bold ${cls}`}>{v}</div>
      <div className="text-xs text-muted-foreground mt-0.5">{l}</div>
    </div>
  );
}

function EmployeeDetail({ name, onClose }: { name: string | null; onClose: () => void }) {
  const { overlays } = useAiActions();
  const employee = name ? hr.find((h) => h.name === name) : null;
  const allTasks = useMemo(() => mergedTasks(overlays), [overlays]);

  if (!employee) return <Sheet open={false} onOpenChange={(o) => !o && onClose()}><SheetContent /></Sheet>;

  const tasks = allTasks.filter((t) => t.assignee === employee.name);
  const open = tasks.filter((t) => t.status !== "Concluída");
  const overdue = tasks.filter((t) => t.status === "Atrasada");
  const critical = tasks.filter((t) => t.weight === "Crítico" || t.weight === "Alto");
  const supervised = projects.filter((p) => p.supervisor === employee.name);
  const projectsActing = Array.from(new Set(tasks.map((t) => t.project)));
  const score = open.reduce((acc, t) => acc + (TASK_WEIGHT_VALUES[t.weight] ?? 0), 0);
  const loadStatus = statusForScore(score);
  const hex = LOAD_STATUS_HEX[loadStatus];

  // Reasoning behind overload
  const reasons: string[] = [];
  if (employee.load >= 85) reasons.push(`Carga operacional registrada de ${employee.load}% — acima do limite saudável de 85%.`);
  if (overdue.length > 0) reasons.push(`${overdue.length} tarefa(s) atrasada(s) consumindo tempo extra de retrabalho.`);
  if (critical.length >= 2) reasons.push(`${critical.length} tarefas marcadas como Alta/Crítica acumuladas simultaneamente.`);
  if (supervised.length >= 2) reasons.push(`Supervisiona ${supervised.length} projetos em paralelo, fragmentando atenção.`);
  if (projectsActing.length >= 3) reasons.push(`Está alocado em ${projectsActing.length} projetos diferentes ao mesmo tempo.`);
  if (reasons.length === 0) reasons.push("Carga atual está dentro de níveis saudáveis. Nenhum indicador de sobrecarga detectado.");

  return (
    <Sheet open onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-full sm:max-w-xl bg-card border-l border-border p-0 flex flex-col">
        <div className="p-5 border-b border-border bg-card-alt">
          <div className="flex items-center gap-3">
            <div className="size-12 rounded-xl bg-primary/15 text-primary flex items-center justify-center font-bold">
              {employee.name.split(" ").map((n) => n[0]).slice(0,2).join("")}
            </div>
            <div className="min-w-0">
              <div className="font-bold text-foreground text-lg leading-tight truncate">{employee.name}</div>
              <div className="text-xs text-muted-foreground">{employee.role} · {employee.dept}</div>
              <div className="text-[11px] text-muted-foreground flex items-center gap-1 mt-0.5"><Mail className="size-3" /> {employee.email}</div>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          <section>
            <h3 className="text-xs uppercase tracking-wider font-bold text-foreground/80 mb-2">Carga operacional</h3>
            <div className="rounded-xl border p-4" style={{ borderColor: `color-mix(in oklch, ${hex} 35%, transparent)`, background: `color-mix(in oklch, ${hex} 7%, transparent)` }}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold" style={{ color: hex }}>{loadStatus} ({score} pts)</span>
                <span className="text-xs text-muted-foreground">{employee.load}% registrado</span>
              </div>
              <ProgressBar value={employee.load} color={employee.load >= 90 ? "destructive" : employee.load >= 75 ? "warning" : "success"} className="w-full" />
              <ul className="mt-3 space-y-1.5 text-xs text-foreground/90">
                {reasons.map((r, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <AlertTriangle className="size-3.5 text-warning mt-0.5 shrink-0" />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section>
            <h3 className="text-xs uppercase tracking-wider font-bold text-foreground/80 mb-2 flex items-center gap-1.5">
              <FolderKanban className="size-3.5" /> Projetos em que atua ({projectsActing.length})
            </h3>
            <ul className="space-y-2">
              {projectsActing.length === 0 && <li className="text-xs text-muted-foreground">Não está alocado em projetos.</li>}
              {projectsActing.map((p) => (
                <li key={p} className="rounded-lg border border-border bg-card/60 p-3 text-sm">
                  <div className="font-medium text-foreground">{p}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{tasks.filter((t) => t.project === p).length} tarefa(s) atribuída(s)</div>
                </li>
              ))}
            </ul>
          </section>

          {supervised.length > 0 && (
            <section>
              <h3 className="text-xs uppercase tracking-wider font-bold text-foreground/80 mb-2 flex items-center gap-1.5">
                <Building2 className="size-3.5" /> Projetos que supervisiona ({supervised.length})
              </h3>
              <ul className="space-y-2">
                {supervised.map((p) => (
                  <li key={p.name} className="rounded-lg border border-border bg-card/60 p-3 text-sm flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-medium text-foreground truncate">{p.name}</div>
                      <div className="text-xs text-muted-foreground">Prazo {p.deadline}</div>
                    </div>
                    <StatusBadge value={p.status} />
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section>
            <h3 className="text-xs uppercase tracking-wider font-bold text-foreground/80 mb-2 flex items-center gap-1.5">
              <ListChecks className="size-3.5" /> Tarefas atuais ({open.length})
            </h3>
            <ul className="space-y-2">
              {open.length === 0 && <li className="text-xs text-muted-foreground">Sem tarefas em aberto.</li>}
              {open.map((t) => (
                <li key={t.task} className="rounded-lg border border-border bg-card/60 p-3 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-foreground truncate">{t.task}</span>
                    <StatusBadge value={t.status} />
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">{t.project} · {t.deadline} · {t.weight}</div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </SheetContent>
    </Sheet>
  );
}