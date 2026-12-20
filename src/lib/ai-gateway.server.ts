import { createOpenAICompatible } from "@ai-sdk/openai-compatible";

// Provedor de IA do Kosmus — substitui o gateway do Lovable.
//
// Fala o protocolo "compatível com OpenAI", que quase todo provedor aceita.
// Padrão: Google Gemini (tem cota gratuita). Para trocar, basta mudar as
// variáveis de ambiente, sem mexer no código:
//
//   AI_API_KEY   chave do provedor (obrigatória; nunca vai para o navegador)
//   AI_BASE_URL  endereço da API (padrão: Gemini)
//   AI_MODEL     nome do modelo (padrão: gemini-3.5-flash-lite)
//
// Exemplos de AI_BASE_URL:
//   Gemini      https://generativelanguage.googleapis.com/v1beta/openai
//   Groq        https://api.groq.com/openai/v1
//   OpenRouter  https://openrouter.ai/api/v1
//   OpenAI      https://api.openai.com/v1

const DEFAULT_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/openai";
// Escolhido em 20/12/2026 testando o prompt real: os Flash maiores (3.5, 3.6, 3.8 e o
// alias gemini-flash-latest) ficavam sem responder; este respondeu em 1,5–9 s,
// sem inventar dados e acionando as ferramentas.
const DEFAULT_MODEL = "gemini-3.5-flash-lite";

export function getAiModel() {
  const apiKey = process.env.AI_API_KEY;
  if (!apiKey) return null;

  const provider = createOpenAICompatible({
    name: "kosmus",
    baseURL: process.env.AI_BASE_URL || DEFAULT_BASE_URL,
    apiKey,
  });

  return provider(process.env.AI_MODEL || DEFAULT_MODEL);
}
