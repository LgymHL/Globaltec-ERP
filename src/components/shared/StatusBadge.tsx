import { cn } from "@/lib/utils";

const map: Record<string, string> = {
  "Em andamento": "bg-primary/15 text-primary border-primary/30",
  "Atrasado": "bg-destructive/15 text-destructive border-destructive/30",
  "Atrasada": "bg-destructive/15 text-destructive border-destructive/30",
  "Concluído": "bg-success/15 text-success border-success/30",
  "Concluída": "bg-success/15 text-success border-success/30",
  "Concluido": "bg-success/15 text-success border-success/30",
  "Pausado": "bg-warning/15 text-warning border-warning/30",
  "Não iniciada": "bg-muted text-muted-foreground border-border",
  "Disponível": "bg-success/15 text-success border-success/30",
  "Reservado": "bg-warning/15 text-warning border-warning/30",
  "Em uso": "bg-primary/15 text-primary border-primary/30",
  "Ativo": "bg-success/15 text-success border-success/30",
  "Afastado": "bg-warning/15 text-warning border-warning/30",
  "Pendente": "bg-warning/15 text-warning border-warning/30",
  "Em análise": "bg-primary/15 text-primary border-primary/30",
  "Aprovado": "bg-success/15 text-success border-success/30",
  "Normal": "bg-success/15 text-success border-success/30",
  "Home office": "bg-purple/15 text-purple border-purple/30",
  "Atraso": "bg-warning/15 text-warning border-warning/30",
  "Falta": "bg-destructive/15 text-destructive border-destructive/30",
  "Hora extra": "bg-primary/15 text-primary border-primary/30",
  "Crítica": "bg-destructive/15 text-destructive border-destructive/30",
  "Alta": "bg-orange/15 text-orange border-orange/30",
  "Média": "bg-warning/15 text-warning border-warning/30",
  "Baixa": "bg-muted text-muted-foreground border-border",
  "Alta ": "bg-success/15 text-success border-success/30",
};

export function StatusBadge({ value, className }: { value: string; className?: string }) {
  const style = map[value] ?? "bg-muted text-muted-foreground border-border";
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap", style, className)}>
      <span className="size-1.5 rounded-full bg-current opacity-80" />
      {value}
    </span>
  );
}

export function TrustBadge({ value }: { value: string }) {
  const style =
    value === "Alta" ? "bg-success/15 text-success border-success/30" :
    value === "Média" ? "bg-warning/15 text-warning border-warning/30" :
    "bg-destructive/15 text-destructive border-destructive/30";
  return <span className={cn("inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium", style)}>{value}</span>;
}