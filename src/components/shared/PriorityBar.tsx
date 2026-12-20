import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { TaskWeight } from "@/data";

/** Cores da paleta oficial (styles.css), que se ajustam ao tema claro e escuro. */
export const PRIORITY_COLORS: Record<TaskWeight, string> = {
  Baixo: "var(--success)",
  "Médio": "var(--warning)",
  Alto: "var(--orange)",
  "Crítico": "var(--destructive)",
};

const PRIORITY_FROM_LEGACY: Record<string, TaskWeight> = {
  Baixa: "Baixo",
  "Média": "Médio",
  Alta: "Alto",
  "Crítica": "Crítico",
  Baixo: "Baixo",
  "Médio": "Médio",
  Alto: "Alto",
  "Crítico": "Crítico",
};

export function toPriorityLevel(value: string | TaskWeight | undefined | null): TaskWeight {
  if (!value) return "Médio";
  return PRIORITY_FROM_LEGACY[value] ?? "Médio";
}

export function PriorityBar({
  value,
  className,
}: {
  value: TaskWeight | "Baixa" | "Média" | "Alta" | "Crítica" | string;
  className?: string;
}) {
  const level = toPriorityLevel(value);
  const color = PRIORITY_COLORS[level];
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          role="img"
          aria-label={`Prioridade ${level}`}
          className={className}
          style={{
            display: "inline-block",
            width: 48,
            height: 8,
            borderRadius: 999,
            background: color,
            verticalAlign: "middle",
          }}
        />
      </TooltipTrigger>
      <TooltipContent>{level}</TooltipContent>
    </Tooltip>
  );
}