import { useMemo } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FileText, ArrowRight, Target, Wallet, CheckCircle2, AlertOctagon, ListTodo } from "lucide-react";
import type { Project } from "@/data";
import { purchases, projectSummaries, tasks as baseTasks } from "@/data";
import { mergedTasks } from "@/lib/team-load";
import { useAiActions } from "@/context/AiActionsContext";
import { useApprovals } from "@/context/ApprovalsContext";
import { useUser } from "@/context/UserContext";
import { parseBRL, formatBRL } from "@/lib/purchase-helpers";
import { exportProjectExecutionPdf } from "@/lib/reports";

const PROJECT_OBJECTIVES: Record<string, string> = {
  "Robô Zak v2": "Entregar a segunda geração do robô educacional Zak, com firmware revisado e linha de montagem otimizada para escolas parceiras.",
  "Kit Robótico Infantil": "Disponibilizar o kit robótico infantil em larga escala para a rede pública, com manuais e suporte didático.",
  "Biblioteca Digital Escolar": "Implantar a biblioteca digital com curadoria de conteúdo STEAM para alunos do ensino fundamental II.",
  "Plataforma de Livros Interativos": "Lançar a plataforma de livros interativos com leitura assistida por IA.",
  "Portal Administrativo": "Modernizar o portal administrativo interno com autenticação e dashboards operacionais.",
  "Módulo de Curadoria de Conteúdo": "Habilitar curadores a publicar e revisar conteúdos didáticos de forma colaborativa.",
  "Sistema de Sala de Aula Inteligente": "Equipar salas de aula com sensores, Raspberry Pi e painéis integrados ao ERP.",
  "App Pais & Escola": "Aproximar pais e escolas com app de comunicação e acompanhamento pedagógico.",
  "Kit Robótica Avançada STEM+": "Produzir o kit avançado STEM+ para o ensino médio técnico.",
};

export function ProjectSummaryDialog({
  project,
  onClose,
  onOpenFull,
}: {
  project: Project | null;
  onClose: () => void;
  onOpenFull: (p: Project) => void;
}) {
  const { overlays } = useAiActions();
  const { approvals, completions } = useApprovals();
  const { current } = useUser();

  const all = useMemo(() => mergedTasks(overlays), [overlays]);

  if (!project) return null;

  const objective = PROJECT_OBJECTIVES[project.name] ?? "Projeto estratégico em execução pela equipe Globaltec.";
  const contractedValue = parseBRL(project.value ?? "0");

  const usedValue = purchases
    .filter((p) => p.project === project.name)
    .reduce((s, p) => s + parseBRL(p.total), 0);

  const pct = contractedValue > 0 ? Math.min(100, Math.round((usedValue / contractedValue) * 100)) : 0;
  const barColor = pct > 90 ? "var(--destructive)" : pct > 70 ? "var(--warning)" : "var(--success)";

  const projectTasks = all.filter((t) => t.project === project.name);
  const total = projectTasks.length;
  const done = projectTasks.filter((t) => t.status === "Concluída").length;
  const late = projectTasks.filter((t) => t.status === "Atrasada").length;

  const projectApprovals = approvals.filter((a) => a.project === project.name);

  const handleGenerateReport = () => {
    const completed = projectTasks
      .filter((t) => t.status === "Concluída")
      .map((t) => ({ ...t, completion: completions[t.task] }));
    const pending = projectTasks.filter((t) => t.status !== "Concluída");
    exportProjectExecutionPdf({
      project,
      periodLabel: `Início → ${new Date().toLocaleDateString("pt-BR")}`,
      completedTasks: completed,
      pendingTasks: pending,
      approvals: projectApprovals,
    });
  };

  // Suppress unused warnings for static fallbacks
  void baseTasks; void projectSummaries; void current;

  return (
    <Dialog open={!!project} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {project.name}
            <span className="text-xs font-medium px-2 py-0.5 rounded-full border border-border bg-muted/40 text-muted-foreground">
              {project.status}
            </span>
          </DialogTitle>
          <DialogDescription className="sr-only">Resumo do projeto</DialogDescription>
        </DialogHeader>

        <div className="grid gap-3 py-1">
          <Card icon={Target} label="Objetivo">
            <p className="text-sm text-foreground/90 leading-relaxed">{objective}</p>
          </Card>

          <div className="grid grid-cols-2 gap-3">
            <Card icon={Wallet} label="Valor contratado">
              <div className="text-lg font-bold tabular-nums">{formatBRL(contractedValue)}</div>
            </Card>
            <Card icon={Wallet} label="Insumos utilizados">
              <div className="text-lg font-bold tabular-nums">{formatBRL(usedValue)}</div>
            </Card>
          </div>

          <Card icon={Wallet} label={`Orçamento consumido — ${pct}%`}>
            <div className="h-2 w-full rounded-full bg-muted overflow-hidden mt-1">
              <div style={{ width: `${pct}%`, background: barColor }} className="h-full rounded-full transition-[width] duration-300 ease-out" />
            </div>
            <div className="text-[11px] text-muted-foreground mt-1.5">
              Verde ≤70% · Amarelo 71–90% · Vermelho &gt;90%
            </div>
          </Card>

          <div className="grid grid-cols-3 gap-3">
            <Counter icon={ListTodo} label="Tarefas" value={total} color="text-foreground" />
            <Counter icon={CheckCircle2} label="Concluídas" value={done} color="text-success" />
            <Counter icon={AlertOctagon} label="Em atraso" value={late} color="text-destructive" />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={handleGenerateReport}>
            <FileText className="size-4 mr-1.5" /> Gerar Relatório
          </Button>
          <Button onClick={() => onOpenFull(project)}>
            Ver projeto completo <ArrowRight className="size-4 ml-1.5" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Card({ icon: Icon, label, children }: { icon: any; label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-border bg-card/60 p-3">
      <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-muted-foreground mb-1.5">
        <Icon className="size-3.5" /> {label}
      </div>
      {children}
    </div>
  );
}

function Counter({ icon: Icon, label, value, color }: { icon: any; label: string; value: number; color: string }) {
  return (
    <div className="rounded-lg border border-border bg-card/60 p-3">
      <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-muted-foreground">
        <Icon className="size-3.5" /> {label}
      </div>
      <div className={`text-2xl font-bold mt-0.5 ${color}`}>{value}</div>
    </div>
  );
}