import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Plus, Pencil, Trash2, ChevronLeft, ChevronRight, CalendarDays, Clock, Users } from "lucide-react";
import { format, addMonths, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isSameDay, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";
import { PageHeader } from "@/components/shared/PageHeader";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DatePickerField } from "@/components/shared/DatePickerField";
import { useCalendar, type CalEvent } from "@/context/CalendarContext";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/calendario")({ component: Calendario });

const TYPE_STYLES: Record<string, string> = {
  "Reunião": "bg-primary/15 text-primary border-primary/30",
  "Prazo": "bg-destructive/15 text-destructive border-destructive/30",
  "Apresentação": "bg-purple/15 text-purple border-purple/30",
  "Treinamento": "bg-warning/15 text-warning border-warning/30",
};
const TYPES = ["Reunião", "Prazo", "Apresentação", "Treinamento"];

function Calendario() {
  const { list, create, update, remove } = useCalendar();
  const [cursor, setCursor] = useState(new Date());
  const [selected, setSelected] = useState<Date | null>(new Date());
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<CalEvent | null>(null);

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(cursor), { weekStartsOn: 0 });
    const end = endOfWeek(endOfMonth(cursor), { weekStartsOn: 0 });
    return eachDayOfInterval({ start, end });
  }, [cursor]);

  const byDay = useMemo(() => {
    const m = new Map<string, CalEvent[]>();
    for (const e of list) {
      const key = e.datetime.slice(0, 10);
      m.set(key, [...(m.get(key) ?? []), e]);
    }
    return m;
  }, [list]);

  const selectedKey = selected ? format(selected, "yyyy-MM-dd") : "";
  const dayEvents = (byDay.get(selectedKey) ?? []).sort((a, b) => a.datetime.localeCompare(b.datetime));
  const upcoming = useMemo(
    () => [...list].sort((a, b) => a.datetime.localeCompare(b.datetime)).filter((e) => e.datetime >= format(new Date(), "yyyy-MM-dd")).slice(0, 5),
    [list],
  );

  const openNew = (date?: Date) => {
    setEditing(null);
    setSelected(date ?? selected ?? new Date());
    setFormOpen(true);
  };

  return (
    <>
      <PageHeader title="Calendário" subtitle={format(cursor, "MMMM 'de' yyyy", { locale: ptBR })}
        help={{ title: "Calendário — Documentação", body: "Visão mensal com eventos da empresa. Clique em um dia para ver detalhes ou criar novo evento. Use os ícones para editar ou excluir." }}
        action={
          <button onClick={() => openNew()} className="inline-flex items-center gap-2 rounded-lg bg-primary text-primary-foreground px-4 py-2 text-sm font-medium hover:opacity-90">
            <Plus className="size-4" /> Novo evento
          </button>
        } />

      <div className="grid lg:grid-cols-3 gap-4">
        {/* Month grid */}
        <div className="lg:col-span-2 rounded-2xl border border-border bg-card overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-border">
            <div className="flex items-center gap-2">
              <CalendarDays className="size-4 text-primary" />
              <span className="font-semibold text-foreground capitalize">{format(cursor, "MMMM yyyy", { locale: ptBR })}</span>
            </div>
            <div className="flex items-center gap-1">
              <Button variant="outline" size="sm" onClick={() => setCursor(addMonths(cursor, -1))}><ChevronLeft className="size-4" /></Button>
              <Button variant="outline" size="sm" onClick={() => setCursor(new Date())}>Hoje</Button>
              <Button variant="outline" size="sm" onClick={() => setCursor(addMonths(cursor, 1))}><ChevronRight className="size-4" /></Button>
            </div>
          </div>
          <div className="grid grid-cols-7 text-[10px] uppercase tracking-wider text-muted-foreground border-b border-border">
            {["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"].map((d) => (
              <div key={d} className="px-2 py-2 text-center font-semibold">{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 auto-rows-[100px]">
            {days.map((d) => {
              const key = format(d, "yyyy-MM-dd");
              const items = byDay.get(key) ?? [];
              const inMonth = isSameMonth(d, cursor);
              const isSel = selected && isSameDay(d, selected);
              const isToday = isSameDay(d, new Date());
              return (
                <button
                  key={key}
                  data-no-press
                  onClick={() => setSelected(d)}
                  onDoubleClick={() => openNew(d)}
                  className={cn(
                    "border-b border-r border-border p-1.5 text-left flex flex-col gap-1 hover:bg-muted/40 transition-colors",
                    !inMonth && "bg-muted/20 text-muted-foreground/60",
                    isSel && "bg-primary/10 ring-1 ring-inset ring-primary/40",
                  )}
                >
                  <span className={cn("inline-flex items-center justify-center size-6 rounded-full text-xs font-semibold",
                    isToday ? "bg-primary text-primary-foreground" : "text-foreground")}>
                    {format(d, "d")}
                  </span>
                  <div className="space-y-0.5 overflow-hidden">
                    {items.slice(0, 2).map((e) => (
                      <div key={e.id} className={cn("text-[10px] truncate rounded px-1 py-0.5 border", TYPE_STYLES[e.type] ?? "bg-muted text-foreground border-border")}>
                        {e.event}
                      </div>
                    ))}
                    {items.length > 2 && <div className="text-[10px] text-muted-foreground">+{items.length - 2} mais</div>}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Side panel: selected day events + upcoming */}
        <aside className="space-y-4">
          <div className="rounded-2xl border border-border bg-card p-4">
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="text-xs text-muted-foreground">Eventos do dia</div>
                <div className="font-semibold text-foreground">{selected ? format(selected, "EEEE, d 'de' MMMM", { locale: ptBR }) : "—"}</div>
              </div>
              <Button size="sm" onClick={() => openNew(selected ?? new Date())}><Plus className="size-3.5 mr-1" /> Novo</Button>
            </div>
            <ul className="space-y-2">
              {dayEvents.length === 0 && <li className="text-xs text-muted-foreground py-4 text-center">Nenhum evento neste dia.</li>}
              {dayEvents.map((e) => (
                <li key={e.id} className={cn("rounded-lg border p-3 text-sm", TYPE_STYLES[e.type] ?? "bg-card border-border")}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-foreground truncate">{e.event}</div>
                      <div className="text-[11px] text-muted-foreground flex items-center gap-1 mt-1">
                        <Clock className="size-3" /> {e.datetime.slice(11) || "—"}
                        <span className="mx-1">·</span>
                        <Users className="size-3" /> {e.responsible}
                      </div>
                      <div className="text-[11px] text-muted-foreground mt-0.5">{e.project}</div>
                    </div>
                    <div className="flex gap-1 shrink-0">
                      <button onClick={() => { setEditing(e); setFormOpen(true); }} className="size-7 rounded-md hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground"><Pencil className="size-3.5" /></button>
                      <button onClick={() => { if (confirm(`Excluir "${e.event}"?`)) { remove(e.id); toast.success("Evento excluído."); } }} className="size-7 rounded-md hover:bg-destructive/15 flex items-center justify-center text-muted-foreground hover:text-destructive"><Trash2 className="size-3.5" /></button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-border bg-card p-4">
            <div className="text-xs text-muted-foreground mb-2">Próximos eventos</div>
            <ul className="space-y-2">
              {upcoming.map((e) => (
                <li key={e.id} className="text-sm flex items-center gap-2">
                  <span className={cn("size-1.5 rounded-full", TYPE_STYLES[e.type]?.split(" ")[1] ?? "bg-primary")} />
                  <span className="text-foreground font-medium truncate">{e.event}</span>
                  <span className="ml-auto text-xs text-muted-foreground tabular-nums">{e.datetime.slice(0,10).split("-").reverse().join("/")}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      <EventFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        initial={editing}
        defaultDate={selected ?? undefined}
        onSubmit={(data) => {
          if (editing) { update(editing.id, data); toast.success("Evento atualizado."); }
          else { create(data); toast.success("Evento criado."); }
        }}
      />
    </>
  );
}

/* -------- form -------- */
function EventFormDialog({
  open, onOpenChange, initial, defaultDate, onSubmit,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  initial: CalEvent | null;
  defaultDate?: Date;
  onSubmit: (data: Omit<CalEvent, "id">) => void;
}) {
  const [event, setEvent] = useState("");
  const [project, setProject] = useState("");
  const [date, setDate] = useState(format(defaultDate ?? new Date(), "dd/MM/yyyy"));
  const [time, setTime] = useState("09:00");
  const [type, setType] = useState("Reunião");
  const [responsible, setResponsible] = useState("");

  useMemo(() => {
    if (!open) return;
    if (initial) {
      setEvent(initial.event); setProject(initial.project);
      const d = initial.datetime.slice(0, 10);
      const t = initial.datetime.slice(11) || "09:00";
      setDate(d ? format(parseISO(d), "dd/MM/yyyy") : format(new Date(), "dd/MM/yyyy"));
      setTime(t);
      setType(initial.type); setResponsible(initial.responsible);
    } else {
      setEvent(""); setProject(""); setTime("09:00"); setType("Reunião"); setResponsible("");
      setDate(format(defaultDate ?? new Date(), "dd/MM/yyyy"));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initial]);

  const canSave = event.trim() && project.trim() && date && time;

  const save = () => {
    // Convert DD/MM/YYYY HH:mm → YYYY-MM-DD HH:mm
    const [dd, mm, yyyy] = date.split("/");
    const datetime = `${yyyy}-${mm}-${dd} ${time}`;
    onSubmit({ event, project, datetime, type, responsible });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader><DialogTitle>{initial ? "Editar evento" : "Novo evento"}</DialogTitle></DialogHeader>
        <div className="grid gap-3 py-2">
          <div className="grid gap-1.5"><Label>Evento</Label><Input value={event} onChange={(e) => setEvent(e.target.value)} /></div>
          <div className="grid gap-1.5"><Label>Projeto</Label><Input value={project} onChange={(e) => setProject(e.target.value)} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5"><Label>Data</Label><DatePickerField value={date} onChange={setDate} /></div>
            <div className="grid gap-1.5"><Label>Hora</Label><Input type="time" value={time} onChange={(e) => setTime(e.target.value)} /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5"><Label>Tipo</Label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5"><Label>Responsável</Label><Input value={responsible} onChange={(e) => setResponsible(e.target.value)} /></div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button disabled={!canSave} onClick={save}>Salvar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}