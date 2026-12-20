import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type TaskCompletion = {
  task: string;
  executor: string;
  description: string;
  completedAt: string; // ISO
};

export type StageApproval = {
  project: string;
  stage: string;
  approver: string;
  approvedAt: string; // ISO
  hash: string;
};

type State = {
  completions: Record<string, TaskCompletion>;
  approvals: StageApproval[];
};

const empty: State = { completions: {}, approvals: [] };
const STORAGE_KEY = "globaltec.approvals.v1";

type Ctx = State & {
  recordCompletion: (c: Omit<TaskCompletion, "completedAt"> & { completedAt?: string }) => void;
  approveStage: (input: { project: string; stage: string; approver: string }) => StageApproval;
};

const ApprovalsContext = createContext<Ctx | null>(null);

function load(): State {
  if (typeof window === "undefined") return empty;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return empty;
    return { ...empty, ...JSON.parse(raw) };
  } catch {
    return empty;
  }
}

/** Simple deterministic hash (DJB2) -> hex; client-only, sufficient for traceability tags. */
export function shortHash(input: string): string {
  let h = 5381;
  for (let i = 0; i < input.length; i++) h = ((h << 5) + h + input.charCodeAt(i)) >>> 0;
  const a = h.toString(16).padStart(8, "0");
  // Mix a second pass for length
  let h2 = 52711;
  for (let i = input.length - 1; i >= 0; i--) h2 = ((h2 << 5) + h2 + input.charCodeAt(i)) >>> 0;
  const b = h2.toString(16).padStart(8, "0");
  return (a + b).toUpperCase();
}

export function ApprovalsProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>(load);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* ignore */ }
  }, [state]);

  const recordCompletion = useCallback((c: Omit<TaskCompletion, "completedAt"> & { completedAt?: string }) => {
    const completedAt = c.completedAt ?? new Date().toISOString();
    setState((s) => ({ ...s, completions: { ...s.completions, [c.task]: { ...c, completedAt } } }));
  }, []);

  const approveStage = useCallback((input: { project: string; stage: string; approver: string }): StageApproval => {
    const approvedAt = new Date().toISOString();
    const hash = shortHash(`${input.project}|${input.stage}|${input.approver}|${approvedAt}`);
    const rec: StageApproval = { ...input, approvedAt, hash };
    setState((s) => ({ ...s, approvals: [rec, ...s.approvals] }));
    return rec;
  }, []);

  const value = useMemo<Ctx>(() => ({ ...state, recordCompletion, approveStage }), [state, recordCompletion, approveStage]);
  return <ApprovalsContext.Provider value={value}>{children}</ApprovalsContext.Provider>;
}

export function useApprovals() {
  const ctx = useContext(ApprovalsContext);
  if (!ctx) throw new Error("useApprovals must be used within ApprovalsProvider");
  return ctx;
}

export function formatApprovalLine(a: StageApproval): string {
  const d = new Date(a.approvedAt);
  const dt = d.toLocaleString("pt-BR");
  return `Aprovado por ${a.approver} em ${dt} — Registro: ${a.hash}`;
}