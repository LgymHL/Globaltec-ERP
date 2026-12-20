import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { calendarEvents as base } from "@/data";

export type CalEvent = {
  id: string;
  event: string;
  project: string;
  datetime: string; // YYYY-MM-DD HH:mm
  type: string;
  responsible: string;
};

type State = { items: CalEvent[]; deleted: string[]; overrides: Record<string, Partial<CalEvent>> };
const KEY = "globaltec.calendar.v1";

const Ctx = createContext<{
  list: CalEvent[];
  create: (e: Omit<CalEvent, "id">) => void;
  update: (id: string, patch: Partial<CalEvent>) => void;
  remove: (id: string) => void;
} | null>(null);

function seed(): CalEvent[] {
  return base.map((e, i) => ({ id: `seed-${i}`, ...e }));
}

export function CalendarProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>({ items: [], deleted: [], overrides: {} });
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setState(JSON.parse(raw));
    } catch {}
  }, []);
  useEffect(() => {
    if (typeof window === "undefined") return;
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
  }, [state]);

  const list = useMemo(() => {
    const merged = [...state.items, ...seed()].filter((e) => !state.deleted.includes(e.id));
    return merged.map((e) => ({ ...e, ...(state.overrides[e.id] ?? {}) }));
  }, [state]);

  const create = useCallback((e: Omit<CalEvent, "id">) => {
    setState((s) => ({ ...s, items: [{ id: `u-${Date.now()}`, ...e }, ...s.items] }));
  }, []);
  const update = useCallback((id: string, patch: Partial<CalEvent>) => {
    setState((s) => {
      const idx = s.items.findIndex((x) => x.id === id);
      if (idx !== -1) {
        const items = [...s.items];
        items[idx] = { ...items[idx], ...patch };
        return { ...s, items };
      }
      return { ...s, overrides: { ...s.overrides, [id]: { ...(s.overrides[id] ?? {}), ...patch } } };
    });
  }, []);
  const remove = useCallback((id: string) => {
    setState((s) => s.items.some((x) => x.id === id)
      ? { ...s, items: s.items.filter((x) => x.id !== id) }
      : { ...s, deleted: s.deleted.includes(id) ? s.deleted : [...s.deleted, id] });
  }, []);

  return <Ctx.Provider value={{ list, create, update, remove }}>{children}</Ctx.Provider>;
}

export function useCalendar() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCalendar must be used within CalendarProvider");
  return c;
}