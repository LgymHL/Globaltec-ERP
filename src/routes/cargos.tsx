import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/shared/PageHeader";
import { ResponsiveDataView } from "@/components/shared/ResponsiveDataView";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { roles } from "@/data";

export const Route = createFileRoute("/cargos")({ component: Cargos });

function Cargos() {
  return (
    <>
      <PageHeader title="Cargos" subtitle="Estrutura de cargos, permissões e hierarquia organizacional"
        help={{ title: "Documentação da tela — Cargos", body: "Estrutura organizacional: cargos, áreas, número de colaboradores e descrição das responsabilidades." }} />
      <ResponsiveDataView
        columns={[
          { key: "r", header: "Cargo", primary: true, cell: (r) => <span className="font-medium text-foreground">{r.role}</span> },
          { key: "a", header: "Área", cell: (r) => r.area },
          { key: "d", header: "Descrição", cell: (r) => <span className="text-muted-foreground">{r.desc}</span> },
          { key: "p", header: "Colaboradores", cell: (r) => r.people },
          { key: "s", header: "Status", cell: (r) => <StatusBadge value={r.status} /> },
        ]}
        rows={roles}
        rowKey={(r) => r.role}
      />
    </>
  );
}