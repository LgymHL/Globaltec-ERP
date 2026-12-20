import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { projects as baseProjects, type Project } from "@/data";

type ProjectOverride = Partial<Project> & { team?: string[] };

type State = {
  overrides: Record<string, ProjectOverride>;
  deleted: string[];
};

type Ctx = {
  visibleProjects: Project[];
  getProject: (name: string) => Project | undefined;
  getTeam: (name: string) => string[];
  updateProject: (name: string, patch: Partial<Project>) => void;
  setTeam: (name: string, team: string[]) => void;
  deleteProject: (name: string) => void;
  isDeleted: (name: string) => boolean;
};

const STORAGE_KEY = "globaltec.projects.overlays.v1";
const empty: State = { overrides: {}, deleted: [] };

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

const ProjectsContext = createContext<Ctx | null>(null);

export function ProjectsProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>(load);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* ignore */
    }
  }, [state]);

  const visibleProjects = useMemo(() => {
    const deletedSet = new Set(state.deleted);
    return baseProjects
      .filter((p) => !deletedSet.has(p.name))
      .map((p) => {
        const o = state.overrides[p.name];
        return o ? ({ ...p, ...o, name: p.name } as Project) : p;
      });
  }, [state]);

  const getProject = useCallback(
    (name: string) => visibleProjects.find((p) => p.name === name),
    [visibleProjects],
  );

  const getTeam = useCallback(
    (name: string) => state.overrides[name]?.team ?? [],
    [state],
  );

  const updateProject = useCallback((name: string, patch: Partial<Project>) => {
    setState((s) => ({
      ...s,
      overrides: { ...s.overrides, [name]: { ...(s.overrides[name] ?? {}), ...patch } },
    }));
  }, []);

  const setTeam = useCallback((name: string, team: string[]) => {
    setState((s) => ({
      ...s,
      overrides: { ...s.overrides, [name]: { ...(s.overrides[name] ?? {}), team } },
    }));
  }, []);

  const deleteProject = useCallback((name: string) => {
    setState((s) => (s.deleted.includes(name) ? s : { ...s, deleted: [...s.deleted, name] }));
  }, []);

  const isDeleted = useCallback((name: string) => state.deleted.includes(name), [state]);

  const value = useMemo<Ctx>(
    () => ({ visibleProjects, getProject, getTeam, updateProject, setTeam, deleteProject, isDeleted }),
    [visibleProjects, getProject, getTeam, updateProject, setTeam, deleteProject, isDeleted],
  );

  return <ProjectsContext.Provider value={value}>{children}</ProjectsContext.Provider>;
}

export function useProjects() {
  const ctx = useContext(ProjectsContext);
  if (!ctx) throw new Error("useProjects must be used within ProjectsProvider");
  return ctx;
}