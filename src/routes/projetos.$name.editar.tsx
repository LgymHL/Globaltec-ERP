import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowLeft, Plus, Save, Trash2, UserPlus, X } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { PriorityBar } from "@/components/shared/PriorityBar";
import { TaskFormDialog } from "@/components/shared/TaskFormDialog";
import { DatePickerField } from "@/components/shared/DatePickerField";
import { useProjects } from "@/context/ProjectsContext";
import { useAiActions } from "@/context/AiActionsContext";
import { mergedTasks } from "@/lib/team-load";
import type { Project, ProjectStatus } from "@/data";
import { toast } from "sonner";

export const Route = createFileRoute("/projetos/$name/editar")({
  component: EditarProjeto,
});

const STATUSES: ProjectStatus[] = ["Em andamento", "Atrasado", "Concluído", "Pausado"];
const TYPES: NonNullable<Project["type"]>[] = ["Hardware", "Software", "Ambos"];

function EditarProjeto() {
  const { name } = Route.useParams();
  const projectName = decodeURIComponent(name);
  const navigate = useNavigate();
  const { getProject, getTeam, updateProject, setTeam, deleteProject } = useProjects();
  const { overlays, createTask } = useAiActions();

  const original = getProject(projectName);

  const projectTasks = useMemo(
    () => mergedTasks(overlays).filter((t) => t.project === projectName),
    [overlays, projectName],
  );

  // Initial team: stored override OR derived from current task assignees.
  const storedTeam = getTeam(projectName);
  const initialTeam = storedTeam.length
    ? storedTeam
    : Array.from(new Set(projectTasks.map((t) => t.assignee)));

  const [form, setForm] = useState<Project>(
    original ?? {
      name: projectName,
      type: "Software",
      supervisor: "",
      deadline: "",
      value: "",
      status: "Em andamento",
      progress: 0,
    },
  );
  const [team, setLocalTeam] = useState<string[]>(initialTeam);
  const [newMember, setNewMember] = useState("");
  const [taskOpen, setTaskOpen] = useState(false);

  // Delete flow
  const [confirm1, setConfirm1] = useState(false);
  const [confirm2, setConfirm2] = useState(false);
  const [typedName, setTypedName] = useState("");

  if (!original) {
    return (
      <div className="space-y-4">
        <PageHeader title="Projeto não encontrado" subtitle={projectName} />
        <Button variant="outline" onClick={() => navigate({ to: "/projetos" })}>
          <ArrowLeft className="size-4 mr-1.5" /> Voltar
        </Button>
      </div>
    );
  }

  const upd = <K extends keyof Project>(k: K, v: Project[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const addMember = () => {
    const v = newMember.trim();
    if (!v || team.includes(v)) return;
    setLocalTeam((t) => [...t, v]);
    setNewMember("");
  };
  const removeMember = (m: string) => setLocalTeam((t) => t.filter((x) => x !== m));

  const handleSave = () => {
    updateProject(projectName, {
      type: form.type,
      supervisor: form.supervisor,
      deadline: form.deadline,
      value: form.value,
      status: form.status,
      progress: form.progress,
    });
    setTeam(projectName, team);
    toast.success("Alterações salvas no projeto.");
    navigate({ to: "/projetos" });
  };

  const handleDelete = () => {
    deleteProject(projectName);
    toast.success(`Projeto "${projectName}" excluído.`);
    navigate({ to: "/projetos" });
  };

  const nameMatches = typedName === projectName;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Editar — ${projectName}`}
        subtitle="Atualize os dados, equipe e tarefas do projeto"
        action={
          <Button variant="outline" onClick={() => navigate({ to: "/projetos" })}>
            <ArrowLeft className="size-4 mr-1.5" /> Voltar
          </Button>
        }
      />

      {/* Dados básicos */}
      <section className="rounded-xl border border-border bg-card p-5 space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-foreground/80">Dados do projeto</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Nome">
            <Input value={form.name} disabled />
          </Field>
          <Field label="Tipo">
            <Select value={form.type ?? "Software"} onValueChange={(v) => upd("type", v as Project["type"])}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Supervisor">
            <Input value={form.supervisor} onChange={(e) => upd("supervisor", e.target.value)} />
          </Field>
          <Field label="Prazo">
            <DatePickerField value={form.deadline} onChange={(v) => upd("deadline", v)} />
          </Field>
          <Field label="Valor contratado">
            <Input value={form.value ?? ""} onChange={(e) => upd("value", e.target.value)} placeholder="R$ 0,00" />
          </Field>
          <Field label="Status">
            <Select value={form.status} onValueChange={(v) => upd("status", v as ProjectStatus)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </Field>
        </div>
      </section>

      {/* Equipe */}
      <section className="rounded-xl border border-border bg-card p-5 space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-foreground/80">Membros da equipe</h3>
        <div className="flex flex-wrap gap-2">
          {team.length === 0 && (
            <div className="text-xs text-muted-foreground">Nenhum membro adicionado ainda.</div>
          )}
          {team.map((m) => (
            <span key={m} className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/40 px-2.5 py-1 text-xs">
              {m}
              <button
                onClick={() => removeMember(m)}
                className="text-muted-foreground hover:text-destructive"
                aria-label={`Remover ${m}`}
              >
                <X className="size-3" />
              </button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <Input
            placeholder="Nome do novo membro"
            value={newMember}
            onChange={(e) => setNewMember(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addMember())}
          />
          <Button variant="outline" onClick={addMember}>
            <UserPlus className="size-4 mr-1.5" /> Adicionar
          </Button>
        </div>
      </section>

      {/* Tarefas */}
      <section className="rounded-xl border border-border bg-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold uppercase tracking-wider text-foreground/80">Tarefas do projeto</h3>
          <Button onClick={() => setTaskOpen(true)} size="sm">
            <Plus className="size-4 mr-1.5" /> Nova tarefa
          </Button>
        </div>
        <ul className="space-y-2">
          {projectTasks.length === 0 && (
            <li className="text-xs text-muted-foreground">Nenhuma tarefa vinculada.</li>
          )}
          {projectTasks.map((t, i) => (
            <li key={`${t.task}-${i}`} className="rounded-lg border border-border bg-card/60 p-3 text-sm flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <PriorityBar value={t.weight} />
                  <span className="font-medium text-foreground">{t.task}</span>
                </div>
                <div className="text-xs text-muted-foreground mt-1">{t.assignee} · {t.deadline}</div>
              </div>
              <StatusBadge value={t.status} />
            </li>
          ))}
        </ul>
      </section>

      {/* Ações */}
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="outline" onClick={() => navigate({ to: "/projetos" })}>Cancelar</Button>
        <Button onClick={handleSave}>
          <Save className="size-4 mr-1.5" /> Salvar alterações
        </Button>
      </div>

      {/* Zona de exclusão */}
      <section className="pt-6 mt-6 border-t border-border">
        <button
          onClick={() => setConfirm1(true)}
          className="inline-flex items-center gap-1.5 text-xs text-destructive/80 hover:text-destructive transition-colors"
        >
          <Trash2 className="size-3.5" /> Excluir projeto
        </button>
      </section>

      <TaskFormDialog
        open={taskOpen}
        onOpenChange={setTaskOpen}
        initial={{ project: projectName }}
        title="Nova tarefa"
        onSubmit={(data) => {
          createTask({
            task: data.task,
            project: data.project,
            assignee: data.assignee,
            deadline: data.deadline,
            priority: data.priority,
            status: data.status,
            weight: data.weight,
          });
          toast.success(`Tarefa "${data.task}" adicionada ao projeto.`);
        }}
      />

      {/* Confirmação 1 */}
      <Dialog open={confirm1} onOpenChange={setConfirm1}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-destructive">Excluir projeto</DialogTitle>
            <DialogDescription>
              Atenção: esta ação é irreversível. Todos os dados, tarefas e histórico deste projeto serão permanentemente removidos.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirm1(false)}>Cancelar</Button>
            <Button
              variant="destructive"
              onClick={() => { setConfirm1(false); setTypedName(""); setConfirm2(true); }}
            >
              Continuar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirmação 2 */}
      <Dialog open={confirm2} onOpenChange={(o) => { setConfirm2(o); if (!o) setTypedName(""); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-destructive">Confirmação final</DialogTitle>
            <DialogDescription>
              Digite <span className="font-semibold text-foreground">{projectName}</span> para confirmar a exclusão.
            </DialogDescription>
          </DialogHeader>
          <div className="py-2">
            <Label htmlFor="confirm-name" className="sr-only">Nome do projeto</Label>
            <Input
              id="confirm-name"
              value={typedName}
              onChange={(e) => setTypedName(e.target.value)}
              placeholder={projectName}
              autoFocus
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setConfirm2(false); setTypedName(""); }}>Cancelar</Button>
            <Button variant="destructive" disabled={!nameMatches} onClick={handleDelete}>
              Excluir definitivamente
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}