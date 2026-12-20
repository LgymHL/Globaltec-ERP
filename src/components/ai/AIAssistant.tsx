import { useRouterState } from "@tanstack/react-router";
import { KosmusIcon } from "@/components/brand/KosmusIcon";
import { useAssistantPanel } from "@/context/AssistantPanelContext";

export function AIAssistant() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { toggle, isOpen } = useAssistantPanel();
  // Hide floating button on the dedicated assistant page (it already shows the chat).
  if (pathname.startsWith("/assistente")) return null;
  // Hide while the side panel is open so it doesn't overlap the composer / send button.
  if (isOpen) return null;

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Abrir o Kosmus, assistente de IA"
      aria-expanded={isOpen}
      className="group fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] right-4 lg:bottom-6 lg:right-6 z-40 lg:z-[110] size-14 rounded-full bg-kosmus shadow-lg shadow-black/25 ring-1 ring-white/10 flex items-center justify-center hover:brightness-125 transition-[filter]"
    >
      <KosmusIcon className="w-10" />
      <span className="absolute right-full mr-3 whitespace-nowrap rounded-md bg-card border border-border px-3 py-1.5 text-xs font-medium text-foreground opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-[opacity,translate] duration-150 ease-out pointer-events-none">
        Kosmus · Assistente de IA
      </span>
    </button>
  );
}