# Globaltec ERP — Camada de inteligência

ERP de demonstração feito para a **Globaltec Educacional** (consultoria da Equipe V3, Uniceuma, 2026),
com o **Kosmus**, uma IA que responde perguntas sobre projetos, tarefas, compras, equipe e sobre a empresa.

Prototipado originalmente no Lovable e depois migrado para um projeto independente, hospedável na Vercel.

## Como funciona

```
Navegador (React)                         Servidor (função na Vercel)          Provedor de IA
─────────────────                         ───────────────────────────          ──────────────
Telas + dados de demonstração   ──POST /api/chat──►  monta o contexto  ──►  Gemini (padrão)
(src/routes, src/data)          ◄──resposta em fluxo──  e chama a IA    ◄──
login, perfis e alterações
salvos no localStorage
```

### Front-end
- **React 19 + TypeScript**, com **TanStack Start**: cada arquivo em `src/routes` é uma página
  (`projetos.tsx` → `/projetos`) e `routeTree.gen.ts` é gerado automaticamente.
- **Tailwind CSS v4** + componentes **shadcn/ui** (`src/components/ui`), ícones **lucide-react**.
- **Estado** em contextos React (`src/context`): usuário, projetos, requerimentos, calendário, ponto etc.
  O que o usuário cria ou altera fica no `localStorage` do navegador.
- **Dados**: fictícios, em `src/data/index.ts`. Não há banco de dados.
- **PDFs**: gerados no navegador com `jspdf` (`src/lib/reports.ts`, `src/lib/system-features-pdf.ts`).

### Login e perfis
- Login de **demonstração**, feito no navegador (`src/context/UserContext.tsx`), com 3 contas fictícias
  (Administrador, Gestor e Funcionário) e senha de demonstração.
- Os perfis controlam o menu e as rotas (`src/lib/permissions.ts`, `RouteGuard`).
- Não é segurança de verdade: serve para demonstrar a experiência. Para uso real, precisaria de
  autenticação no servidor (ex.: Supabase Auth, Clerk, Auth.js).

### Back-end — só a IA
O único código de servidor é **`src/routes/api/chat.ts`**:
1. recebe a conversa e as alterações feitas pelo usuário;
2. monta as instruções do Kosmus (`src/lib/erp-context.server.ts`): identidade, dados da Globaltec,
   regras e todos os dados do ERP em JSON;
3. chama o modelo com o **Vercel AI SDK** (`ai`) e devolve a resposta em fluxo (streaming);
4. o Kosmus pode propor **ações** (criar tarefa, criar requerimento, mudar status, gerar PDF).
   Elas aparecem como um card de confirmação e são executadas **no navegador**.

A chave da IA fica só no servidor. Há um limite de perguntas por visitante, para proteger a cota.

## O que mudou em relação ao Lovable

| Antes (Lovable)                           | Agora                                              |
| ----------------------------------------- | -------------------------------------------------- |
| Gateway de IA do Lovable (`LOVABLE_API_KEY`) | Qualquer provedor compatível com OpenAI; padrão Gemini (`AI_API_KEY`) |
| `@lovable.dev/vite-tanstack-config`       | `vite.config.ts` próprio                           |
| Cloudflare Workers (`wrangler.jsonc`)     | Nitro → Vercel                                     |
| Integração Supabase (não usada)           | Removida                                           |
| Logo no CDN do Lovable                    | `public/globaltec-logo.png`                        |
| —                                         | Limite de uso e mensagens de erro claras na IA     |

## Rodar no computador

```bash
npm install
cp .env.example .env   # e preencha AI_API_KEY
npm run dev            # http://localhost:8080
```

Chave gratuita do Gemini: https://aistudio.google.com/apikey

### Desempenho: teste a versão de produção

`npm run dev` é o **modo de desenvolvimento**: sem otimizações e com recarga automática,
então cada troca de tela trava 100–200 ms (o preview do Lovable também roda assim).
Para sentir o site como ele fica na Vercel:

```bash
npm run build
npm start              # http://localhost:3000
```

Medido nesta versão: trocas de tela sem travamento (pior caso 60 ms na tela Sobre, na primeira visita),
rolagem e painel do Kosmus sem quadros atrasados.

Ajustes feitos para isso:
- o painel do Kosmus e seu fundo escuro não ficam mais desfocando a tela inteira quando fechados;
- desfoque removido de cartões e painéis com fundo sólido (custava GPU sem efeito visível);
- telas pré-carregadas ao passar o mouse sobre o link;
- recarregar (F5) não pisca mais a tela de login nem perde a página atual;
- depois do login, o sistema volta para a página que o usuário tentou abrir.

## Publicar na Vercel

1. Suba esta pasta para um repositório no GitHub.
2. Na Vercel: **Add New → Project**, importe o repositório (a Vercel detecta o build sozinha).
3. Em **Settings → Environment Variables**, cadastre `AI_API_KEY` (e, se quiser, `AI_MODEL`, `AI_BASE_URL`, `AI_RATE_LIMIT`).
4. Faça o deploy.

### Trocar de provedor de IA

| Provedor   | `AI_BASE_URL`                                              | Exemplo de `AI_MODEL`      |
| ---------- | ---------------------------------------------------------- | -------------------------- |
| Gemini     | `https://generativelanguage.googleapis.com/v1beta/openai`   | `gemini-3.5-flash-lite`      |
| Groq       | `https://api.groq.com/openai/v1`                            | modelo listado no painel   |
| OpenRouter | `https://openrouter.ai/api/v1`                              | modelo listado no site     |
