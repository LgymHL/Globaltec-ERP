import { createFileRoute } from "@tanstack/react-router";
import { convertToModelMessages, streamText, stepCountIs, tool, type UIMessage } from "ai";
import { z } from "zod";
import { getAiModel } from "@/lib/ai-gateway.server";
import { buildSystemPrompt, type Overlays } from "@/lib/erp-context.server";

type ChatBody = {
  messages?: UIMessage[];
  userName?: string;
  userRole?: string;
  overlays?: Overlays;
};

// Proteção da cota: o site é público (portfólio), então qualquer visitante
// pode usar o Kosmus. Estes limites evitam que alguém gaste a chave inteira.
const MAX_BODY_BYTES = 300_000; // tamanho máximo de uma requisição
const MAX_HISTORY = 20; // só as últimas N mensagens vão para o modelo
const RATE_LIMIT = Number(process.env.AI_RATE_LIMIT || 20); // perguntas por IP...
const RATE_WINDOW_MS = 10 * 60 * 1000; // ...a cada 10 minutos
const AI_TIMEOUT_MS = 45_000; // tempo máximo esperando o provedor de IA

// As ferramentas do Kosmus rodam no navegador: o modelo só propõe a ação, o
// usuário confirma e o resultado volta no histórico. Os modelos Gemini 3 exigem
// uma "thought_signature" em toda chamada de ferramenta do histórico, e a API
// compatível com OpenAI não a devolve, o que dava erro 400 logo depois do
// "Confirmar". Por isso as ações já resolvidas viram texto antes de ir para o
// modelo. Assim funciona com qualquer provedor, e o modelo continua sabendo o
// que aconteceu.
function flattenResolvedTools(messages: UIMessage[]): UIMessage[] {
  const flat = messages.map((m) => {
    if (m.role !== "assistant") return m;
    const parts = m.parts.flatMap((p): UIMessage["parts"] => {
      const part = p as {
        type: string;
        toolName?: string;
        state?: string;
        input?: unknown;
        output?: unknown;
        errorText?: string;
      };
      if (!part.type.startsWith("tool-") && part.type !== "dynamic-tool") return [p];
      const name = part.toolName ?? part.type.slice("tool-".length);
      const input = JSON.stringify(part.input ?? {});
      if (part.state === "output-available") {
        return [{ type: "text", text: `[Ação "${name}" ${input} → resultado: ${JSON.stringify(part.output)}]` }];
      }
      if (part.state === "output-error") {
        return [{ type: "text", text: `[Ação "${name}" ${input} → falhou: ${part.errorText ?? "erro"}]` }];
      }
      // Ação proposta que o usuário nunca respondeu: não vai para o modelo.
      return [];
    });
    return { ...m, parts };
  });
  // Depois do "Confirmar", o histórico termina numa fala do assistente (a ação
  // virou texto), e o Gemini recusa conversas que terminam assim. Uma nota do
  // usuário pede ao modelo que comente o resultado.
  const last = flat[flat.length - 1];
  if (last?.role === "assistant") {
    flat.push({
      id: `${last.id}-cont`,
      role: "user",
      parts: [{ type: "text", text: "[Ação respondida acima. Comente o resultado em poucas palavras.]" }],
    });
  }
  return flat;
}

// Contador em memória. Na Vercel cada instância do servidor tem o seu,
// então é um freio simples, não uma garantia absoluta.
const hits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (recent.length >= RATE_LIMIT) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear(); // evita crescer sem limite
  return false;
}

