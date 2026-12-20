import { useChat } from "@ai-sdk/react";
import { KosmusIcon } from "@/components/brand/KosmusIcon";
import { DefaultChatTransport, lastAssistantMessageIsCompleteWithToolCalls, type UIMessage } from "ai";
import { useEffect, useMemo, useRef, useState } from "react";
import { Send, Plus, MessageSquare, Trash2, Check, X, Wrench } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { useAssistant } from "@/context/AssistantContext";
import { useUser } from "@/context/UserContext";
import { useAiActions, type AiAction } from "@/context/AiActionsContext";
import { useApprovals } from "@/context/ApprovalsContext";
import { useProjects } from "@/context/ProjectsContext";
import { mergedTasks } from "@/lib/team-load";
import { exportProjectExecutionPdf } from "@/lib/reports";
import { cn } from "@/lib/utils";

const SUGGESTIONS = [
  "Quais tarefas estão atrasadas agora?",
  "Quem está sobrecarregado na operação?",
  "Resumo do projeto Robô Zak v2",
  "Compras pendentes ou a caminho",
  "Quais aprovações estão paradas?",
];

const TOOL_LABELS: Record<string, { label: string; verb: string }> = {
  criarRequerimento: { label: "Criar requerimento", verb: "criar este requerimento" },
  criarTarefa: { label: "Criar tarefa", verb: "criar esta tarefa" },
  atualizarStatusTarefa: { label: "Atualizar status de tarefa", verb: "atualizar o status desta tarefa" },
  atualizarStatusProjeto: { label: "Atualizar status de projeto", verb: "atualizar o status deste projeto" },
  gerarRelatorioProjeto: { label: "Gerar relatório de projeto (PDF)", verb: "gerar este relatório" },
};

export type AssistantChatProps = {
  threadId: string;
  onChangeThread: (id: string) => void;
  onClose?: () => void;
  headerExtra?: React.ReactNode;
  compact?: boolean;
};

