import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Plus, Pencil, Trash2, Search, BookOpen, Video, FileText, BookMarked, Library } from "lucide-react";
import { format, parseISO } from "date-fns";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DatePickerField } from "@/components/shared/DatePickerField";
import { useCuration, type CurationItem } from "@/context/CurationContext";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/curadoria")({ component: Curadoria });

const FORMAT_ICONS: Record<string, any> = {
  "PDF": FileText, "Vídeo": Video, "E-book": BookMarked, "Interativo": Library, "Banco": Library,
};
const FORMATS = ["PDF", "Vídeo", "E-book", "Interativo", "Banco"];
const STATUSES: CurationItem["status"][] = ["Em andamento", "Concluído", "Atrasado"];

function Curadoria() {
  const { list, create, update, remove } = useCuration();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<string>("Todos");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<CurationItem | null>(null);

  const filtered = list.filter((c) =>
    (filter === "Todos" || c.status === filter) &&
    c.content.toLowerCase().includes(search.toLowerCase()),
  );

  const counts = useMemo(() => ({
    total: list.length,
    ativo: list.filter((c) => c.status === "Em andamento").length,
    atrasado: list.filter((c) => c.status === "Atrasado").length,
    pronto: list.filter((c) => c.status === "Concluído").length,
  }), [list]);

  return (
    <>
      <PageHeader title="Curadoria" subtitle={`${counts.total} conteúdos · ${counts.ativo} em andamento · ${counts.atrasado} atrasados`}
        help={{ title: "Curadoria — Documentação", body: "Catálogo de conteúdos pedagógicos em produção. Edite ou exclua diretamente nos cards. Use os filtros e busca para localizar materiais." }}
        action={
          <button onClick={() => { setEditing(null); setFormOpen(true); }} className="inline-flex items-center gap-2 rounded-lg bg-primary text-primary-foreground px-4 py-2 text-sm font-medium hover:opacity-90">
            <Plus className="size-4" /> Novo conteúdo
          </button>
        } />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <Stat v={counts.total} l="Total" cls="text-primary" />
        <Stat v={counts.ativo} l="Em andamento" cls="text-warning" />
        <Stat v={counts.pronto} l="Concluídos" cls="text-success" />
        <Stat v={counts.atrasado} l="Atrasados" cls="text-destructive" />
      </div>

      <div className="flex flex-wrap items-center gap-2 mb-4">
        {["Todos", ...STATUSES].map((s) => (
          <button key={s} onClick={() => setFilter(s)} className={cn("text-sm rounded-lg px-3 py-1.5 border transition-colors",
            filter === s ? "border-primary/50 bg-primary/10 text-primary" : "border-border bg-card text-muted-foreground hover:text-foreground")}>{s}</button>
        ))}
        <div className="relative ml-auto w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar conteúdo..." className="w-full h-9 rounded-lg border border-border bg-card pl-9 pr-3 text-sm focus:outline-none focus:border-primary/50" />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.length === 0 && (
          <div className="col-span-full text-center text-sm text-muted-foreground py-12 rounded-xl border border-dashed border-border">
            Nenhum conteúdo encontrado.
          </div>
        )}
        {filtered.map((c) => {
          const Icon = FORMAT_ICONS[c.format] ?? BookOpen;
          const tone = c.status === "Atrasado" ? "border-destructive/40" : "border-border";
          return (
            <article key={c.id} className={cn("rounded-2xl border bg-card p-5 flex flex-col gap-3", tone)}>
              <div className="flex items-start justify-between gap-3">
                <div className="size-10 rounded-xl bg-card border border-border flex items-center justify-center">
                  <Icon className="size-5 text-primary" />
                </div>
                <StatusBadge value={c.status} />
              </div>
              <div>
                <h3 className="font-bold text-foreground leading-tight">{c.content}</h3>
                <p className="text-xs text-muted-foreground mt-1">{c.project}</p>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <Field k="Curador" v={c.curator} />
                <Field k="Formato" v={c.format} />
                <Field k="Prazo" v={c.deadline.split("-").reverse().join("/")} />
              </div>
              <div className="mt-auto flex gap-2 pt-3 border-t border-border/60">
                <Button size="sm" variant="outline" className="flex-1" onClick={() => { setEditing(c); setFormOpen(true); }}>
                  <Pencil className="size-3.5 mr-1.5" /> Editar
                </Button>
                <Button size="sm" variant="outline" className="text-destructive hover:text-destructive" onClick={() => { if (confirm(`Excluir "${c.content}"?`)) { remove(c.id); toast.success("Conteúdo excluído."); } }}>
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            </article>
          );
        })}
      </div>

      <CurationFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        initial={editing}
        onSubmit={(data) => {
          if (editing) { update(editing.id, data); toast.success("Conteúdo atualizado."); }
          else { create(data); toast.success("Conteúdo criado."); }
        }}
      />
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
function Field({ k, v }: { k: string; v: string }) {
  return (
    <div className="rounded-lg border border-border bg-card/60 p-2">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{k}</div>
      <div className="text-xs font-semibold text-foreground mt-0.5 truncate">{v}</div>
    </div>
  );
}

function CurationFormDialog({
  open, onOpenChange, initial, onSubmit,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  initial: CurationItem | null;
  onSubmit: (data: Omit<CurationItem, "id">) => void;
}) {
  const [content, setContent] = useState(""); const [project, setProject] = useState("");
  const [curator, setCurator] = useState(""); const [fmt, setFmt] = useState("PDF");
  const [status, setStatus] = useState<CurationItem["status"]>("Em andamento");
  const [deadline, setDeadline] = useState(format(new Date(), "dd/MM/yyyy"));

  useMemo(() => {
    if (!open) return;
    if (initial) {
      setContent(initial.content); setProject(initial.project); setCurator(initial.curator);
      setFmt(initial.format); setStatus(initial.status);
      try { setDeadline(format(parseISO(initial.deadline), "dd/MM/yyyy")); } catch { setDeadline(format(new Date(), "dd/MM/yyyy")); }
    } else {
      setContent(""); setProject(""); setCurator(""); setFmt("PDF"); setStatus("Em andamento");
      setDeadline(format(new Date(), "dd/MM/yyyy"));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initial]);

  const canSave = content.trim() && project.trim();

  const save = () => {
    const [dd, mm, yyyy] = deadline.split("/");
    onSubmit({ content, project, curator, format: fmt, status, deadline: `${yyyy}-${mm}-${dd}` });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader><DialogTitle>{initial ? "Editar conteúdo" : "Novo conteúdo"}</DialogTitle></DialogHeader>
        <div className="grid gap-3 py-2">
          <div className="grid gap-1.5"><Label>Conteúdo</Label><Input value={content} onChange={(e) => setContent(e.target.value)} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5"><Label>Projeto</Label><Input value={project} onChange={(e) => setProject(e.target.value)} /></div>
            <div className="grid gap-1.5"><Label>Curador</Label><Input value={curator} onChange={(e) => setCurator(e.target.value)} /></div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="grid gap-1.5"><Label>Formato</Label>
              <Select value={fmt} onValueChange={setFmt}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{FORMATS.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5"><Label>Status</Label>
              <Select value={status} onValueChange={(v) => setStatus(v as CurationItem["status"])}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5"><Label>Prazo</Label><DatePickerField value={deadline} onChange={setDeadline} /></div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button disabled={!canSave} onClick={save}>Salvar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}