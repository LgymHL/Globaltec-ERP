import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { curation as base } from "@/data";

export type CurationItem = {
  id: string;
  content: string;
  project: string;
  curator: string;
  format: string;
  status: "Em andamento" | "Concluído" | "Atrasado";
  deadline: string; // YYYY-MM-DD
};

type State = { items: CurationItem[]; deleted: string[]; overrides: Record<string, Partial<CurationItem>> };
const KEY = "globaltec.curation.v1";
const Ctx = createContext<{
  list: CurationItem[];
  create: (e: Omit<CurationItem, "id">) => void;
  update: (id: string, patch: Partial<CurationItem>) => void;
  remove: (id: string) => void;
} | null>(null);

function seed(): CurationItem[] {
  return base.map((e, i) => ({ id: `seed-${i}`, ...e }) as CurationItem);
}

export function CurationProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>({ items: [], deleted: [], overrides: {} });
  useEffect(() => { if (typeof window !== "undefined") { try { const r = localStorage.getItem(KEY); if (r) setState(JSON.parse(r)); } catch {} } }, []);
  useEffect(() => { if (typeof window !== "undefined") { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} } }, [state]);

  const list = useMemo(() => {
    const merged = [...state.items, ...seed()].filter((e) => !state.deleted.includes(e.id));
    return merged.map((e) => ({ ...e, ...(state.overrides[e.id] ?? {}) }));
  }, [state]);

  const create = useCallback((e: Omit<CurationItem, "id">) => {
    setState((s) => ({ ...s, items: [{ id: `u-${Date.now()}`, ...e }, ...s.items] }));
  }, []);
  const update = useCallback((id: string, patch: Partial<CurationItem>) => {
    setState((s) => {
      const idx = s.items.findIndex((x) => x.id === id);
      if (idx !== -1) { const items = [...s.items]; items[idx] = { ...items[idx], ...patch }; return { ...s, items }; }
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

export function useCuration() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCuration must be used within CurationProvider");
  return c;
}