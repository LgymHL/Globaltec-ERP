import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { LogIn, LogOut, MapPin, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { ResponsiveDataView } from "@/components/shared/ResponsiveDataView";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { attendance } from "@/data";
import { usePonto, formatTime, formatDateBR, computeHours } from "@/context/PontoContext";
import { useUser } from "@/context/UserContext";

export const Route = createFileRoute("/ponto")({ component: Ponto });

function Ponto() {
  const { current } = useUser();
  const { entries, today, isBusy, error, clockIn, clockOut } = usePonto();

  const hasIn = !!today?.in;
  const hasOut = !!today?.out;

  // Merge own registered points (any day) into the team list.
  // The user's record appears at the top with their actual stamps + computed status.
  const teamRows = useMemo(() => {
    const mine = entries.map((e) => {
      const inTime = e.in ? new Date(e.in.time).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) : "—";
      const outTime = e.out ? new Date(e.out.time).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) : "—";
      const hours = computeHours(e);
      let status = "Em jornada";
      if (e.in && e.out) {
        const ms = new Date(e.out.time).getTime() - new Date(e.in.time).getTime();
        const h = ms / 3_600_000;
        status = h >= 9.5 ? "Hora extra" : "Normal";
      } else if (!e.in) status = "Falta";
      const extra = e.in && e.out ? (() => {
        const h = (new Date(e.out!.time).getTime() - new Date(e.in!.time).getTime()) / 3_600_000;
        return h > 8 ? `+${(h - 8).toFixed(1)}h` : "—";
      })() : "—";
      return { name: current.name, date: formatDateBR(e.date), in: inTime, out: outTime, hours, extra, status, __mine: true };
    });
    // Filter out demo rows for the same name to avoid duplicates
    const others = attendance.filter((a) => a.name !== current.name).map((a) => ({ ...a, __mine: false }));
    return [...mine, ...others];
  }, [entries, current.name]);

  return (
    <>
      <PageHeader title="Controle de Ponto" subtitle="Registro de jornada e frequência dos colaboradores"
        help={{ title: "Documentação da tela — Ponto", body: "Registros de entrada, saída e horas trabalhadas. Permite identificar atrasos, faltas e horas extras de cada colaborador." }} />

      {/* Registro de ponto do usuário atual */}
      <section className="rounded-xl border border-border bg-card p-5 mb-6">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="size-12 rounded-xl bg-primary flex items-center justify-center shrink-0">
              <MapPin className="size-5 text-primary-foreground" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-foreground">Registrar Ponto · {current.name}</div>
              <div className="text-xs text-muted-foreground">
                {hasIn ? <>Entrada: <span className="text-foreground font-medium">{formatTime(today?.in?.time)}</span></> : "Nenhuma entrada registrada hoje."}
                {hasOut && <> · Saída: <span className="text-foreground font-medium">{formatTime(today?.out?.time)}</span></>}
                {hasIn && hasOut && <> · Total: <span className="text-success font-medium">{computeHours(today!)}</span></>}
              </div>
            </div>
          </div>
          <div className="flex gap-2 shrink-0">
            <button
              onClick={clockIn}
              disabled={isBusy || hasIn}
              className="inline-flex items-center gap-2 rounded-lg bg-success/15 text-success border border-success/30 px-4 py-2 text-sm font-medium hover:bg-success/25 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              {isBusy ? <Loader2 className="size-4 animate-spin" /> : hasIn ? <CheckCircle2 className="size-4" /> : <LogIn className="size-4" />}
              {hasIn ? "Entrada feita" : "Bater entrada"}
            </button>
            <button
              onClick={clockOut}
              disabled={isBusy || !hasIn || hasOut}
              className="inline-flex items-center gap-2 rounded-lg bg-destructive/15 text-destructive border border-destructive/30 px-4 py-2 text-sm font-medium hover:bg-destructive/25 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              {isBusy ? <Loader2 className="size-4 animate-spin" /> : hasOut ? <CheckCircle2 className="size-4" /> : <LogOut className="size-4" />}
              {hasOut ? "Saída feita" : "Bater saída"}
            </button>
          </div>
        </div>
        {error && (
          <div className="mt-3 flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/10 text-destructive text-xs px-3 py-2">
            <AlertCircle className="size-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
        {today?.in && (
          <div className="mt-3 text-[11px] text-muted-foreground flex items-center gap-1.5">
            <MapPin className="size-3" />
            Localização registrada: {today.in.lat.toFixed(5)}, {today.in.lng.toFixed(5)}
            {today.in.accuracy ? ` (±${Math.round(today.in.accuracy)}m)` : ""}
          </div>
        )}
      </section>

      {/* Histórico pessoal */}
      {entries.length > 0 && (
        <section className="mb-8">
          <h2 className="text-sm font-semibold text-foreground mb-3">Meu histórico de ponto</h2>
          <ResponsiveDataView
            columns={[
              { key: "d", header: "Data", primary: true, cell: (r) => <span className="font-medium text-foreground">{formatDateBR(r.date)}</span> },
              { key: "i", header: "Entrada", cell: (r) => <span className="tabular-nums">{formatTime(r.in?.time)}</span> },
              { key: "o", header: "Saída", cell: (r) => <span className="tabular-nums">{formatTime(r.out?.time)}</span> },
              { key: "h", header: "Horas", cell: (r) => <span className="tabular-nums">{computeHours(r)}</span> },
              { key: "g", header: "GPS Entrada", cell: (r) => r.in ? <span className="text-xs text-muted-foreground tabular-nums">{r.in.lat.toFixed(3)}, {r.in.lng.toFixed(3)}</span> : "—" },
              { key: "s", header: "Status", cell: (r) => <StatusBadge value={r.in && r.out ? "Concluído" : r.in ? "Em jornada" : "Pendente"} /> },
            ]}
            rows={entries}
            rowKey={(r) => r.date}
          />
        </section>
      )}

      <h2 className="text-sm font-semibold text-foreground mb-3">Registros da equipe</h2>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <Stat v={teamRows.length} l="Registros" cls="text-primary" />
        <Stat v={teamRows.filter((r) => r.status === "Atraso").length} l="Atrasos" cls="text-warning" />
        <Stat v={teamRows.filter((r) => r.status === "Falta").length} l="Faltas" cls="text-destructive" />
        <Stat v={teamRows.filter((r) => r.status === "Hora extra").length} l="Hora extra" cls="text-success" />
      </div>
      <ResponsiveDataView
        columns={[
          { key: "n", header: "Colaborador", primary: true, cell: (r) => (
            <span className="font-medium text-foreground inline-flex items-center gap-1.5">
              {r.name}
              {r.__mine && <span className="text-[9px] uppercase tracking-wider rounded-full border border-primary/30 bg-primary/10 text-primary px-1.5 py-0.5">você</span>}
            </span>
          ) },
          { key: "d", header: "Data", cell: (r) => r.date },
          { key: "i", header: "Entrada", cell: (r) => <span className="tabular-nums">{r.in}</span> },
          { key: "o", header: "Saída", cell: (r) => <span className="tabular-nums">{r.out}</span> },
          { key: "h", header: "Horas", cell: (r) => <span className="tabular-nums">{r.hours}</span> },
          { key: "e", header: "Extra", cell: (r) => <span className="tabular-nums text-primary">{r.extra}</span> },
          { key: "s", header: "Status", cell: (r) => <StatusBadge value={r.status} /> },
        ]}
        rows={teamRows}
        rowKey={(r, i) => `${r.name}-${i}`}
      />
    </>
  );
}

function Stat({ v, l, cls }: { v: number; l: string; cls: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className={`text-2xl font-bold ${cls}`}>{v}</div>
      <div className="text-xs text-muted-foreground mt-0.5">{l}</div>
    </div>
  );
}