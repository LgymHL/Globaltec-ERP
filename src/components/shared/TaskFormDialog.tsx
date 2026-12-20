import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { TASK_WEIGHTS, type TaskWeight, type Task } from "@/data";
import { PriorityBar } from "@/components/shared/PriorityBar";
import { DatePickerField } from "@/components/shared/DatePickerField";
import { useApprovals } from "@/context/ApprovalsContext";
import { useUser } from "@/context/UserContext";

type FormState = {
  task: string;
  project: string;
  assignee: string;
  deadline: string;
  priority: "Baixa" | "Média" | "Alta" | "Crítica";
  status: "Não iniciada" | "Em andamento" | "Atrasada" | "Concluída";
  weight: TaskWeight;
  completionDescription?: string;
};

const defaults: FormState = {
  task: "",
  project: "",
  assignee: "",
  deadline: "",
  priority: "Média",
  status: "Não iniciada",
  weight: "Médio",
  completionDescription: "",
};

const WEIGHT_TO_LEGACY: Record<TaskWeight, FormState["priority"]> = {
  Baixo: "Baixa",
  "Médio": "Média",
  Alto: "Alta",
  "Crítico": "Crítica",
};

export function TaskFormDialog({
  open,
  onOpenChange,
  initial,
  onSubmit,
  title = "Nova Tarefa",
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: Partial<Task>;
  onSubmit: (data: FormState) => void;
  title?: string;
}) {
  const [form, setForm] = useState<FormState>({ ...defaults, ...(initial as Partial<FormState>) });
  const { recordCompletion, completions } = useApprovals();
  const { current } = useUser();
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (open) {
      const merged = { ...defaults, ...(initial as Partial<FormState>) };
      merged.priority = WEIGHT_TO_LEGACY[merged.weight];
      const existing = initial?.task ? completions[initial.task] : undefined;
      if (existing) merged.completionDescription = existing.description;
      setForm(merged);
      setTouched(false);
    }
  }, [open, initial, completions]);

  const update = <K extends keyof FormState>(k: K, v: FormState[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const wordCount = (form.completionDescription ?? "").trim().split(/\s+/).filter(Boolean).length;
  const needsCompletion = form.status === "Concluída";
  const completionValid = !needsCompletion || wordCount >= 10;
  const canSubmit = !!form.task.trim() && !!form.project.trim() && !!form.assignee.trim() && completionValid;

  const handleSave = () => {
    if (!completionValid) { setTouched(true); return; }
    if (needsCompletion) {
      recordCompletion({
        task: form.task,
        executor: current.name,
        description: form.completionDescription ?? "",
      });
    }
    onSubmit(form);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>Defina os detalhes da tarefa, incluindo prioridade e peso para o cálculo de carga.</DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <div className="grid gap-1.5">
            <Label htmlFor="t-task">Tarefa</Label>
            <Input id="t-task" value={form.task} onChange={(e) => update("task", e.target.value)} placeholder="Ex.: Revisão firmware v2.1" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="t-project">Projeto</Label>
              <Input id="t-project" value={form.project} onChange={(e) => update("project", e.target.value)} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="t-assignee">Responsável</Label>
              <Input id="t-assignee" value={form.assignee} onChange={(e) => update("assignee", e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="t-deadline">Prazo</Label>
              <DatePickerField
                id="t-deadline"
                value={(() => {
                  // Accept stored DD/MM/AA — extend to DD/MM/AAAA for the picker
                  if (!form.deadline) return "";
                  const parts = form.deadline.split("/");
                  if (parts.length !== 3) return "";
                  const [d, m, y] = parts;
                  return y.length === 2 ? `${d}/${m}/20${y}` : form.deadline;
                })()}
                onChange={(v) => {
                  // Persist DD/MM/AA to match the dataset format
                  const [d, m, y] = v.split("/");
                  update("deadline", `${d}/${m}/${y.slice(2)}`);
                }}
              />
            </div>
            <div className="grid gap-1.5">
              <Label>Status</Label>
              <Select value={form.status} onValueChange={(v) => update("status", v as FormState["status"]) }>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["Não iniciada", "Em andamento", "Atrasada", "Concluída"].map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-1.5">
            <Label>Prioridade</Label>
            <Select
              value={form.weight}
              onValueChange={(v) => {
                const w = v as TaskWeight;
                setForm((f) => ({ ...f, weight: w, priority: WEIGHT_TO_LEGACY[w] }));
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TASK_WEIGHTS.map((w) => (
                  <SelectItem key={w} value={w}>
                    <span className="inline-flex items-center gap-2">
                      <PriorityBar value={w} />
                      <span>{w}</span>
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {needsCompletion && (
            <div className="grid gap-1.5">
              <Label htmlFor="t-done">Descrição do que foi feito *</Label>
              <Textarea
                id="t-done"
                rows={4}
                value={form.completionDescription ?? ""}
                onChange={(e) => update("completionDescription", e.target.value)}
                placeholder="Descreva a entrega com pelo menos 10 palavras."
              />
              <div className="flex justify-between text-[11px]">
                <span className={completionValid ? "text-muted-foreground" : "text-destructive"}>
                  {completionValid
                    ? `${wordCount} palavras`
                    : touched
                      ? "Descreva o que foi feito em pelo menos 10 palavras para registrar a entrega."
                      : `${wordCount} / 10 palavras (mínimo 10)`}
                </span>
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button disabled={!canSubmit} onClick={handleSave}>Salvar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}