function clientIp(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "local"
  );
}

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const raw = await request.text();
        if (raw.length > MAX_BODY_BYTES) {
          return new Response("Conversa muito longa. Abra uma nova conversa com o Kosmus.", {
            status: 413,
          });
        }

        let body: ChatBody;
        try {
          body = JSON.parse(raw) as ChatBody;
        } catch {
          return new Response("Requisição inválida.", { status: 400 });
        }
        const messages = body.messages;
        if (!Array.isArray(messages)) {
          return new Response("Messages are required", { status: 400 });
        }

        const model = getAiModel();
        if (!model) {
          return new Response(
            "O Kosmus ainda não foi configurado: falta a variável de ambiente AI_API_KEY no servidor.",
            { status: 500 },
          );
        }

        if (isRateLimited(clientIp(request))) {
          return new Response(
            "Você atingiu o limite de perguntas por enquanto. Tente de novo em alguns minutos.",
            { status: 429 },
          );
        }

        try {

          const tools = {
            criarRequerimento: tool({
              description:
                "Cria um novo requerimento (Alerta, Compra, Aprovação ou Solicitação) no módulo Requerimentos. Requer confirmação do usuário.",
              inputSchema: z.object({
                type: z.enum(["Alerta", "Compra", "Aprovação", "Solicitação"]),
                title: z.string().min(3).max(120),
                text: z.string().min(3).max(600),
                project: z.string().min(1).max(120),
              }),
            }),
            criarTarefa: tool({
              description:
                "Cria uma nova tarefa no módulo Meu Trabalho / Projetos. Requer confirmação do usuário.",
              inputSchema: z.object({
                task: z.string().min(3).max(160),
                project: z.string().min(1).max(120),
                assignee: z.string().min(1).max(80),
                deadline: z.string().describe("Formato DD/MM/AA").min(6).max(10),
                priority: z.enum(["Baixa", "Média", "Alta", "Crítica"]),
              }),
            }),
            atualizarStatusTarefa: tool({
              description:
                "Atualiza o status de uma tarefa existente. Use o nome EXATO da tarefa conforme aparece no sistema.",
              inputSchema: z.object({
                task: z.string().min(1).max(160),
                status: z.enum(["Não iniciada", "Em andamento", "Atrasada", "Concluída"]),
              }),
            }),
            atualizarStatusProjeto: tool({
              description:
                "Atualiza o status de um projeto existente. Use o nome EXATO do projeto conforme aparece no sistema.",
              inputSchema: z.object({
                name: z.string().min(1).max(120),
                status: z.enum(["Em andamento", "Atrasado", "Concluído", "Pausado"]),
              }),
            }),
            gerarRelatorioProjeto: tool({
              description:
                "Gera e baixa um relatório PDF de execução de um projeto (tarefas concluídas, aprovações de etapas, pendências). Use o nome EXATO do projeto. Requer confirmação do usuário.",
              inputSchema: z.object({
                project: z.string().min(1).max(120).describe("Nome exato do projeto"),
                periodLabel: z
                  .string()
                  .max(80)
                  .optional()
                  .describe("Rótulo do período, ex: 'Maio/2026' ou 'Início → hoje'"),
              }),
            }),
          };

          const result = streamText({
            model,
            system: buildSystemPrompt(body.userName, body.userRole, body.overlays),
            messages: await convertToModelMessages(flattenResolvedTools(messages.slice(-MAX_HISTORY))),
            tools,
            // As tools não rodam no servidor (o navegador confirma e executa),
            // então poucos passos bastam.
            stopWhen: stepCountIs(5),
            // Se o provedor travar (já aconteceu com modelos Gemini mais novos),
            // desiste e avisa o usuário em vez de deixar o chat carregando para sempre.
            abortSignal: AbortSignal.timeout(AI_TIMEOUT_MS),
            maxRetries: 1,
          });

          return result.toUIMessageStreamResponse({
            originalMessages: messages,
            onError: (err) => {
              console.error("[/api/chat] stream error", err);
              return friendlyAiError(err);
            },
          });
        } catch (err) {
          console.error("[/api/chat] error", err);
          return new Response(friendlyAiError(err), { status: 500 });
        }
      },
    },
  },
});
// Traduz erros do provedor de IA em mensagens que o usuário entende.
function friendlyAiError(err: unknown): string {
  // O motivo real costuma vir no corpo da resposta do provedor (responseBody),
  // não na mensagem do erro — ex.: Gemini responde 400 "Please pass a valid API key".
  const e = err as { message?: string; statusCode?: number; responseBody?: string };
  const text = `${e?.message ?? String(err)} ${e?.responseBody ?? ""}`;
  const status = e?.statusCode;
  const name = (err as { name?: string })?.name ?? "";
  if (/Timeout|Abort/i.test(name) || /timed? ?out|aborted/i.test(text)) {
    return "O Kosmus demorou demais para responder. Tente de novo em instantes.";
  }
  if (status === 429 || /quota|rate.?limit|exhausted/i.test(text)) {
    return "O Kosmus está com muitas perguntas agora (limite do provedor de IA). Tente de novo em instantes.";
  }
  if (status === 401 || status === 403 || /api.?key|unauthori[sz]ed|permission/i.test(text)) {
    return "A chave de IA configurada no servidor é inválida ou não tem permissão.";
  }
  if (status === 404 || /model.*not.*found|not found|no longer available/i.test(text)) {
    return "O modelo de IA configurado (AI_MODEL) não foi encontrado no provedor.";
  }
  return "Não consegui falar com o provedor de IA agora. Tente de novo em instantes.";
}
