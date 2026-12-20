import type { ReactNode } from "react";
import { HelpButton } from "./HelpButton";

export function PageHeader({
  title,
  subtitle,
  action,
  help,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  help?: { title: string; body: string };
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">{title}</h1>
        {subtitle && <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        {help && <HelpButton title={help.title} body={help.body} />}
        {action}
      </div>
    </div>
  );
}