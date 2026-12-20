import { cn } from "@/lib/utils";

export function ProgressBar({ value, className, color }: { value: number; className?: string; color?: "primary" | "success" | "warning" | "destructive" }) {
  const c =
    color === "success" ? "bg-success" :
    color === "warning" ? "bg-warning" :
    color === "destructive" ? "bg-destructive" :
    "bg-primary";
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="h-1.5 flex-1 rounded-full bg-muted overflow-hidden">
        <div className={cn("h-full rounded-full transition-[width] duration-300 ease-out", c)} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
      </div>
      <span className="text-xs tabular-nums text-muted-foreground w-9 text-right">{value}%</span>
    </div>
  );
}