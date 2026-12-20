import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

type Tone = "destructive" | "warning" | "primary" | "success" | "purple" | "orange";

// A cor do tom fica só no ícone e no selo. O cartão e o número ficam neutros:
// quatro cartões lado a lado em quatro cores diferentes viravam um arco-íris
// e tiravam o destaque do que é alerta de verdade.
const toneChip: Record<Tone, string> = {
  destructive: "bg-destructive/12 text-destructive",
  warning: "bg-warning/12 text-warning",
  primary: "bg-primary/12 text-primary",
  success: "bg-success/12 text-success",
  purple: "bg-purple/12 text-purple",
  orange: "bg-orange/12 text-orange",
};
const toneBadge: Record<Tone, string> = {
  destructive: "bg-destructive/10 text-destructive border-destructive/30",
  warning: "bg-warning/10 text-warning border-warning/30",
  primary: "bg-primary/10 text-primary border-primary/30",
  success: "bg-success/10 text-success border-success/30",
  purple: "bg-purple/10 text-purple border-purple/30",
  orange: "bg-orange/10 text-orange border-orange/30",
};

export function MetricCard({ value, label, sub, tone = "primary", icon: Icon, badge }: { value: string; label: string; sub?: string; tone?: Tone; icon?: LucideIcon; badge?: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-sm font-medium text-muted-foreground">{label}</div>
          <div className="mt-1.5 text-3xl font-semibold tracking-tight text-foreground tabular-nums">{value}</div>
          {sub && <div className="text-xs text-muted-foreground mt-1">{sub}</div>}
        </div>
        <div className="flex flex-col items-end gap-2 shrink-0">
          {Icon && <div className={cn("rounded-lg p-2", toneChip[tone])}><Icon className="size-4" /></div>}
          {badge && <span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-semibold tracking-wider", toneBadge[tone])}>{badge}</span>}
        </div>
      </div>
    </div>
  );
}
