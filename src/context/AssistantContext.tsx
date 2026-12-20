import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { UIMessage } from "ai";

export type AssistantThread = {
  id: string;
  title: string;
  updatedAt: number;
  messages: UIMessage[];
};

type Ctx = {
  threads: AssistantThread[];
  createThread: () => string;
  deleteThread: (id: string) => void;
  renameThread: (id: string, title: string) => void;
  setThreadMessages: (id: string, messages: UIMessage[]) => void;
  getThread: (id: string) => AssistantThread | undefined;
};

const AssistantContext = createContext<Ctx | null>(null);
const STORAGE_KEY = "globaltec.assistant.threads.v1";

function loadInitial(): AssistantThread[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function newId() {
  return `t_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function deriveTitle(messages: UIMessage[]): string {
  const firstUser = messages.find((m) => m.role === "user");
  if (!firstUser) return "Nova conversa";
  const text = firstUser.parts
    .map((p) => (p.type === "text" ? p.text : ""))
    .join(" ")
    .trim();
  if (!text) return "Nova conversa";
  return text.length > 48 ? text.slice(0, 48) + "…" : text;
}

export function AssistantProvider({ children }: { children: React.ReactNode }) {
  const [threads, setThreads] = useState<AssistantThread[]>(loadInitial);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(threads));
    } catch {
      /* ignore */
    }
  }, [threads]);

  const createThread = useCallback(() => {
    const id = newId();
    setThreads((prev) => [
      { id, title: "Nova conversa", updatedAt: Date.now(), messages: [] },
      ...prev,
    ]);
    return id;
  }, []);

  const deleteThread = useCallback((id: string) => {
    setThreads((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const renameThread = useCallback((id: string, title: string) => {
    setThreads((prev) =>
      prev.map((t) => (t.id === id ? { ...t, title, updatedAt: Date.now() } : t)),
    );
  }, []);

  const setThreadMessages = useCallback((id: string, messages: UIMessage[]) => {
    setThreads((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              messages,
              updatedAt: Date.now(),
              title: t.title === "Nova conversa" ? deriveTitle(messages) : t.title,
            }
          : t,
      ),
    );
  }, []);

  const getThread = useCallback(
    (id: string) => threads.find((t) => t.id === id),
    [threads],
  );

  const value = useMemo<Ctx>(
    () => ({ threads, createThread, deleteThread, renameThread, setThreadMessages, getThread }),
    [threads, createThread, deleteThread, renameThread, setThreadMessages, getThread],
  );

  return <AssistantContext.Provider value={value}>{children}</AssistantContext.Provider>;
}

export function useAssistant() {
  const ctx = useContext(AssistantContext);
  if (!ctx) throw new Error("useAssistant must be used within AssistantProvider");
  return ctx;
}