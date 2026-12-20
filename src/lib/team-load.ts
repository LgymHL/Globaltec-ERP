import { TASK_WEIGHT_VALUES, tasks as baseTasks, type Task, type TaskWeight } from "@/data";
import type { Overlays } from "@/context/AiActionsContext";

export type LoadStatus = "Saudável" | "Atenção" | "Sobrecarregado" | "Crítico";

export function statusForScore(score: number): LoadStatus {
  if (score >= 25) return "Crítico";
  if (score >= 19) return "Sobrecarregado";
  if (score >= 13) return "Atenção";
  return "Saudável";
}

/** Cores da paleta oficial (styles.css), que se ajustam ao tema claro e escuro. */
export const LOAD_STATUS_HEX: Record<LoadStatus, string> = {
  "Saudável": "var(--success)",
  "Atenção": "var(--warning)",
  "Sobrecarregado": "var(--orange)",
  "Crítico": "var(--destructive)",
};

/** Merge static tasks with AI overlays (new tasks, status & weight overrides). */
export function mergedTasks(overlays?: Overlays): Task[] {
  const overrides = overlays?.taskStatusOverrides ?? {};
  const weights = overlays?.taskWeightOverrides ?? {};
  const news = (overlays?.newTasks ?? []) as unknown as Task[];
  const apply = (t: Task): Task => ({
    ...t,
    status: (overrides[t.task] as Task["status"]) ?? t.status,
    weight: (weights[t.task] as TaskWeight) ?? t.weight,
  });
  return [...news.map(apply), ...baseTasks.map(apply)];
}

export type TeamLoad = {
  assignee: string;
  score: number;
  openCount: number;
  status: LoadStatus;
};

/** Sum weights of all OPEN (non-Concluída) tasks per assignee, sorted desc. */
export function computeTeamLoad(overlays?: Overlays): TeamLoad[] {
  const all = mergedTasks(overlays).filter((t) => t.status !== "Concluída");
  const map = new Map<string, { score: number; openCount: number }>();
  for (const t of all) {
    const w = TASK_WEIGHT_VALUES[t.weight] ?? 0;
    const cur = map.get(t.assignee) ?? { score: 0, openCount: 0 };
    map.set(t.assignee, { score: cur.score + w, openCount: cur.openCount + 1 });
  }
  return Array.from(map.entries())
    .map(([assignee, v]) => ({ assignee, score: v.score, openCount: v.openCount, status: statusForScore(v.score) }))
    .sort((a, b) => b.score - a.score);
}

const MANAGER_ROLES = ["Administrador", "Diretor", "Gerente"];
export function isManagerRole(role: string | undefined | null): boolean {
  if (!role) return false;
  return MANAGER_ROLES.some((r) => role.toLowerCase().includes(r.toLowerCase()));
}