import { createFileRoute } from "@tanstack/react-router";
import { KosmusIcon } from "@/components/brand/KosmusIcon";
import { useState } from "react";
import { Plus, Search, Mail, AlertTriangle, ShoppingCart, CheckSquare, FileText, Pencil, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { type Requirement } from "@/data";
import { useRequirements } from "@/context/RequirementsContext";
import { RequirementFormDialog } from "@/components/requerimentos/RequirementFormDialog";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/requerimentos")({ component: Requerimentos });

const filters = ["Todos", "Não lidos", "Lidos", "Solicitações", "Compras", "Aprovações"];

const typeIcon: Record<string, any> = { Alerta: AlertTriangle, Compra: ShoppingCart, Aprovação: CheckSquare, Solicitação: FileText };
const typeColor: Record<string, string> = { Alerta: "text-destructive bg-destructive/15", Compra: "text-warning bg-warning/15", Aprovação: "text-success bg-success/15", Solicitação: "text-primary bg-primary/15" };

function Requerimentos() {
  const [filter, setFilter] = useState("Todos");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Requirement | null>(null);
  const [summary, setSummary] = useState<number | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Requirement | null>(null);
  const { list, create, update, remove } = useRequirements();

  const rows = list.filter((r) => {
    if (filter === "Não lidos" && r.read) return false;
    if (filter === "Lidos" && !r.read) return false;
    if (filter === "Solicitações" && r.type !== "Solicitação") return false;
    if (filter === "Compras" && r.type !== "Compra") return false;
    if (filter === "Aprovações" && r.type !== "Aprovação") return false;
    if (search && !r.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <>
      <PageHeader title="Requerimentos" subtitle={`${rows.filter((r) => !r.read).length} não lidos · ${list.length} total`}
        help={{ title: "Documentação da tela — Requerimentos", body: "Central de comunicação interna: alertas, pedidos de compra, aprovações e solicitações. Use 'Resumir com IA' para entender rapidamente o conteúdo de um requerimento." }}
        action={
        <button onClick={() => { setEditing(null); setFormOpen(true); }} className="inline-flex items-center gap-2 rounded-lg bg-primary text-primary-foreground px-4 py-2 text-sm font-medium hover:opacity-90"><Plus className="size-4" /> Novo Requerimento</button>
      } />

      <div className="flex flex-wrap items-center gap-2 mb-4">
        {filters.map((f) => (
          <button key={f} onClick={() => setFilter(f)} className={cn("text-sm rounded-lg px-3 py-1.5 border transition-colors",
            filter === f ? "border-primary/50 bg-primary/10 text-primary" : "border-border bg-card text-muted-foreground hover:text-foreground")}>{f}</button>
        ))}
        <div className="relative ml-auto w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar..." className="w-full h-9 rounded-lg border border-border bg-card pl-9 pr-3 text-sm focus:outline-none focus:border-primary/50" />
        </div>
      </div>

      <div className="grid lg:grid-cols-5 gap-4">
        <div className="lg:col-span-3 space-y-3">
          {rows.map((r) => {
            const Icon = typeIcon[r.type];
            const isOpen = selected?.id === r.id;
            return (
              <div key={r.id} onClick={() => setSelected(r)} className={cn("rounded-xl border bg-card p-4 cursor-pointer transition-colors",
                isOpen ? "border-primary/50 bg-primary/5" : "border-border hover:border-border/80 hover:bg-muted/20")}>
                <div className="flex items-start gap-3">
                  <div className={cn("size-9 rounded-lg flex items-center justify-center shrink-0", typeColor[r.type])}><Icon className="size-4" /></div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className={cn("text-[10px] uppercase tracking-wider font-bold rounded-full px-2 py-0.5", typeColor[r.type])}>{r.type}</span>
                      <StatusBadge value={r.status} />
                      {!r.read && <span className="size-2 rounded-full bg-primary" />}
                    </div>
                    <h3 className="text-sm font-semibold text-foreground">{r.title}</h3>
                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{r.text}</p>
                    <div className="text-[11px] text-muted-foreground mt-2">{r.author} · {r.project} · {r.date}</div>
                    <button onClick={(e) => { e.stopPropagation(); setSummary(summary === r.id ? null : r.id); }} className="mt-3 inline-flex items-center gap-1.5 text-xs rounded-md border border-primary/30 bg-primary/10 text-primary px-2.5 py-1 hover:bg-primary/20">
                      <KosmusIcon variant="mono" className="w-3.5" /> Resumir com IA
                    </button>
                    {summary === r.id && (
                      <div className="mt-3 rounded-lg border border-primary/30 bg-primary/5 p-3 text-xs space-y-2">
                        <div><span className="font-semibold text-primary">Resumo:</span> <span className="text-foreground/90">Este requerimento indica uma pendência operacional que pode afetar prazo, aprovação ou fluxo de entrega.</span></div>
                        <div><span className="font-semibold text-primary">Sugestão de ação:</span> <span className="text-foreground/90">Priorizar análise, definir responsável e registrar decisão no ERP.</span></div>
                      </div>
                    )}
                    <div className="mt-3 flex gap-2" onClick={(e) => e.stopPropagation()}>
                      <button onClick={() => { setEditing(r); setFormOpen(true); }} className="inline-flex items-center gap-1.5 text-xs rounded-md border border-border bg-card px-2.5 py-1 hover:bg-muted">
                        <Pencil className="size-3" /> Editar
                      </button>
                      <button
                        onClick={() => { if (confirm(`Excluir "${r.title}"?`)) { remove(r.id); setSelected(null); toast.success("Requerimento excluído."); } }}
                        className="inline-flex items-center gap-1.5 text-xs rounded-md border border-destructive/30 bg-destructive/5 text-destructive px-2.5 py-1 hover:bg-destructive/15"
                      >
                        <Trash2 className="size-3" /> Excluir
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-2">
          <div className="rounded-xl border border-border bg-card p-6 sticky top-20 min-h-[300px] flex items-center justify-center">
            {selected ? (
              <div className="w-full">
                <div className="flex items-center gap-2 mb-3">
                  <StatusBadge value={selected.type} />
                  <StatusBadge value={selected.status} />
                </div>
                <h3 className="text-lg font-bold text-foreground mb-2">{selected.title}</h3>
                <p className="text-sm text-foreground/90 leading-relaxed">{selected.text}</p>
                <div className="mt-4 pt-4 border-t border-border text-sm">
                  <div className="text-muted-foreground">Autor</div>
                  <div className="text-foreground font-medium">{selected.author}</div>
                  <div className="text-muted-foreground mt-2">Projeto</div>
                  <div className="text-foreground font-medium">{selected.project}</div>
                  <div className="text-muted-foreground mt-2">Data</div>
                  <div className="text-foreground font-medium">{selected.date}</div>
                </div>
                <div className="mt-4 flex gap-2">
                  <button onClick={() => { setEditing(selected); setFormOpen(true); }} className="inline-flex items-center gap-1.5 text-xs rounded-md border border-border bg-card px-3 py-1.5 hover:bg-muted">
                    <Pencil className="size-3.5" /> Editar
                  </button>
                  <button
                    onClick={() => { if (confirm(`Excluir "${selected.title}"?`)) { remove(selected.id); setSelected(null); toast.success("Requerimento excluído."); } }}
                    className="inline-flex items-center gap-1.5 text-xs rounded-md border border-destructive/30 bg-destructive/5 text-destructive px-3 py-1.5 hover:bg-destructive/15"
                  >
                    <Trash2 className="size-3.5" /> Excluir
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center text-muted-foreground">
                <Mail className="size-10 mx-auto mb-3 opacity-50" />
                <p className="text-sm">Clique em um item para ver detalhes</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <RequirementFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        initial={editing ?? undefined}
        title={editing ? "Editar Requerimento" : "Novo Requerimento"}
        onSubmit={(data) => {
          if (editing) {
            update(editing.id, data);
            toast.success("Requerimento atualizado.");
            setSelected((s) => s && s.id === editing.id ? { ...s, ...data } : s);
          } else {
            create(data);
            toast.success("Requerimento criado.");
          }
        }}
      />
    </>
  );
}