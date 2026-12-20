import { createFileRoute, Link } from "@tanstack/react-router";
import { KosmusIcon } from "@/components/brand/KosmusIcon";
import { useState } from "react";
import { Plus, Tag, User, FolderKanban, Calendar, MessageSquare, FileText } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { ResponsiveDataView } from "@/components/shared/ResponsiveDataView";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  purchases,
  smartBuySuggestions,
  stock,
  expenses,
  physicalFlowSteps,
  serviceFlowSteps,
} from "@/data";
import { cn } from "@/lib/utils";
import { PurchaseReportDialog } from "@/components/compras/PurchaseReportDialog";
import { PurchaseFormDialog } from "@/components/compras/PurchaseFormDialog";

export const Route = createFileRoute("/compras")({ component: Compras });

function Compras() {
  const [purchasesView, setPurchasesView] = useState<"table" | "cards">("cards");
  const [reportOpen, setReportOpen] = useState(false);
  const [newOpen, setNewOpen] = useState(false);

  const physicalRows = purchases.filter((p) => p.type === "Item físico");
  const serviceRows = purchases.filter((p) => p.type !== "Item físico");

  return (
    <>
      <PageHeader
        title="Compras & Estoque"
        subtitle="Gestão de aquisições, estoque físico e gastos com serviços"
        help={{
          title: "Documentação da tela — Compras & Estoque",
          body:
            "Esta tela centraliza solicitações de compra, estoque físico e gastos sem estoque. Compras físicas seguem o fluxo Pendente → A caminho → Entregue → Estoque. Assinaturas, licenças, serviços e passagens não entram no estoque físico e são registradas como gastos ou serviços.",
        }}
        action={
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setReportOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-card text-foreground px-4 py-2 text-sm font-medium hover:bg-muted"
            >
              <FileText className="size-4" /> Gerar Relatório
            </button>
            <button
              onClick={() => setNewOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-primary text-primary-foreground px-4 py-2 text-sm font-medium hover:opacity-90"
            >
              <Plus className="size-4" /> Nova Solicitação
            </button>
          </div>
        }
      />

      <Tabs defaultValue="compras" className="w-full">
        <TabsList className="bg-card border border-border flex-wrap h-auto">
          <TabsTrigger value="compras">Compras</TabsTrigger>
          <TabsTrigger value="estoque">Estoque Físico</TabsTrigger>
          <TabsTrigger value="gastos">Gastos e Serviços</TabsTrigger>
        </TabsList>

        <TabsContent value="compras" className="space-y-8 mt-6">
          <section className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-start gap-3 flex-wrap">
              <div className="size-10 rounded-xl bg-kosmus flex items-center justify-center shrink-0">
                <KosmusIcon className="w-7" />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="font-semibold text-foreground flex items-center gap-1.5">
                  <KosmusIcon variant="mono" className="w-4 text-primary" /> Analisar compra com o Assistente IA
                </h2>
                <p className="text-xs text-muted-foreground mt-1 max-w-xl">
                  Use o Globaltec AI para classificar uma compra, sugerir fornecedor baseado nos cadastros do sistema ou comparar produtos em lojas reais (TechParts BR, Mercado Livre, AliExpress, Alibaba). Tudo grounded nos dados reais do ERP.
                </p>
              </div>
              <Link
                to="/assistente"
                className="inline-flex items-center gap-2 rounded-lg bg-primary text-primary-foreground px-4 py-2 text-sm font-medium hover:opacity-90 shrink-0"
              >
                <KosmusIcon variant="mono" className="w-4" /> Abrir Assistente
              </Link>
            </div>
          </section>

          <section>
            <h2 className="text-lg font-bold text-foreground mb-3">Sugestões Inteligentes de Compra</h2>
            <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
              {smartBuySuggestions.map((s) => (
                <div key={s.kind} className="rounded-xl border border-border bg-card p-4 min-w-0">
                  <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">{s.kind}</div>
                  <div className="font-semibold text-foreground truncate">{s.supplier}</div>
                  <p className="text-xs text-muted-foreground mt-1">{s.desc}</p>
                  <div className={cn("inline-flex items-center gap-1 mt-3 rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                    s.color === "success" && "border-success/30 bg-success/10 text-success",
                    s.color === "primary" && "border-primary/30 bg-primary/10 text-primary",
                    s.color === "purple" && "border-purple/30 bg-purple/10 text-purple",
                    s.color === "warning" && "border-warning/30 bg-warning/10 text-warning")}>
                    <Tag className="size-3" /> {s.tag}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <div className="flex items-end justify-between gap-2 mb-3 flex-wrap">
              <div>
                <h2 className="text-lg font-bold text-foreground">Solicitações</h2>
                <p className="text-xs text-muted-foreground mt-0.5">{purchases.length} solicitações registradas</p>
              </div>
            </div>
            <ResponsiveDataView
              viewToggle={{ mode: purchasesView, onChange: setPurchasesView }}
              columns={[
                { key: "i", header: "Item", primary: true, cell: (r) => <span className="font-medium text-foreground">{r.item}</span> },
                { key: "tp", header: "Tipo", cell: (r) => <span className="text-xs">{r.type}</span> },
                { key: "q", header: "Qtd", cell: (r) => r.qty },
                { key: "s", header: "Fornecedor", cell: (r) => r.supplier },
                { key: "rb", header: "Solicitado por", cell: (r) => r.requestedBy },
                { key: "t", header: "Total", cell: (r) => <span className="tabular-nums">{r.total}</span> },
                { key: "p", header: "Projeto", cell: (r) => r.project },
                { key: "dest", header: "Destino", cell: (r) => r.destination },
                {
                  key: "f",
                  header: "Fluxo",
                  cell: (r) => {
                    const steps = r.type === "Item físico" ? physicalFlowSteps : serviceFlowSteps;
                    const currentIdx = steps.indexOf(r.flow);
                    return (
                      <div className="flex items-center gap-1 flex-wrap">
                        {steps.map((step, i) => {
                          const reached = currentIdx >= i;
                          return (
                            <span key={step} className={cn("text-[10px] px-1.5 py-0.5 rounded-full border whitespace-nowrap",
                              reached ? "border-primary/40 bg-primary/15 text-primary" : "border-border bg-muted/30 text-muted-foreground")}>{step}</span>
                          );
                        })}
                      </div>
                    );
                  },
                },
              ]}
              rows={purchases}
              rowKey={(r) => r.item}
              mobileCard={(r) => {
                const steps = r.type === "Item físico" ? physicalFlowSteps : serviceFlowSteps;
                const currentIdx = steps.indexOf(r.flow);
                const idx = purchases.indexOf(r);
                const day = 10 + ((idx * 3) % 18);
                const date = `${String(day).padStart(2, "0")}/05/26`;
                const obs = `${r.type} · destino ${r.destination} · ${r.qty > 1 ? `${r.qty} un.` : "1 un."}`;
                return (
                  <div className="space-y-3 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-base font-semibold text-foreground break-words">{r.item}</div>
                        <div className="text-xs text-muted-foreground mt-0.5 truncate">{r.supplier}</div>
                      </div>
                      <StatusBadge value={r.status} />
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="flex items-center gap-1.5 text-foreground/80 min-w-0">
                        <User className="size-3.5 text-muted-foreground shrink-0" />
                        <span className="truncate">{r.requestedBy}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-foreground/80 min-w-0">
                        <FolderKanban className="size-3.5 text-muted-foreground shrink-0" />
                        <span className="truncate">{r.project}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-foreground/80 min-w-0">
                        <Calendar className="size-3.5 text-muted-foreground shrink-0" />
                        <span className="truncate">{date}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-foreground/80 min-w-0">
                        <Tag className="size-3.5 text-muted-foreground shrink-0" />
                        <span className="truncate tabular-nums">{r.total}</span>
                      </div>
                    </div>
                    <div className="flex items-start gap-1.5 text-xs text-muted-foreground border-t border-border/40 pt-2">
                      <MessageSquare className="size-3.5 mt-0.5 shrink-0" />
                      <span className="line-clamp-2">{obs}</span>
                    </div>
                    <div className="flex items-center gap-1 flex-wrap pt-1">
                      {steps.map((step, i) => {
                        const reached = currentIdx >= i;
                        return (
                          <span key={step} className={cn("text-[10px] px-1.5 py-0.5 rounded-full border whitespace-nowrap",
                            reached ? "border-primary/40 bg-primary/15 text-primary" : "border-border bg-muted/30 text-muted-foreground")}>{step}</span>
                        );
                      })}
                    </div>
                  </div>
                );
              }}
            />
          </section>
        </TabsContent>

        <TabsContent value="estoque" className="mt-6">
          <ResponsiveDataView
            columns={[
              { key: "i", header: "Item", primary: true, cell: (r) => <span className="font-medium text-foreground">{r.item}</span> },
              { key: "l", header: "Localização", cell: (r) => r.location },
              { key: "c", header: "Categoria", cell: (r) => r.category },
              { key: "q", header: "Qtd", cell: (r) => <span className="tabular-nums">{r.qty}</span> },
              { key: "p", header: "Projeto", cell: (r) => r.project },
              { key: "s", header: "Status", cell: (r) => <StatusBadge value={r.status} /> },
            ]}
            rows={stock.filter((s) => s.location !== "Digital")}
            rowKey={(r) => r.item}
          />
        </TabsContent>

        <TabsContent value="gastos" className="mt-6">
          <ResponsiveDataView
            columns={[
              { key: "n", header: "Nome", primary: true, cell: (r) => <span className="font-medium text-foreground">{r.name}</span> },
              { key: "c", header: "Categoria", cell: (r) => r.category },
              { key: "rb", header: "Solicitado por", cell: (r) => r.requestedBy },
              { key: "se", header: "Setor", cell: (r) => r.sector },
              { key: "re", header: "Recorrência", cell: (r) => r.recurrence },
              { key: "v", header: "Valor", cell: (r) => <span className="tabular-nums">{r.value}</span> },
              { key: "st", header: "Status", cell: (r) => <StatusBadge value={r.status} /> },
              { key: "p", header: "Projeto / Centro", cell: (r) => r.project },
            ]}
            rows={[
              ...expenses,
              ...serviceRows.map((p) => ({
                name: p.item, category: p.type, requestedBy: p.requestedBy, sector: p.destination,
                recurrence: (p.type === "Assinatura mensal" ? "Mensal" : "Avulsa") as "Mensal" | "Avulsa",
                value: p.total, status: p.status, project: p.project,
              })).filter((e) => !expenses.some((x) => x.name === e.name)),
            ]}
            rowKey={(r) => r.name + r.requestedBy}
          />
          {/* keep physical rows variable referenced to satisfy TS */}
          <span className="hidden">{physicalRows.length}</span>
        </TabsContent>
      </Tabs>

      <PurchaseReportDialog open={reportOpen} onOpenChange={setReportOpen} />
      <PurchaseFormDialog open={newOpen} onOpenChange={setNewOpen} />
    </>
  );
}