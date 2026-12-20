import { useState } from "react";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import type { PurchaseCategory } from "@/lib/purchase-helpers";

export type NewPurchaseInput = {
  item: string;
  supplier: string;
  project: string;
  total: string;
  category: PurchaseCategory;
};

export function PurchaseFormDialog({
  open,
  onOpenChange,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onSubmit?: (data: NewPurchaseInput) => void;
}) {
  const [form, setForm] = useState<NewPurchaseInput>({
    item: "",
    supplier: "",
    project: "",
    total: "",
    category: "Com estoque",
  });

  const reset = () =>
    setForm({ item: "", supplier: "", project: "", total: "", category: "Com estoque" });

  const canSubmit = form.item.trim() && form.supplier.trim() && form.project.trim() && !!form.category;

  return (
    <Dialog open={open} onOpenChange={(o) => { onOpenChange(o); if (!o) reset(); }}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Nova Solicitação de Compra</DialogTitle>
          <DialogDescription>
            Informe os dados da compra. O tipo (Com estoque / Operacional) define como a despesa entra nos relatórios.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <div className="grid gap-1.5">
            <Label htmlFor="p-item">Item</Label>
            <Input id="p-item" value={form.item} onChange={(e) => setForm((f) => ({ ...f, item: e.target.value }))} placeholder="Ex.: Servomotor MG996R (x10)" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="p-sup">Fornecedor</Label>
              <Input id="p-sup" value={form.supplier} onChange={(e) => setForm((f) => ({ ...f, supplier: e.target.value }))} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="p-prj">Projeto</Label>
              <Input id="p-prj" value={form.project} onChange={(e) => setForm((f) => ({ ...f, project: e.target.value }))} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="p-tot">Valor total (R$)</Label>
              <Input id="p-tot" value={form.total} onChange={(e) => setForm((f) => ({ ...f, total: e.target.value }))} placeholder="R$ 0,00" />
            </div>
            <div className="grid gap-1.5">
              <Label>Tipo de compra *</Label>
              <Select
                value={form.category}
                onValueChange={(v) => setForm((f) => ({ ...f, category: v as PurchaseCategory }))}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Com estoque">Com estoque (produto físico)</SelectItem>
                  <SelectItem value="Operacional">Operacional (assinatura, passagem, serviço)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button
            disabled={!canSubmit}
            onClick={() => {
              onSubmit?.(form);
              toast.success("Solicitação de compra registrada.");
              onOpenChange(false);
              reset();
            }}
          >
            Salvar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}