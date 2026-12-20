import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { TaskWeight } from "@/data";

export type AiAction =
  | {
      tool: "criarRequerimento";
      input: { type: "Alerta" | "Compra" | "Aprovação" | "Solicitação"; title: string; text: string; project: string };
    }
  | {
      tool: "criarTarefa";
      input: {
        task: string;
        project: string;
        assignee: string;
        deadline: string;
        priority: "Baixa" | "Média" | "Alta" | "Crítica";
        weight?: TaskWeight;
      };
    }
  | { tool: "atualizarStatusTarefa"; input: { task: string; status: "Não iniciada" | "Em andamento" | "Atrasada" | "Concluída" } }
  | { tool: "atualizarStatusProjeto"; input: { name: string; status: "Em andamento" | "Atrasado" | "Concluído" | "Pausado" } }
  | { tool: "atualizarPesoTarefa"; input: { task: string; weight: TaskWeight } };

export type Overlays = {
  newRequirements: Array<{
    id: number;
    type: string;
    status: string;
    title: string;
    text: string;
    author: string;
    project: string;
    date: string;
    read: boolean;
  }>;
  newTasks: Array<{
    task: string;
    project: string;
    assignee: string;
    deadline: string;
    priority: string;
    status: string;
    weight: TaskWeight;
  }>;
  taskStatusOverrides: Record<string, string>;
  projectStatusOverrides: Record<string, string>;
  taskWeightOverrides: Record<string, TaskWeight>;
};

const empty: Overlays = {
  newRequirements: [],
  newTasks: [],
  taskStatusOverrides: {},
  projectStatusOverrides: {},
  taskWeightOverrides: {},
};

const STORAGE_KEY = "globaltec.ai.overlays.v1";

type Ctx = {
  overlays: Overlays;
  applyAction: (a: AiAction, author: string) => string;
  createTask: (input: {
    task: string;
    project: string;
    assignee: string;
    deadline: string;
    priority: string;
    status: string;
    weight: TaskWeight;
  }) => void;
  setTaskWeight: (task: string, weight: TaskWeight) => void;
};

const AiActionsContext = createContext<Ctx | null>(null);

function load(): Overlays {
  if (typeof window === "undefined") return empty;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw);
    return { ...empty, ...parsed };
  } catch {
    return empty;
  }
}

function todayBR() {
  return new Date().toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "2-digit" });
}

export function AiActionsProvider({ children }: { children: React.ReactNode }) {
  const [overlays, setOverlays] = useState<Overlays>(load);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(overlays));
    } catch {
      /* ignore */
    }
  }, [overlays]);

  const applyAction = useCallback((a: AiAction, author: string): string => {
    if (a.tool === "criarRequerimento") {
      const r = {
        id: Date.now(),
        type: a.input.type,
        status: "Pendente",
        title: a.input.title,
        text: a.input.text,
        author,
        project: a.input.project,
        date: todayBR(),
        read: false,
      };
      setOverlays((o) => ({ ...o, newRequirements: [r, ...o.newRequirements] }));
      return `Requerimento "${a.input.title}" criado para ${a.input.project}.`;
    }
    if (a.tool === "criarTarefa") {
      const t = { ...a.input, status: "Não iniciada", weight: a.input.weight ?? ("Médio" as TaskWeight) };
      setOverlays((o) => ({ ...o, newTasks: [t, ...o.newTasks] }));
      return `Tarefa "${a.input.task}" criada e atribuída a ${a.input.assignee}.`;
    }
    if (a.tool === "atualizarStatusTarefa") {
      setOverlays((o) => ({
        ...o,
        taskStatusOverrides: { ...o.taskStatusOverrides, [a.input.task]: a.input.status },
      }));
      return `Status da tarefa "${a.input.task}" atualizado para "${a.input.status}".`;
    }
    if (a.tool === "atualizarStatusProjeto") {
      setOverlays((o) => ({
        ...o,
        projectStatusOverrides: { ...o.projectStatusOverrides, [a.input.name]: a.input.status },
      }));
      return `Status do projeto "${a.input.name}" atualizado para "${a.input.status}".`;
    }
    if (a.tool === "atualizarPesoTarefa") {
      setOverlays((o) => ({
        ...o,
        taskWeightOverrides: { ...o.taskWeightOverrides, [a.input.task]: a.input.weight },
      }));
      return `Peso da tarefa "${a.input.task}" atualizado para "${a.input.weight}".`;
    }
    return "Ação executada.";
  }, []);

  const createTask = useCallback((input: {
    task: string; project: string; assignee: string; deadline: string;
    priority: string; status: string; weight: TaskWeight;
  }) => {
    setOverlays((o) => ({ ...o, newTasks: [input, ...o.newTasks] }));
  }, []);

  const setTaskWeight = useCallback((task: string, weight: TaskWeight) => {
    setOverlays((o) => ({
      ...o,
      taskWeightOverrides: { ...o.taskWeightOverrides, [task]: weight },
    }));
  }, []);

  const value = useMemo<Ctx>(() => ({ overlays, applyAction, createTask, setTaskWeight }), [overlays, applyAction, createTask, setTaskWeight]);
  return <AiActionsContext.Provider value={value}>{children}</AiActionsContext.Provider>;
}

export function useAiActions() {
  const ctx = useContext(AiActionsContext);
  if (!ctx) throw new Error("useAiActions must be used within AiActionsProvider");
  return ctx;
}