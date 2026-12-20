import { useAssistantPanel } from "@/context/AssistantPanelContext";
import { AssistantChat } from "./AssistantChat";
import { cn } from "@/lib/utils";

export function AssistantPanel() {
  const { isOpen, close, activeThreadId, setActiveThreadId } = useAssistantPanel();

  return (
    <>
      {/* Overlay — sem desfoque: um desfoque de tela inteira, mesmo invisível,
          obrigava o navegador a recalculá-lo a cada quadro. "invisible" tira a
          camada da renderização quando fechado (depois da animação). */}
      <div
        onClick={close}
        className={cn(
          "fixed inset-0 z-[90] bg-black/40 transition-[opacity,visibility] duration-200 ease-out",
          isOpen ? "visible opacity-100" : "invisible opacity-0 pointer-events-none",
        )}
        aria-hidden
      />

      {/* Panel — desfoca só enquanto aberto; fechado, fica "invisible". */}
      <aside
        role="dialog"
        aria-label="Assistente de IA"
        aria-hidden={!isOpen}
        className={cn(
          "fixed top-0 right-0 z-[100] h-full w-full sm:w-[380px] md:w-[420px]",
          "border-l border-border bg-card shadow-2xl",
          // Abre com a curva de gaveta (0,3 s) e fecha mais rápido (0,2 s).
          "transition-[transform,visibility] ease-drawer",
          isOpen ? "visible translate-x-0 duration-300" : "invisible translate-x-full duration-200",
        )}
      >
        {/* Fica montado ao fechar, para o painel não deslizar vazio. */}
        {activeThreadId && (
          <AssistantChat
            threadId={activeThreadId}
            onChangeThread={setActiveThreadId}
            onClose={close}
            compact
          />
        )}
      </aside>
    </>
  );
}