export function AssistantChat({ threadId, onChangeThread, onClose, headerExtra, compact }: AssistantChatProps) {
  const { threads, getThread, setThreadMessages, createThread, deleteThread } = useAssistant();
  const { current } = useUser();
  const { overlays, applyAction } = useAiActions();
  const { approvals, completions } = useApprovals();
  const { visibleProjects } = useProjects();

  const thread = getThread(threadId);
  const initialMessages = useMemo<UIMessage[]>(() => thread?.messages ?? [], [threadId]); // eslint-disable-line react-hooks/exhaustive-deps

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/chat",
        body: { userName: current.name, userRole: current.role, overlays },
      }),
    [current.name, current.role, overlays],
  );

  const { messages, sendMessage, status, error, addToolResult } = useChat({
    id: threadId,
    messages: initialMessages,
    transport,
    sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithToolCalls,
  });

  useEffect(() => {
    if (status === "streaming" || status === "submitted") return;
    if (messages.length === 0 && (thread?.messages.length ?? 0) === 0) return;
    setThreadMessages(threadId, messages);
  }, [messages, status, threadId, setThreadMessages, thread?.messages.length]);

  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, status]);

  useEffect(() => {
    inputRef.current?.focus();
  }, [threadId, status]);

  const isBusy = status === "submitted" || status === "streaming";

  function confirmTool(toolName: string, toolCallId: string, input: Record<string, unknown>) {
    let summary = "";
    if (toolName === "gerarRelatorioProjeto") {
      const name = String((input as { project?: string }).project ?? "");
      const periodLabel =
        String((input as { periodLabel?: string }).periodLabel ?? "") ||
        `Início → ${new Date().toLocaleDateString("pt-BR")}`;
      const project = visibleProjects.find((p) => p.name === name);
      if (!project) {
        addToolResult({
          tool: toolName as never,
          toolCallId,
          output: { success: false, summary: `Projeto "${name}" não encontrado.` } as never,
        });
        return;
      }
      const all = mergedTasks(overlays);
      const projectTasks = all.filter((t) => t.project === project.name);
      const completed = projectTasks
        .filter((t) => t.status === "Concluída")
        .map((t) => ({ ...t, completion: completions[t.task] }));
      const pending = projectTasks.filter((t) => t.status !== "Concluída");
      const projectApprovals = approvals.filter((a) => a.project === project.name);
      exportProjectExecutionPdf({
        project,
        periodLabel,
        completedTasks: completed,
        pendingTasks: pending,
        approvals: projectApprovals,
      });
      summary = `Relatório PDF do projeto "${project.name}" gerado e baixado.`;
    } else {
      const action = { tool: toolName, input } as unknown as AiAction;
      summary = applyAction(action, current.name);
    }
    addToolResult({ tool: toolName as never, toolCallId, output: { success: true, summary } as never });
  }

  function cancelTool(toolName: string, toolCallId: string) {
    addToolResult({
      tool: toolName as never,
      toolCallId,
      output: { success: false, canceled: true, summary: "Ação cancelada pelo usuário." } as never,
    });
  }

  function submit(text: string) {
    const v = text.trim();
    if (!v || isBusy) return;
    setInput("");
    sendMessage({ text: v });
  }

  function onKey(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit(input);
    }
  }

  function handleDelete() {
    deleteThread(threadId);
    const remaining = threads.filter((t) => t.id !== threadId);
    if (remaining.length > 0) onChangeThread(remaining[0].id);
    else onChangeThread(createThread());
  }

  function handleNew() {
    onChangeThread(createThread());
  }

  if (!thread) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center px-6">
        <div className="size-12 rounded-xl bg-muted flex items-center justify-center mb-3">
          <MessageSquare className="size-5 text-muted-foreground" />
        </div>
        <div className="text-sm text-muted-foreground mb-4">Esta conversa não existe.</div>
        <button
          onClick={handleNew}
          className="inline-flex items-center gap-2 rounded-md bg-primary text-primary-foreground px-3 py-2 text-sm"
        >
          <Plus className="size-4" /> Nova conversa
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-card-alt">
        <div className="relative">
          <div className="size-9 rounded-xl bg-kosmus flex items-center justify-center">
            <KosmusIcon className="w-7" />
          </div>
          <span className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full bg-success ring-2 ring-card" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-sm text-foreground truncate">{thread.title}</div>
          <div className="text-[11px] text-muted-foreground">Globaltec AI · grounded nos dados do ERP</div>
        </div>
        <button
          onClick={handleNew}
          className="size-8 rounded-md hover:bg-primary/10 hover:text-primary flex items-center justify-center text-muted-foreground transition-colors"
          aria-label="Nova conversa"
          title="Nova conversa"
        >
          <Plus className="size-4" />
        </button>
        <button
          onClick={handleDelete}
          className="size-8 rounded-md hover:bg-destructive/10 hover:text-destructive flex items-center justify-center text-muted-foreground transition-colors"
          aria-label="Excluir conversa"
        >
          <Trash2 className="size-4" />
        </button>
        {headerExtra}
        {onClose && (
          <button
            onClick={onClose}
            className="size-8 rounded-md hover:bg-muted flex items-center justify-center text-muted-foreground transition-colors"
            aria-label="Fechar"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-4 min-h-0">
        {messages.length === 0 && (
          <div className="flex flex-col items-center text-center pt-8">
            <div className="size-14 rounded-2xl bg-kosmus flex items-center justify-center mb-3">
              <KosmusIcon className="w-10" />
            </div>
            <div className="text-sm font-semibold text-foreground">Como posso ajudar, {current.name.split(" ")[0]}?</div>
            <div className="text-xs text-muted-foreground mt-1 max-w-sm">
              Pergunte sobre projetos, tarefas, compras, estoque, requerimentos ou status da equipe. Só respondo com base nos dados reais do ERP.
            </div>
            <div className="mt-5 flex flex-wrap justify-center gap-1.5 max-w-md">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => submit(s)}
                  className="text-xs rounded-full border border-border bg-card/60 hover:bg-primary/10 hover:border-primary/40 hover:text-primary text-foreground/80 px-3 py-1.5 transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m) => {
          const text = m.parts.map((p) => (p.type === "text" ? p.text : "")).join("");
          const toolParts = m.parts.filter((p: any) => typeof p.type === "string" && p.type.startsWith("tool-"));
          return (
            <div key={m.id} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
              {m.role === "assistant" && (
                <div className="size-7 rounded-lg bg-kosmus flex items-center justify-center mr-2 shrink-0 mt-0.5">
                  <KosmusIcon className="w-5" />
                </div>
              )}
              <div
                className={cn(
                  "max-w-[85%] text-sm leading-relaxed space-y-2 min-w-0",
                  m.role === "user"
                    ? "rounded-2xl rounded-br-sm bg-primary text-primary-foreground px-3.5 py-2.5"
                    : "text-foreground/95",
                )}
              >
                {m.role === "user" ? (
                  <span className="whitespace-pre-wrap">{text}</span>
                ) : (
                  <>
                    {text && (
                      <div className="prose prose-sm prose-invert max-w-none prose-p:my-2 prose-ul:my-2 prose-li:my-0.5 prose-strong:text-foreground prose-code:text-primary">
                        <ReactMarkdown>{text}</ReactMarkdown>
                      </div>
                    )}
                    {toolParts.map((p: any, idx: number) => {
                      const toolName = (p.type as string).replace(/^tool-/, "");
                      const meta = TOOL_LABELS[toolName] ?? { label: toolName, verb: "executar esta ação" };
                      const input = (p.input ?? {}) as Record<string, unknown>;
                      const state: string = p.state;
                      const output = p.output as { success?: boolean; canceled?: boolean; summary?: string } | undefined;
                      const isPending = state === "input-available" || state === "input-streaming";
                      const isDone = state === "output-available";
                      const wasCanceled = isDone && output?.canceled;
                      const wasOk = isDone && output?.success;
                      return (
                        <div
                          key={p.toolCallId ?? idx}
                          className={cn(
                            "rounded-lg border bg-card/70 px-3 py-2.5 text-xs",
                            isPending && "border-primary/40",
                            wasOk && "border-success/40 bg-success/5",
                            wasCanceled && "border-muted-foreground/30 opacity-80",
                          )}
                        >
                          <div className="flex items-center gap-1.5 font-medium text-foreground mb-1.5">
                            <Wrench className="size-3.5 text-primary" />
                            <span>{meta.label}</span>
                            {isPending && <span className="text-[10px] text-muted-foreground ml-auto">Aguardando confirmação</span>}
                            {wasOk && <span className="text-[10px] text-success ml-auto">Executado</span>}
                            {wasCanceled && <span className="text-[10px] text-muted-foreground ml-auto">Cancelado</span>}
                          </div>
                          <div className="space-y-0.5 mb-2">
                            {Object.entries(input).map(([k, v]) => (
                              <div key={k} className="flex gap-2">
                                <span className="text-muted-foreground capitalize min-w-20">{k}:</span>
                                <span className="text-foreground/90 break-words">{String(v)}</span>
                              </div>
                            ))}
                          </div>
                          {isPending && (
                            <div className="flex gap-2 pt-1.5 border-t border-border/60">
                              <button
                                onClick={() => confirmTool(toolName, p.toolCallId, input)}
                                className="flex-1 inline-flex items-center justify-center gap-1 rounded-md bg-primary text-primary-foreground px-2.5 py-1.5 font-medium hover:opacity-90"
                              >
                                <Check className="size-3.5" /> Confirmar
                              </button>
                              <button
                                onClick={() => cancelTool(toolName, p.toolCallId)}
                                className="flex-1 inline-flex items-center justify-center gap-1 rounded-md border border-border bg-background hover:bg-muted px-2.5 py-1.5 font-medium text-foreground"
                              >
                                <X className="size-3.5" /> Cancelar
                              </button>
                            </div>
                          )}
                          {isDone && output?.summary && (
                            <div className={cn("text-[11px] pt-1.5 border-t border-border/60", wasOk ? "text-success" : "text-muted-foreground")}>{output.summary}</div>
                          )}
                        </div>
                      );
                    })}
                    {!text && toolParts.length === 0 && (
                      <div className="prose prose-sm prose-invert max-w-none">
                        <ReactMarkdown>{"…"}</ReactMarkdown>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          );
        })}

        {status === "submitted" && (
          <div className="flex justify-start">
            <div className="size-7 rounded-lg bg-kosmus flex items-center justify-center mr-2 shrink-0">
              <KosmusIcon className="w-5" />
            </div>
            <div className="flex items-center gap-1.5 py-2">
              <span className="size-1.5 rounded-full bg-muted-foreground animate-bounce" />
              <span className="size-1.5 rounded-full bg-muted-foreground animate-bounce [animation-delay:120ms]" />
              <span className="size-1.5 rounded-full bg-muted-foreground animate-bounce [animation-delay:240ms]" />
            </div>
          </div>
        )}

        {error && (
          <div className="mx-auto max-w-sm rounded-md border border-destructive/40 bg-destructive/10 text-destructive text-xs px-3 py-2">
            Erro ao consultar a IA: {error.message}
          </div>
        )}
      </div>

      {/* Input */}
      <div className="border-t border-border p-3 bg-card/60">
        <div className="relative flex items-end gap-2 rounded-xl border border-border bg-background/60 p-2 focus-within:border-primary/50 transition-colors">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKey}
            rows={1}
            disabled={isBusy}
            placeholder="Pergunte sobre projetos, tarefas, compras, estoque..."
            className="flex-1 bg-transparent resize-none text-sm text-foreground placeholder:text-muted-foreground/70 outline-none max-h-32 px-1 py-1 disabled:opacity-60"
          />
          <button
            onClick={() => submit(input)}
            disabled={!input.trim() || isBusy}
            className="size-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center disabled:opacity-40 hover:opacity-90 transition-opacity shrink-0"
            aria-label="Enviar"
          >
            <Send className="size-4" />
          </button>
        </div>
        {!compact && (
          <div className="text-[10px] text-muted-foreground mt-1.5 px-1">
            As respostas são baseadas nos dados atuais do ERP. Pressione Enter para enviar, Shift+Enter para nova linha.
          </div>
        )}
      </div>
    </div>
  );
}