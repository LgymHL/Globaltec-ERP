import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DatePickerField } from "@/components/shared/DatePickerField";
import type { Requirement } from "@/data";
import { useUser } from "@/context/UserContext";
import { format } from "date-fns";

type FormState = Omit<Requirement, "id">;

const types: Requirement["type"][] = ["Alerta", "Compra", "Aprovação", "Solicitação"];
const statuses: Requirement["status"][] = ["Pendente", "Em análise", "Aprovado"];

export function RequirementFormDialog({
  open,
  onOpenChange,
  initial,
  onSubmit,
  title,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  initial?: Partial<Requirement>;
  onSubmit: (data: FormState) => void;
  title?: string;
}) {
  const { current } = useUser();
  const [form, setForm] = useState<FormState>({
    type: "Solicitação",
    status: "Pendente",
    title: "",
    text: "",
    author: current.name,
    project: "",
    date: format(new Date(), "dd/MM/yy"),
    read: false,
  });

  useEffect(() => {
    if (!open) return;
    setForm({
      type: (initial?.type as any) ?? "Solicitação",
      status: (initial?.status as any) ?? "Pendente",
      title: initial?.title ?? "",
      text: initial?.text ?? "",
      author: initial?.author ?? current.name,
      project: initial?.project ?? "",
      date: initial?.date ?? format(new Date(), "dd/MM/yy"),
      read: initial?.read ?? false,
    });
  }, [open, initial, current.name]);

  const upd = <K extends keyof FormState>(k: K, v: FormState[K]) => setForm((f) => ({ ...f, [k]: v }));
  const canSave = form.title.trim() && form.text.trim() && form.project.trim();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader><DialogTitle>{title ?? "Novo Requerimento"}</DialogTitle></DialogHeader>
        <div className="grid gap-3 py-2">
          <div className="grid gap-1.5">
            <Label>Título</Label>
            <Input value={form.title} onChange={(e) => upd("title", e.target.value)} />
          </div>
          <div className="grid gap-1.5">
            <Label>Descrição</Label>
            <Textarea rows={3} value={form.text} onChange={(e) => upd("text", e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5">
              <Label>Tipo</Label>
              <Select value={form.type} onValueChange={(v) => upd("type", v as any)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{types.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5">
              <Label>Status</Label>
              <Select value={form.status} onValueChange={(v) => upd("status", v as any)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{statuses.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5">
              <Label>Projeto</Label>
              <Input value={form.project} onChange={(e) => upd("project", e.target.value)} />
            </div>
            <div className="grid gap-1.5">
              <Label>Data</Label>
              <DatePickerField
                value={form.date.length === 8 ? `${form.date.slice(0,6)}20${form.date.slice(6)}` : form.date}
                onChange={(d) => {
                  // Persist in DD/MM/AA to match dataset style
                  const [dd, mm, yyyy] = d.split("/");
                  upd("date", `${dd}/${mm}/${yyyy.slice(2)}`);
                }}
              />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button disabled={!canSave} onClick={() => { onSubmit(form); onOpenChange(false); }}>Salvar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}