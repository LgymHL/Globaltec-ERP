import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { KosmusIcon } from "@/components/brand/KosmusIcon";
import { useState } from "react";
import { Plus, Pencil, AlertTriangle, Users, Package, ListChecks, X, FileText, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { ResponsiveDataView } from "@/components/shared/ResponsiveDataView";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { PriorityBar } from "@/components/shared/PriorityBar";
import { ProgressBar } from "@/components/shared/ProgressBar";
import { projectSummaries, type Project } from "@/data";
import { useProjects } from "@/context/ProjectsContext";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { ProjectSummaryDialog } from "@/components/projetos/ProjectSummaryDialog";
import { useApprovals, formatApprovalLine } from "@/context/ApprovalsContext";
import { useUser } from "@/context/UserContext";
import { exportProjectExecutionPdf } from "@/lib/reports";
import { useAiActions } from "@/context/AiActionsContext";
import { mergedTasks } from "@/lib/team-load";
import { toast } from "sonner";

export const Route = createFileRoute("/projetos/")({ component: Projetos });

const filters = ["Todos", "Em andamento", "Atrasado", "Concluído", "Pausado"];

function Projetos() {
  const navigate = useNavigate();
  const { visibleProjects } = useProjects();
  const [filter, setFilter] = useState("Todos");
  const [search, setSearch] = useState("");
  const [summary, setSummary] = useState<Project | null>(null);
  const [detail, setDetail] = useState<Project | null>(null);
  const [view, setView] = useState<"table" | "cards">("table");

  const rows = visibleProjects.filter((p) =>
    (filter === "Todos" || p.status === filter) &&
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <PageHeader
        title="Projetos"
        subtitle={`${visibleProjects.length} projetos cadastrados`}
        help={{
          title: "Documentação da tela — Projetos",
          body:
            "Esta tela permite acompanhar projetos, prazos, responsáveis, progresso, orçamento, tarefas vinculadas, requerimentos e compras associadas. Clique em um projeto para abrir o resumo consolidado. O botão Analisar usa dados simulados de IA para indicar riscos, gargalos e próximos passos.",
        }}
        action={
          <button className="inline-flex items-center gap-2 rounded-lg bg-primary text-primary-foreground px-4 py-2 text-sm font-medium hover:opacity-90 transition-opacity">
            <Plus className="size-4" /> Novo Projeto
          </button>
        }
      />

      <ResponsiveDataView<Project>
        filters={filters}
        activeFilter={filter}
        onFilterChange={setFilter}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Buscar projeto..."
        viewToggle={{ mode: view, onChange: setView }}
        rows={rows}
        rowKey={(r) => r.name}
        onRowClick={(r) => setSummary(r)}
        columns={[
          { key: "name", header: "Nome", primary: true, cell: (r) => <span className="font-medium text-foreground">{r.name}</span> },
          { key: "type", header: "Tipo", cell: (r) => r.type },
          { key: "sup", header: "Supervisor", cell: (r) => r.supervisor },
          { key: "dl", header: "Prazo", cell: (r) => r.deadline },
          { key: "val", header: "Valor", cell: (r) => <span className="tabular-nums">{r.value}</span> },
          { key: "st", header: "Status", cell: (r) => <StatusBadge value={r.status} /> },
          { key: "pr", header: "Progresso", cell: (r) => <ProgressBar value={r.progress} className="w-full max-w-[160px]" /> },
          {
            key: "act",
            header: "Ações",
            cell: (r) => (
              <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={() => setSummary(r)}
                  className="inline-flex items-center gap-1.5 rounded-md bg-primary/15 text-primary border border-primary/30 px-2.5 py-1 text-xs font-medium hover:bg-primary/25"
                >
                  <KosmusIcon variant="mono" className="w-4" /> Analisar
                </button>
                <button
                  onClick={() => navigate({ to: "/projetos/$name/editar", params: { name: r.name } })}
                  className="size-7 rounded-md hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground"
                  aria-label="Editar projeto"
                >
                  <Pencil className="size-3.5" />
                </button>
              </div>
            ),
          },
        ]}
        mobileCard={(r) => (
          <div className="space-y-2.5 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="text-base font-semibold text-foreground break-words">{r.name}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{r.type} · {r.supervisor}</div>
              </div>
              <StatusBadge value={r.status} />
            </div>
            <ProgressBar value={r.progress} className="w-full" />
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div><div className="text-muted-foreground">Prazo</div><div className="text-foreground font-medium">{r.deadline}</div></div>
              <div><div className="text-muted-foreground">Valor</div><div className="text-foreground font-medium">{r.value}</div></div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={(e) => { e.stopPropagation(); setSummary(r); }}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-md bg-primary/15 text-primary border border-primary/30 px-3 py-1.5 text-xs font-medium hover:bg-primary/25"
              >
                <KosmusIcon variant="mono" className="w-4" /> Analisar
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); navigate({ to: "/projetos/$name/editar", params: { name: r.name } }); }}
                className="inline-flex items-center justify-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium hover:bg-muted"
                aria-label="Editar projeto"
              >
                <Pencil className="size-3.5" /> Editar
              </button>
            </div>
          </div>
        )}
      />

      <ProjectSummaryDialog
        project={summary}
        onClose={() => setSummary(null)}
        onOpenFull={(p) => { setSummary(null); setDetail(p); }}
      />
      <ProjectDrawer project={detail} onClose={() => setDetail(null)} />
    </>
  );
}

