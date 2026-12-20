import { createFileRoute } from "@tanstack/react-router";
import { KosmusIcon } from "@/components/brand/KosmusIcon";
import { useState } from "react";
import { Plus, Star, Pencil, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { ResponsiveDataView } from "@/components/shared/ResponsiveDataView";
import { StatusBadge, TrustBadge } from "@/components/shared/StatusBadge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { suppliers } from "@/data";

export const Route = createFileRoute("/fornecedores")({ component: Fornecedores });

function Fornecedores() {
  const [open, setOpen] = useState<typeof suppliers[number] | null>(null);

  return (
    <>
      <PageHeader title="Fornecedores" subtitle="7 fornecedores cadastrados"
        help={{ title: "Documentação da tela — Fornecedores", body: "Cadastro de fornecedores com histórico de pedidos, taxa de atraso, avaliação e confiabilidade. O botão Score IA usa dados simulados para indicar o nível de risco de cada parceiro." }}
        action={
        <button className="inline-flex items-center gap-2 rounded-lg bg-primary text-primary-foreground px-4 py-2 text-sm font-medium hover:opacity-90"><Plus className="size-4" /> Adicionar Fornecedor</button>
      } />

      <ResponsiveDataView
        columns={[
          { key: "n", header: "Nome", primary: true, cell: (r) => <span className="font-medium text-foreground">{r.name}</span> },
          { key: "c", header: "CNPJ", cell: (r) => <span className="tabular-nums text-muted-foreground">{r.cnpj}</span> },
          { key: "cat", header: "Categoria", cell: (r) => r.category },
          { key: "o", header: "Pedidos", cell: (r) => r.orders },
          { key: "d", header: "Atraso", cell: (r) => `${r.delay}%` },
          { key: "r", header: "Avaliação", cell: (r) => (
            <div className="flex gap-0.5">{Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className={i < r.rating ? "size-3.5 fill-warning text-warning" : "size-3.5 text-muted-foreground/40"} />
            ))}</div>
          )},
          { key: "t", header: "Confiança", cell: (r) => <TrustBadge value={r.trust} /> },
          { key: "s", header: "Status", cell: (r) => <StatusBadge value={r.status} /> },
          { key: "a", header: "Ações", cell: (r) => (
            <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
              <button onClick={() => setOpen(r)} className="inline-flex items-center gap-1.5 rounded-md bg-primary/15 text-primary border border-primary/30 px-2.5 py-1 text-xs font-medium hover:bg-primary/25">
                <KosmusIcon variant="mono" className="w-4" /> Score IA
              </button>
              <button className="size-7 rounded-md hover:bg-muted flex items-center justify-center text-muted-foreground"><Pencil className="size-3.5" /></button>
              <button className="size-7 rounded-md hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-destructive"><Trash2 className="size-3.5" /></button>
            </div>
          )},
        ]}
        rows={suppliers}
        rowKey={(r) => r.cnpj}
        onRowClick={(r) => setOpen(r)}
      />

      <Dialog open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-w-lg bg-card border-border">
          {open && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-foreground"><KosmusIcon variant="mono" className="w-5 text-primary" /> Score Inteligente — {open.name}</DialogTitle>
              </DialogHeader>
              <div className="space-y-3">
                {(() => {
                  const score = Math.max(0, Math.min(100, Math.round(100 - open.delay * 3 + open.rating * 5 + Math.min(open.orders, 50) / 5)));
                  const trust = score >= 75 ? "success" : score >= 50 ? "warning" : "destructive";
                  const textCls = trust === "success" ? "text-success" : trust === "warning" ? "text-warning" : "text-destructive";
                  const bgCls = trust === "success" ? "bg-success" : trust === "warning" ? "bg-warning" : "bg-destructive";
                  return (
                    <>
                      <div className="rounded-lg border border-border bg-muted/20 p-4">
                        <div className="flex justify-between mb-2">
                          <span className="text-sm text-muted-foreground">Score do Fornecedor</span>
                          <span className={`text-2xl font-bold ${textCls}`}>{score}</span>
                        </div>
                        <div className="h-2 rounded-full bg-muted overflow-hidden">
                          <div className={`h-full ${bgCls}`} style={{ width: `${score}%` }} />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <Stat k="Taxa de atraso" v={`${open.delay}%`} />
                        <Stat k="Pedidos" v={open.orders.toString()} />
                        <Stat k="Avaliação" v={`${open.rating} / 5`} />
                        <Stat k="Confiança" v={open.trust} />
                      </div>
                      <div className="rounded-lg border border-primary/30 bg-primary/5 p-3 text-sm text-foreground/90">
                        {open.delay < 5
                          ? "Fornecedor recomendado para compras recorrentes de baixo risco."
                          : "Fornecedor exige acompanhamento devido ao histórico de atrasos."}
                      </div>
                    </>
                  );
                })()}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

function Stat({ k, v }: { k: string; v: string }) {
  return (
    <div className="rounded-lg border border-border bg-card p-3">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{k}</div>
      <div className="text-sm font-semibold text-foreground mt-0.5">{v}</div>
    </div>
  );
}