import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/shared/PageHeader";
import { ResponsiveDataView } from "@/components/shared/ResponsiveDataView";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { categories } from "@/data";

export const Route = createFileRoute("/categorias")({ component: Categorias });

function Categorias() {
  return (
    <>
      <PageHeader title="Categorias" subtitle="Taxonomia e classificação de itens, projetos e recursos"
        help={{ title: "Documentação da tela — Categorias", body: "Classificação de itens, projetos e recursos. Ajuda a organizar e filtrar dados em todo o ERP." }} />
      <ResponsiveDataView
        columns={[
          { key: "n", header: "Categoria", primary: true, cell: (r) => <span className="font-medium text-foreground">{r.name}</span> },
          { key: "a", header: "Área", cell: (r) => r.area },
          { key: "d", header: "Descrição", cell: (r) => <span className="text-muted-foreground">{r.desc}</span> },
          { key: "i", header: "Itens", cell: (r) => <span className="tabular-nums">{r.items}</span> },
          { key: "s", header: "Status", cell: (r) => <StatusBadge value={r.status} /> },
        ]}
        rows={categories}
        rowKey={(r) => r.name}
      />
    </>
  );
}