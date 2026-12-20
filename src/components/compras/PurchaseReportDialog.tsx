import { useMemo, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { FileSpreadsheet, FileText } from "lucide-react";
import { purchases } from "@/data";
import { parseBRL, parseDateBR, purchaseCategory, purchaseDate, formatBRL } from "@/lib/purchase-helpers";
import { exportPurchaseReportPdf, exportPurchaseReportXlsx, type PurchaseReportRow } from "@/lib/reports";

export function PurchaseReportDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const projectOptions = useMemo(
    () => Array.from(new Set(purchases.map((p) => p.project))).sort(),
    [],
  );
  const requesterOptions = useMemo(
    () => Array.from(new Set(purchases.map((p) => p.requestedBy))).sort(),
    [],
  );

  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [project, setProject] = useState<string>("__all");
  const [requester, setRequester] = useState<string>("__all");
  const [category, setCategory] = useState<"Todas" | "Com estoque" | "Operacional">("Todas");
  const [vmin, setVmin] = useState<string>("");
  const [vmax, setVmax] = useState<string>("");

  const rows = useMemo<PurchaseReportRow[]>(() => {
    const startDate = start ? new Date(start) : null;
    const endDate = end ? new Date(end) : null;
    const minV = vmin ? parseFloat(vmin) : null;
    const maxV = vmax ? parseFloat(vmax) : null;

    return purchases
      .map((p, idx) => ({ p, idx, date: purchaseDate(idx) }))
      .filter(({ p, date }) => {
        const cat = purchaseCategory(p);
        if (category !== "Todas" && cat !== category) return false;
        if (project !== "__all" && p.project !== project) return false;
        if (requester !== "__all" && p.requestedBy !== requester) return false;
        const value = parseBRL(p.total);
        if (minV !== null && value < minV) return false;
        if (maxV !== null && value > maxV) return false;
        const d = parseDateBR(date);
        if (startDate && d && d < startDate) return false;
        if (endDate && d && d > endDate) return false;
        return true;
      })
      .map(({ p, date }) => ({
        date,
        item: p.item,
        category: purchaseCategory(p),
        project: p.project,
        requestedBy: p.requestedBy,
        total: p.total,
      }));
  }, [start, end, project, requester, category, vmin, vmax]);

  const total = rows.reduce((s, r) => s + parseBRL(r.total), 0);
  const periodLabel = start || end ? `${start || "—"} a ${end || "—"}` : "Todo o histórico";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Gerar Relatório Financeiro</DialogTitle>
          <DialogDescription>
            Filtre as compras e exporte em Excel ou PDF. Inclui compras com estoque e operacionais (assinaturas, passagens, serviços).
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="r-start">Data início</Label>
              <Input id="r-start" type="date" value={start} onChange={(e) => setStart(e.target.value)} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="r-end">Data fim</Label>
              <Input id="r-end" type="date" value={end} onChange={(e) => setEnd(e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5">
              <Label>Projeto</Label>
              <Select value={project} onValueChange={setProject}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="__all">Todos</SelectItem>
                  {projectOptions.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5">
              <Label>Solicitante</Label>
              <Select value={requester} onValueChange={setRequester}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="__all">Todos</SelectItem>
                  {requesterOptions.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="grid gap-1.5">
              <Label>Categoria</Label>
              <Select value={category} onValueChange={(v) => setCategory(v as typeof category)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Todas">Todas</SelectItem>
                  <SelectItem value="Com estoque">Com estoque</SelectItem>
                  <SelectItem value="Operacional">Operacional</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="vmin">Valor mín. (R$)</Label>
              <Input id="vmin" type="number" inputMode="decimal" value={vmin} onChange={(e) => setVmin(e.target.value)} placeholder="0" />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="vmax">Valor máx. (R$)</Label>
              <Input id="vmax" type="number" inputMode="decimal" value={vmax} onChange={(e) => setVmax(e.target.value)} placeholder="—" />
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card/60 p-3 text-sm flex justify-between">
            <span className="text-muted-foreground">{rows.length} compras selecionadas</span>
            <span className="font-semibold tabular-nums">{formatBRL(total)}</span>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>Fechar</Button>
          <Button
            variant="secondary"
            onClick={() => exportPurchaseReportXlsx({ rows })}
            disabled={rows.length === 0}
          >
            <FileSpreadsheet className="size-4 mr-1.5" /> Exportar Excel
          </Button>
          <Button
            onClick={() => exportPurchaseReportPdf({ rows, periodLabel })}
            disabled={rows.length === 0}
          >
            <FileText className="size-4 mr-1.5" /> Exportar PDF
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}