import { Link } from "@tanstack/react-router";
import { CalendarDays, ChevronRight, Clock, Inbox, LogIn, LogOut, type LucideIcon } from "lucide-react";
import { calendarEvents } from "@/data";
import { useRequirements } from "@/context/RequirementsContext";
import { usePonto } from "@/context/PontoContext";
import { cn } from "@/lib/utils";

/**
 * Blocos compartilhados pelos painéis de Gestor e Funcionário. Eles preenchem a
 * coluna lateral com informação útil, para as telas desses perfis não ficarem
 * vazias perto do painel do Administrador.
 */

// Data de referência dos dados de demonstração ("hoje" = 21/05/2026).
const DEMO_TODAY = "2026-05-21";

export function Panel({
  title, icon: Icon, iconClass = "text-primary", to, linkLabel = "Ver tudo", children, className,
}: {
  title: string; icon: LucideIcon; iconClass?: string; to?: string; linkLabel?: string; children: React.ReactNode; className?: string;
}) {
  return (
    <section className={cn("rounded-xl border border-border bg-card", className)}>
      <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
        <Icon className={cn("size-4", iconClass)} />
        <h3 className="flex-1 text-sm font-semibold text-foreground">{title}</h3>
        {to && (
          <Link to={to} className="inline-flex items-center gap-0.5 text-xs text-muted-foreground hover:text-foreground">
            {linkLabel} <ChevronRight className="size-3.5" />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

const eventTone: Record<string, string> = {
  Prazo: "bg-destructive/12 text-destructive",
  Reunião: "bg-primary/12 text-primary",
  Apresentação: "bg-purple/12 text-purple",
  Treinamento: "bg-success/12 text-success",
};

/** Próximos compromissos da agenda, priorizando os projetos informados. */
export function UpcomingEvents({ projects = [], limit = 4 }: { projects?: string[]; limit?: number }) {
  const upcoming = calendarEvents.filter((e) => e.datetime.slice(0, 10) >= DEMO_TODAY);
  const mine = upcoming.filter((e) => projects.some((p) => e.project.includes(p) || p.includes(e.project)));
  const list = [...mine, ...upcoming.filter((e) => !mine.includes(e))].slice(0, limit);

  return (
    <Panel title="Próximos compromissos" icon={CalendarDays} to="/calendario" linkLabel="Agenda">
      <ul className="divide-y divide-border">
        {list.map((e) => {
          const [date, time] = e.datetime.split(" ");
          const [, mm, dd] = date.split("-");
          return (
            <li key={e.event} className="flex items-center gap-3 px-4 py-2.5">
              <div className="w-10 shrink-0 text-center leading-tight">
                <div className="text-base font-semibold text-foreground tabular-nums">{dd}</div>
                <div className="text-[10px] uppercase text-muted-foreground">{["", "jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"][Number(mm)]}</div>
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium text-foreground truncate">{e.event}</div>
                <div className="text-xs text-muted-foreground truncate">{time} · {e.project}</div>
              </div>
              <span className={cn("shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-medium", eventTone[e.type] ?? "bg-muted text-muted-foreground")}>{e.type}</span>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

/** Requerimentos que ainda esperam resposta. */
export function PendingRequirements({ projects = [], limit = 4 }: { projects?: string[]; limit?: number }) {
  const { list } = useRequirements();
  const pending = list.filter((r) => r.status === "Pendente" || r.status === "Em análise");
  const mine = pending.filter((r) => projects.some((p) => r.project?.includes(p) || p.includes(r.project ?? "")));
  const shown = [...mine, ...pending.filter((r) => !mine.includes(r))].slice(0, limit);

  return (
    <Panel title="Requerimentos pendentes" icon={Inbox} iconClass="text-warning" to="/requerimentos" linkLabel={`${pending.length} no total`}>
      {shown.length === 0 ? (
        <p className="px-4 py-3 text-sm text-muted-foreground">Nada aguardando resposta.</p>
      ) : (
        <ul className="divide-y divide-border">
          {shown.map((r) => (
            <li key={r.id} className="px-4 py-2.5">
              <div className="text-sm font-medium text-foreground line-clamp-1">{r.title}</div>
              <div className="text-xs text-muted-foreground truncate">{r.type} · {r.author} · {r.status}</div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

/** Situação do ponto de hoje, com atalho para registrar. */
export function TodayClock() {
  const { today } = usePonto();
  const fmt = (iso?: string) => (iso ? new Date(iso).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) : "—");
  const state = !today?.in ? "Sem registro hoje" : !today?.out ? "Trabalhando agora" : "Expediente encerrado";

  return (
    <Panel title="Ponto de hoje" icon={Clock} to="/ponto" linkLabel="Registrar">
      <div className="px-4 py-3">
        <div className={cn("text-sm font-medium", !today?.in ? "text-warning" : "text-foreground")}>{state}</div>
        <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
          <div className="rounded-lg bg-muted/40 px-3 py-2">
            <div className="flex items-center gap-1 text-muted-foreground"><LogIn className="size-3" /> Entrada</div>
            <div className="mt-0.5 text-sm font-semibold text-foreground tabular-nums">{fmt(today?.in?.time)}</div>
          </div>
          <div className="rounded-lg bg-muted/40 px-3 py-2">
            <div className="flex items-center gap-1 text-muted-foreground"><LogOut className="size-3" /> Saída</div>
            <div className="mt-0.5 text-sm font-semibold text-foreground tabular-nums">{fmt(today?.out?.time)}</div>
          </div>
        </div>
      </div>
    </Panel>
  );
}

/** Barras com a quantidade de itens em cada situação. */
export function StatusSummary({ title, counts }: { title: string; counts: { label: string; value: number; color: "success" | "destructive" | "warning" | "primary" | "muted" }[] }) {
  const total = Math.max(1, counts.reduce((s, c) => s + c.value, 0));
  const bar = { success: "bg-success", destructive: "bg-destructive", warning: "bg-warning", primary: "bg-primary", muted: "bg-muted-foreground/50" };
  return (
    <section className="rounded-xl border border-border bg-card p-4">
      <h3 className="text-sm font-semibold text-foreground mb-3">{title}</h3>
      <div className="space-y-2.5">
        {counts.map((c) => (
          <div key={c.label}>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-muted-foreground">{c.label}</span>
              <span className="text-foreground font-semibold tabular-nums">{c.value}</span>
            </div>
            <div className="h-1.5 rounded-full bg-muted overflow-hidden">
              <div className={cn("h-full rounded-full transition-[width] duration-300 ease-out", bar[c.color])} style={{ width: `${(c.value / total) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
