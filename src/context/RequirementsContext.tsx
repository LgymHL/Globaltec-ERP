import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { requirements as base, type Requirement } from "@/data";

type State = {
  overrides: Record<number, Partial<Requirement>>;
  added: Requirement[];
  deleted: number[];
};

type Ctx = {
  list: Requirement[];
  create: (r: Omit<Requirement, "id">) => Requirement;
  update: (id: number, patch: Partial<Requirement>) => void;
  remove: (id: number) => void;
  toggleRead: (id: number) => void;
};

const KEY = "globaltec.requirements.v1";
const empty: State = { overrides: {}, added: [], deleted: [] };

const RequirementsContext = createContext<Ctx | null>(null);

export function RequirementsProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>(() => {
    if (typeof window === "undefined") return empty;
    try { return { ...empty, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") }; } catch { return empty; }
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
  }, [state]);

  const list = useMemo(() => {
    const del = new Set(state.deleted);
    const merged = [...state.added, ...base]
      .filter((r) => !del.has(r.id))
      .map((r) => ({ ...r, ...(state.overrides[r.id] ?? {}) }));
    return merged;
  }, [state]);

  const create: Ctx["create"] = useCallback((r) => {
    const id = Date.now();
    const full: Requirement = { id, ...r };
    setState((s) => ({ ...s, added: [full, ...s.added] }));
    return full;
  }, []);

  const update: Ctx["update"] = useCallback((id, patch) => {
    setState((s) => {
      // patch a newly-added record directly
      const addedIdx = s.added.findIndex((a) => a.id === id);
      if (addedIdx !== -1) {
        const added = [...s.added];
        added[addedIdx] = { ...added[addedIdx], ...patch };
        return { ...s, added };
      }
      return { ...s, overrides: { ...s.overrides, [id]: { ...(s.overrides[id] ?? {}), ...patch } } };
    });
  }, []);

  const remove: Ctx["remove"] = useCallback((id) => {
    setState((s) => {
      if (s.added.some((a) => a.id === id)) {
        return { ...s, added: s.added.filter((a) => a.id !== id) };
      }
      return { ...s, deleted: s.deleted.includes(id) ? s.deleted : [...s.deleted, id] };
    });
  }, []);

  const toggleRead: Ctx["toggleRead"] = useCallback((id) => {
    const current = list.find((r) => r.id === id);
    if (!current) return;
    update(id, { read: !current.read });
  }, [list, update]);

  return (
    <RequirementsContext.Provider value={{ list, create, update, remove, toggleRead }}>
      {children}
    </RequirementsContext.Provider>
  );
}

export function useRequirements() {
  const ctx = useContext(RequirementsContext);
  if (!ctx) throw new Error("useRequirements must be used within RequirementsProvider");
  return ctx;
}