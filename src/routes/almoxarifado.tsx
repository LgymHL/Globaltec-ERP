import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/shared/PageHeader";
import { ResponsiveDataView } from "@/components/shared/ResponsiveDataView";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { stock } from "@/data";

export const Route = createFileRoute("/almoxarifado")({ component: Almoxarifado });

function Almoxarifado() {
  return (
    <>
      <PageHeader title="Almoxarifado" subtitle="Controle físico de materiais, equipamentos e suprimentos"
        help={{ title: "Documentação da tela — Almoxarifado", body: "Controle físico do que está em cada localização: quantidades, categorias e alocação por projeto. Apenas materiais físicos aparecem aqui — assinaturas e licenças ficam em Gastos e Serviços." }} />
      <ResponsiveDataView
        columns={[
          { key: "i", header: "Item", primary: true, cell: (r) => <span className="font-medium text-foreground">{r.item}</span> },
          { key: "l", header: "Localização", cell: (r) => r.location },
          { key: "c", header: "Categoria", cell: (r) => r.category },
          { key: "q", header: "Qtd", cell: (r) => <span className="tabular-nums">{r.qty}</span> },
          { key: "p", header: "Projeto", cell: (r) => r.project },
          { key: "s", header: "Status", cell: (r) => <StatusBadge value={r.status} /> },
        ]}
        rows={stock}
        rowKey={(r) => r.item}
      />
    </>
  );
}