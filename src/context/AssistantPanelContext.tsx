import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useAssistant } from "./AssistantContext";

type Ctx = {
  isOpen: boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
  activeThreadId: string | null;
  setActiveThreadId: (id: string) => void;
};

const AssistantPanelContext = createContext<Ctx | null>(null);

export function AssistantPanelProvider({ children }: { children: React.ReactNode }) {
  const { threads, createThread } = useAssistant();
  const [isOpen, setIsOpen] = useState(false);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);

  const open = useCallback(() => {
    if (!(activeThreadId && threads.some((t) => t.id === activeThreadId))) {
      setActiveThreadId(threads.length > 0 ? threads[0].id : createThread());
    }
    setIsOpen(true);
  }, [activeThreadId, threads, createThread]);

  const close = useCallback(() => setIsOpen(false), []);
  const toggle = useCallback(() => (isOpen ? close() : open()), [isOpen, open, close]);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, close]);

  const value = useMemo<Ctx>(
    () => ({ isOpen, open, close, toggle, activeThreadId, setActiveThreadId }),
    [isOpen, open, close, toggle, activeThreadId],
  );

  return <AssistantPanelContext.Provider value={value}>{children}</AssistantPanelContext.Provider>;
}

export function useAssistantPanel() {
  const ctx = useContext(AssistantPanelContext);
  if (!ctx) throw new Error("useAssistantPanel must be used within AssistantPanelProvider");
  return ctx;
}