function ProjectDrawer({ project, onClose }: { project: Project | null; onClose: () => void }) {
  const summary = project ? projectSummaries[project.name] ?? projectSummaries["Robô Zak v2"] : null;
  const { approvals, approveStage, completions } = useApprovals();
  const { current } = useUser();
  const { overlays } = useAiActions();
  const projectName = project?.name ?? "";
  const projectApprovals = approvals.filter((a) => a.project === projectName);
  const isManager = ["Administrador", "Diretor", "Gerente"].some((r) =>
    (current.role ?? "").toLowerCase().includes(r.toLowerCase()),
  );
  const handleApprove = (stage: string) => {
    if (!project) return;
    const rec = approveStage({ project: project.name, stage, approver: current.name });
    toast.success(`Etapa aprovada — Registro ${rec.hash.slice(0, 12)}…`);
  };
  const handleReport = () => {
    if (!project) return;
    const all = mergedTasks(overlays).filter((t) => t.project === project.name);
    const completed = all.filter((t) => t.status === "Concluída").map((t) => ({ ...t, completion: completions[t.task] }));
    const pending = all.filter((t) => t.status !== "Concluída");
    exportProjectExecutionPdf({
      project,
      periodLabel: `Início → ${new Date().toLocaleDateString("pt-BR")}`,
      completedTasks: completed,
      pendingTasks: pending,
      approvals: projectApprovals,
    });
  };

  return (
    <Sheet open={!!project} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-full sm:max-w-2xl bg-card border-l border-border p-0 flex flex-col [&>button]:hidden">
        {project && summary && (
          <>
            <div className="flex items-start gap-3 px-5 py-4 border-b border-border bg-card-alt">
              <div className="size-10 rounded-xl bg-kosmus flex items-center justify-center shrink-0">
                <KosmusIcon className="w-7" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs text-muted-foreground uppercase tracking-wider">Resumo do Projeto</div>
                <div className="font-bold text-foreground text-lg leading-tight truncate">{project.name}</div>
              </div>
              <button
                onClick={handleReport}
                className="inline-flex items-center gap-1.5 rounded-md border border-primary/30 bg-primary/15 text-primary px-2.5 py-1 text-xs font-medium hover:bg-primary/25"
              >
                <FileText className="size-3.5" /> Relatório de Execução
              </button>
              <button onClick={onClose} className="size-8 rounded-md hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground">
                <X className="size-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              <Section title="Visão geral">
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <Field k="Supervisor" v={project.supervisor} />
                  <Field k="Prazo" v={project.deadline} />
                  <Field k="Orçamento" v={summary.budget} />
                  <Field k="Status" v={<StatusBadge value={project.status} />} />
                  <Field k="Progresso" v={<ProgressBar value={project.progress} className="w-full" />} />
                  <Field k="Risco de atraso" v={<span className={cn("font-semibold", summary.riskLevel === "Alto" ? "text-destructive" : summary.riskLevel === "Médio" ? "text-warning" : "text-success")}>{summary.riskLevel} ({summary.riskPercent}%)</span>} />
                </div>
              </Section>

              <Section title="Tarefas vinculadas">
                <ul className="space-y-2">
                  {summary.tasks.map((t) => (
                    <li key={t.task} className="rounded-lg border border-border bg-card/60 p-3 text-sm">
                      <div className="flex items-center gap-2 flex-wrap">
                        <PriorityBar value={t.priority} />
                        <span className="font-medium text-foreground">{t.task}</span>
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">{t.assignee} · {t.deadline} · <span className="text-foreground">{t.status}</span></div>
                    </li>
                  ))}
                </ul>
              </Section>

              <Section title="Etapas">
                <ul className="space-y-2">
                  {summary.stages.map((s) => (
                    <li key={s.stage} className="rounded-lg border border-border bg-card/60 p-3 text-sm">
                      <div className="flex justify-between items-center mb-1.5">
                        <span className="font-medium text-foreground">{s.stage}</span>
                        <span className="text-xs text-muted-foreground">{s.forecast}</span>
                      </div>
                      <ProgressBar value={s.progress} className="w-full" />
                      <div className="text-xs text-muted-foreground mt-1.5">Bloqueio: {s.blockers}</div>
                      {(() => {
                        const ap = projectApprovals.find((a) => a.stage === s.stage);
                        return ap ? (
                          <div className="mt-2 rounded-md border border-success/30 bg-success/5 px-2 py-1.5 text-[11px] text-success flex items-start gap-1.5">
                            <ShieldCheck className="size-3.5 mt-0.5 shrink-0" />
                            <span className="break-all">{formatApprovalLine(ap)}</span>
                          </div>
                        ) : isManager ? (
                          <button
                            onClick={() => handleApprove(s.stage)}
                            className="mt-2 inline-flex items-center gap-1.5 rounded-md border border-border bg-card hover:bg-muted px-2 py-1 text-[11px] font-medium text-foreground"
                          >
                            <ShieldCheck className="size-3.5" /> Aprovar etapa
                          </button>
                        ) : null;
                      })()}
                    </li>
                  ))}
                </ul>
              </Section>

              <Section title="Requerimentos vinculados">
                <ul className="space-y-2">
                  {summary.linkedRequirements.map((r) => (
                    <li key={r.title} className="rounded-lg border border-border bg-card/60 p-3 text-sm">
                      <div className="flex items-center gap-2 mb-1 flex-wrap"><StatusBadge value={r.type} /><StatusBadge value={r.status} /></div>
                      <div className="font-medium text-foreground">{r.title}</div>
                      <div className="text-xs text-muted-foreground mt-1">{r.author} · {r.date}</div>
                    </li>
                  ))}
                </ul>
              </Section>

              <Section title="Compras vinculadas">
                <ul className="space-y-2">
                  {summary.linkedPurchases.map((p) => (
                    <li key={p.item} className="rounded-lg border border-border bg-card/60 p-3 text-sm">
                      <div className="font-medium text-foreground">{p.item}</div>
                      <div className="text-xs text-muted-foreground mt-1">{p.type} · {p.supplier} · <span className="text-foreground">{p.status}</span></div>
                      <div className="text-xs text-muted-foreground mt-1">Impacto: {p.impact}</div>
                    </li>
                  ))}
                </ul>
              </Section>

              <Section title="Recomendações da IA" highlight>
                <div className="grid sm:grid-cols-2 gap-3">
                  <RecCard icon={AlertTriangle} title="Risco" items={[summary.aiRecommendations.risk]} tone="destructive" />
                  <RecCard icon={Users} title="Gargalos principais" items={summary.aiRecommendations.bottlenecks} tone="orange" />
                  <RecCard icon={Package} title="Dependências pendentes" items={summary.aiRecommendations.pendingDeps} tone="warning" />
                  <RecCard icon={ListChecks} title="Próximos passos" items={summary.aiRecommendations.nextSteps} tone="primary" />
                </div>
              </Section>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

function Section({ title, children, highlight }: { title: string; children: React.ReactNode; highlight?: boolean }) {
  return (
    <section>
      <h3 className={cn("text-sm font-bold uppercase tracking-wider mb-2", highlight ? "text-primary" : "text-foreground/80")}>{title}</h3>
      {children}
    </section>
  );
}

function Field({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-border bg-card/60 p-3">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{k}</div>
      <div className="text-sm font-semibold text-foreground mt-0.5">{v}</div>
    </div>
  );
}

function RecCard({ icon: Icon, title, items, tone }: { icon: any; title: string; items: string[]; tone: "destructive"|"orange"|"warning"|"primary" }) {
  const toneCls = tone === "destructive" ? "text-destructive border-destructive/30 bg-destructive/5"
    : tone === "orange" ? "text-orange border-orange/30 bg-orange/5"
    : tone === "warning" ? "text-warning border-warning/30 bg-warning/5"
    : "text-primary border-primary/30 bg-primary/5";
  return (
    <div className={cn("rounded-lg border p-3", toneCls)}>
      <div className="flex items-center gap-2 mb-2 font-semibold text-sm"><Icon className="size-4" /> {title}</div>
      <ul className="space-y-1 text-xs text-foreground/90">
        {items.map((i) => <li key={i}>• {i}</li>)}
      </ul>
    </div>
  );
}