# Globaltec ERP — Camada de inteligência

ERP de demonstração feito para a **Globaltec Educacional** (consultoria da Equipe V3, Uniceuma, 2026),
com o **Kosmus**, uma IA que responde perguntas sobre projetos, tarefas, compras, equipe e sobre a empresa.

Prototipado originalmente no Lovable e depois migrado para um projeto independente, hospedado na Vercel.

**🔗 Site no ar: https://globaltec-erp.vercel.app**

Para entrar, use uma das contas de demonstração (senha **12345678**) ou o botão
**Continuar com Google**, que entra como Administrador. Todos os dados são fictícios.

| Perfil        | Email                            |
| ------------- | -------------------------------- |
| Administrador | `gabriel.paiva@globaltec.com.br` |
| Gestor        | `rodrigo.lima@globaltec.com.br`  |
| Funcionário   | `ana.martins@globaltec.com.br`   |

## Destaques
- **Kosmus no painel lateral:** abre pelo botão do canto, sem sair da tela; tem a lista das conversas
  ("Minhas conversas") e um botão para abrir em tela cheia.
- **Falar em vez de digitar:** botão de microfone no chat (reconhecimento de voz do próprio navegador;
  funciona no Chrome, Edge e Safari — no Firefox o botão não aparece).
- **Celular e tablet:** menu na parte de baixo da tela (Início, Projetos, Tarefas, Ponto e Mais),
  no lugar do menu lateral.
- **Tema claro e escuro**, logo da Globaltec em SVG e ícone do Kosmus desenhado no Figma.
- **Sempre na versão nova:** depois de uma publicação, se o navegador tiver guardado a versão antiga,
  o site recarrega sozinho uma vez.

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
| Logo no CDN do Lovable                    | `public/globaltec-logo.png` e `globaltec-mark.svg` |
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

## Publicação

O site está na Vercel e ligado a este repositório: **cada `git push` na branch `main` publica
uma versão nova sozinho** (leva cerca de 1 minuto).

```bash
git add .
git commit -m "O que mudou"
git push
```

A chave da IA (`AI_API_KEY`) fica cadastrada na Vercel, em **Settings → Environment Variables**,
e no arquivo `.env` do computador. Nenhum dos dois vai para o GitHub. As variáveis opcionais são
`AI_MODEL`, `AI_BASE_URL` e `AI_RATE_LIMIT` (veja o `.env.example`).

### Trocar de provedor de IA

| Provedor   | `AI_BASE_URL`                                              | Exemplo de `AI_MODEL`      |
| ---------- | ---------------------------------------------------------- | -------------------------- |
| Gemini     | `https://generativelanguage.googleapis.com/v1beta/openai`   | `gemini-3.5-flash-lite`      |
| Groq       | `https://api.groq.com/openai/v1`                            | modelo listado no painel   |
| OpenRouter | `https://openrouter.ai/api/v1`                              | modelo listado no site     |
